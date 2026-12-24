MIDNIGHT = 1440
DAWN = 5 * 60


def cover(state, ctx, event, effects, api):
    """A watch, a second chance and a discovered shelter all belong to one person and room."""
    now = ctx['minutes']
    hidden = state.setdefault('hidden', {})
    retry = state['hide_retry']
    exposed = state.setdefault('exposed', {})
    here = {i['id']: i for i in ctx['investigators'] if i['id'] in ctx['members']}
    night = 'chaos_dawn' in ctx['flags'] and 'survived_day' not in ctx['flags']

    def cancel(person):
        if person in hidden:
            hidden.pop(person)
            effects.append({'kind': 'timer', 'key': 'watch', 'who': person})

    def schedule(person, due):
        hidden[person] = {'place': here[person]['location'], 'due': due}
        at = f'D{due // MIDNIGHT + 1} {due % MIDNIGHT // 60:02d}:{due % 60:02d}'
        effects.append({'kind': 'schedule', 'key': 'watch', 'who': person, 'at': at,
                        'interrupt': True, 'collective': True})

    for person, inv in here.items():
        place = inv['location'] if night and inv['can_act'] else ''
        watch = hidden.get(person)
        if watch:
            # The entry roll precedes movement. Only its own settlement can bind the actual room.
            entering = watch.get('entering') == ctx['turn']
            if entering and place and event['hook'] in ('visit', 'turn'):
                watch['place'] = place
            if not entering or event['hook'] == 'turn':
                watch.pop('entering', None)
            if not place or watch['place'] != place:
                cancel(person)
        if retry.get(person) != place:
            retry.pop(person, None)
        if exposed.get(person) != place:
            exposed.pop(person, None)

    if event['hook'] == 'timer':
        party = [p for p in event['participants'] if p in here and p in hidden and hidden[p]['due'] <= now]
        if not party:
            return
        least = min(party, key=lambda p: here[p]['luck'])
        passed = api.check(least, '幸运', '常规')['passed']
        effects.append({'kind': 'note', 'text': '这一小时平安无事。' if passed else
                        '有普通镇民也跑到这里避难，身后引来了有福者。'})
        for person in party:
            due = hidden[person]['due'] + 60
            if not passed:
                exposed[person] = hidden[person]['place']
            if passed and now < due and due % MIDNIGHT < DAWN:
                schedule(person, due)
            else:
                cancel(person)
        return
    if event['hook'] != 'action':
        return
    args, act = event['arguments'], event['action']
    people = [args.get('who')] if act == 'hide_move' else args.get('people', [])
    if not isinstance(people, list):
        return
    place = ctx['location']
    for person in people:
        if not isinstance(person, str) or person not in here or here[person]['location'] != place:
            continue
        if act == 'leave_cover':
            cancel(person)
            retry.pop(person, None)
            exposed.pop(person, None)
            continue
        if not night or not place or not here[person]['can_act']:
            continue
        if person in exposed or (act == 'take_cover' and person in retry):
            text = '这里已经暴露，先处理眼前的险情。' if person in exposed else '尚未躲好，可以放弃或再试一次。'
            effects.append({'kind': 'note', 'interrupt': True, 'text': text})
            continue
        if act == 'hide_move':
            skill = args.get('skill')
            if skill not in ('潜行', '侦查', '攀爬'):
                return
            cancel(person)
            if not api.check(person, skill, '常规')['passed']:
                if retry.pop(person, None):
                    exposed[person] = place
                    text = '再次失败，行踪已经暴露。'
                else:
                    retry[person] = place
                    text = '检定失败：前方出现险情。可以放弃，也可以再检定一次。'
                effects.append({'kind': 'note', 'interrupt': True, 'text': text})
                return
            retry.pop(person, None)
            effects.append({'kind': 'note', 'text': '检定成功，到达了隐蔽处。'})
        if person not in hidden:
            due = now - now % MIDNIGHT + MIDNIGHT if now % MIDNIGHT >= DAWN else now - now % 60 + 60
            if due % MIDNIGHT < DAWN:
                schedule(person, due)
                if act == 'hide_move':
                    hidden[person]['entering'] = ctx['turn']


def handle(event, ctx, api):
    state = dict(ctx.get('state') or {})
    state['escapes'] = state.get('escapes', 0)
    state['hide_retry'] = dict(state.get('hide_retry') or {})
    effects = []
    if event.get('hook') != 'action':
        if state.get('hidden') or state['hide_retry'] or state.get('exposed'):
            cover(state, ctx, event, effects, api)
        return {'state': state, 'effects': effects}
    act = event.get('action')
    args = event.get('arguments') or {}
    who = args.get('who', '')
    if act in ('take_cover', 'leave_cover', 'hide_move'):
        cover(state, ctx, event, effects, api)
    elif act == 'kill_blessed':
        if not who:
            return {'state': state, 'effects': effects}
        together = args.get('together') is True
        r = api.check(who, '幸运', '常规')
        if together:
            if r['passed']:
                state['escapes'] = state['escapes'] + 1
                effects.append({'kind': 'note', 'text': '混乱中出现了一个空当，攒下一次脱身机会。'})
            else:
                effects.append({'kind': 'note', 'text': '又一名有福者扑了上来。'})
        else:
            if r['passed']:
                effects.append({'kind': 'note', 'text': '在场只有这一名有福者，可以继续任务。'})
            else:
                effects.append({'kind': 'note', 'text': '又一名有福者扑了上来。'})
    elif act == 'dodge_escape':
        if not who or args.get('dodge_passed') is not True:
            return {'state': state, 'effects': effects}
        r = api.check(who, '幸运', '常规')
        if r['passed']:
            effects.append({'kind': 'note', 'text': '趁乱脱身，可以继续任务。'})
        else:
            effects.append({'kind': 'note', 'text': '没能脱身，仍在战斗中。'})
    elif act == 'use_escape':
        n = args.get('count')
        if not isinstance(n, int) or isinstance(n, bool) or n < 1 or n > state['escapes']:
            return {'state': state, 'effects': effects}
        state['escapes'] = state['escapes'] - n
        effects.append({'kind': 'note', 'text': '用掉 ' + str(n) + ' 次脱身机会，相应人数的调查员脱离了战斗。'})
    elif act == 'sniper':
        if not who:
            return {'state': state, 'effects': effects}
        r = api.check(who, '幸运', '常规')
        if r['passed']:
            effects.append({'kind': 'note', 'text': '屋顶的狙击手没注意到你。'})
        else:
            d = api.roll('1D6')[0]
            effects.append({'kind': 'damage', 'who': who, 'amount': d})
            effects.append({'kind': 'note', 'text': '屋顶传来一声枪响，子弹擦伤了你。'})
    return {'state': state, 'effects': effects}
