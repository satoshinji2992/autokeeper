TEATRO = ['teatro', 'teatro_corridor', 'dining_car', 'cabbage_car', 'joy_car', 'dream_car', 'fading_scar', 'jim_childhood', 'crib_car', 'the_other', 'other_street', 'other_home', 'other_skyscraper', 'other_whale', 'other_platform', 'other_edge']
ENV = {'adamson_house': 3, 'adamson_living': 3, 'adamson_bedroom': 3, 'pete_office': 3, 'alarm_bar': 5, 'bar_cellar': 5, 'greenwood_house': 10, 'gw_ground': 10, 'gw_storage': 10, 'gw_upstairs': 10, 'gw_study': 10, 'gw_playroom': 10, 'jim_room': 15}
ENTER = {'alarm_bar': 1, 'bar_cellar': 1, 'gw_ground': 1}
THRESH = [4, 7, 10, 15, 16, 17, 20, 21, 25, 30, 35, 40]
CLUE_GAIN = {'c_warpneck': 2, 'c_warpneck_jim': 2, 'c_trailer': 1, 'c_trailer_self': 2, 'c_camera_play': 2, 'c_doorless_book': 2, 'c_recipe_book': 3, 'c_anagram': 2, 'c_sign_map': 2, 'c_self_talk': 2, 'c_crib_corpse': 2, 'c_kabachi_pages': 8, 'c_duff_sight': 4, 'c_dante_trade': 2, 'c_walkman': 1, 'c_josephine_wounds': 2, 'c_jim_carcosa': 2, 'c_thomas_eschatology': 2, 'c_dream_tape': 4}
SIGN = ['c_invitation', 'c_bar_glyph', 'c_trailer', 'c_playroom_table', 'c_josephine_wounds', 'c_si_poster']

def env_of(loc):
    if loc in TEATRO:
        return 30
    return ENV.get(loc, 0)

# 《失灵》第 37 页。找到书、持有书、完成阅读是三件不同的事。
def can_read(ctx):
    who = ctx.get('acting')
    at = ctx.get('items', {}).get('king_in_yellow')
    return bool(who and at and (at == who or (at == ctx.get('location') and 'c_kiy_book' in ctx['clues'])))


def start_reading(event, ctx, state):
    if state.get('book_read') or not can_read(ctx):
        return {'state': state, 'keeper': '原件不在手边或已读完，不重复结算。'}
    art = event.get('arguments', {}).get('art')
    if not isinstance(art, str) or not art.strip() or len(art) > 32 or any(c in art for c in '()（）'):
        return {'state': state, 'keeper': '先请特工自选一项艺术专攻，art 只填括号内的专攻名称。'}
    if state.get('reading', {}).get('turn') == ctx['turn']:
        return {'state': state}
    state['reading'] = {'who': ctx['acting'], 'turn': ctx['turn'], 'start': ctx['minutes'], 'art': art.strip()}
    return {'state': state, 'effects': [{'kind': 'delay', 'minutes': 60}]}


# 第 55 页。单人稿没有多席贡献记录，不将整桌成果擅自归给某一席。
def settle(event, ctx, state, self_c, ambient, api):
    survivors = event['survivors']
    if state.get('settled') or len(survivors) != 1 or len(ctx['investigators']) > 1:
        return {'state': state}
    who = survivors[0]
    found = 'c_kiy_book' in ctx['clues'] or ctx.get('items', {}).get('king_in_yellow') == who
    broadcast = sum(api.roll('1D6')) if 'broadcast_cut' in event['flags'] else 0
    performance = sum(api.roll('2D6')) if event['ending'] == 'end_stopped' else 0
    unread = sum(api.roll('1D8')) if found and not state.get('book_read') else 0
    gain = broadcast + performance
    state['settled'] = {'broadcast': broadcast, 'performance': performance, 'unread': unread}
    state['self'] = max(0, self_c - gain - unread)
    state['eff'] = state['self'] + ambient
    effects = [{'kind': 'regain', 'who': who, 'key': 'san', 'amount': gain}] if gain else []
    return {'state': state, 'effects': effects}


def handle(event, ctx, api):
    state = dict(ctx.get('state') or {})
    self_c = state.get('self', 1)
    seen = list(state.get('seen', []))
    on = list(state.get('on', []))
    hook = event.get('hook')
    loc = ctx.get('location') or ''
    minutes = ctx.get('minutes') or 0
    hour = (minutes // 60) % 24
    night = (hour >= 18 or hour < 6) and loc not in TEATRO
    ambient = env_of(loc) + (10 if night else 0)
    if hook == 'answer' and event.get('prompt') == 'leaf_art':
        art = event.get('value', '').strip()
        if not art or len(art) > 32 or any(c in art for c in '()（）'):
            art = '戏剧'
        return {'state': state, 'effects': [{'kind': 'skill', 'who': event['who'], 'key': '艺术(' + art + ')', 'amount': 5}]}
    if hook == 'ending':
        return settle(event, ctx, state, self_c, ambient, api)
    if hook == 'action' and event.get('action') == 'read_kiy':
        return start_reading(event, ctx, state)
    effects = []
    # 只承认发起阅读的同一拍完整走完一小时；中断后再等一小时也不会补发。
    if hook == 'turn' and 'reading' in state:
        reading = state.pop('reading')
        who = reading['who']
        if (not state.get('book_read') and who == ctx['acting'] and reading['turn'] == ctx['turn']
                and minutes >= reading['start'] + 60 and can_read(ctx)):
            state['book_read'] = True
            self_c += 8
            effects.append({'kind': 'sanity', 'who': who, 'success': '1D4+2', 'failure': '1D4+2', 'sanity_kind': '非自然'})
            effects.append({'kind': 'skill', 'who': who, 'key': '艺术(' + reading['art'] + ')', 'amount': 5})
            effects.append({'kind': 'skill', 'who': who, 'key': '非自然知识', 'amount': 5})
    day = minutes // 1440
    counted = state.get('days', 0)
    if day > counted:
        self_c = self_c + 3 * (day - counted)
        counted = day
    if hook == 'visit' or hook == 'turn':
        if loc in ENTER and ('enter_' + loc) not in seen:
            self_c = self_c + ENTER[loc]
            seen.append('enter_' + loc)
        if loc in TEATRO and 'teatro' not in seen:
            self_c = self_c + 6
            seen.append('teatro')
    if hook == 'clue':
        cid = event.get('clue') or ''
        if cid in CLUE_GAIN and ('clue_' + cid) not in seen:
            self_c = self_c + CLUE_GAIN[cid]
            seen.append('clue_' + cid)
            if cid == 'c_kabachi_pages':
                effects.append({'kind': 'prompt', 'key': 'leaf_art', 'who': ctx['acting'], 'title': '喀巴奇·劳的叶片',
                                'text': '艺术 +5%，选择专攻（只填名称，留空选戏剧）', 'style': 'text'})
        if cid in SIGN and 'sign' not in seen:
            self_c = self_c + 4
            seen.append('sign')
    if hook == 'action' and event.get('action') == 'adjust':
        args = event.get('arguments') or {}
        amt = args.get('amount', 0)
        if amt in range(-20, 21):
            self_c = self_c + amt
    if self_c < 0:
        self_c = 0
    eff = self_c + ambient
    wants = []
    for t in THRESH:
        wants.append(['corr_' + str(t), eff >= t])
    wants.append(['self_25', self_c > 25])
    wants.append(['self_50', self_c > 50])
    for pair in wants:
        key = pair[0]
        if pair[1] and key not in on:
            effects.append({'kind': 'flag', 'key': key})
            on.append(key)
        elif (not pair[1]) and key in on:
            effects.append({'kind': 'flag', 'key': key, 'on': False})
            on.remove(key)
    state['self'] = self_c
    state['days'] = counted
    state['seen'] = seen
    state['on'] = on
    state['eff'] = eff
    return {'state': state, 'effects': effects, 'keeper': '个体腐化 ' + str(self_c) + '，有效腐化 ' + str(eff)}
