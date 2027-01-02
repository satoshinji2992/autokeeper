"""One elective skill and a personal source of comfort, both chosen by the player."""


def tell(who, text):
    return {"kind": "show", "to": [who], "frames": [{"text": text}]}


def choose(card, data, skill):
    if data.get("skill"):
        return "本局特长已选定为" + data["skill"] + "。"
    subjects = card.get("occupation_skills", [])
    if not skill or skill not in card.get("skills", []) or skill in subjects or skill.split("(")[0] in subjects:
        return "请用 /特长 技能名 选一项非职业技能。"
    data["skill"] = skill
    return "本局进行" + skill + "检定时，多一颗奖励骰。"


def handle(event, ctx, api):
    state = ctx["state"]
    effects = []
    result = {"state": state, "effects": effects}
    hook = event["hook"]
    if hook == "rule":
        check = event["input"]
        data = state.get(check.get("who"), {})
        skill = check.get("skill")
        if event["rule"] == "sanity_terms" and check.get("kind") != "lost_toy" and data.pop("ready", False):
            data["using"] = True
            result["rule"] = {"bonus": 1}
        elif skill and skill == data.get("skill"):
            result["rule"] = {"bonus": min(2, event["core"]["bonus"] + 1)}
        return result

    who = event.get("who") or ctx.get("acting")
    if hook == "command":
        for card in ctx["investigators"]:
            if card["id"] == who:
                data = state.setdefault(who, {})
                if event["command"] == "特长":
                    text = choose(card, data, event.get("text", "").strip())
                elif data.get("using"):
                    text = "请先完成这次理智检定。"
                elif data.get("lost") or not card.get("connection"):
                    text = "你已无法再从关键玩具得到支持。"
                else:
                    data["ready"] = not data.get("ready")
                    text = "下一次理智检定使用关键玩具。" if data["ready"] else "已收起玩具。"
                effects.append(tell(who, text))
                break
    elif hook == "roll" and event.get("purpose") == "sanity" and state.get(who, {}).pop("using", False):
        if event["passed"]:
            effects.append({"kind": "regain", "who": who, "key": "san", "amount": api.roll("1D6")[0], "recover": True})
            effects.append(tell(who, "想起玩具陪伴你的时光，你稍微安下心来。"))
        else:
            state[who]["lost"] = True
            effects.append(tell(who, "玩具依然属于你，却再也无法给你当初的安慰。"))
    elif hook == "action" and event["action"] == "lost_toy":
        for card in ctx["investigators"]:
            if card["id"] == who and card.get("connection") and not state.get(who, {}).get("lost"):
                data = state.setdefault(who, {})
                data["lost"] = True
                data.pop("ready", None)
                effects.append({"kind": "sanity", "who": who, "success": "1", "failure": "1D6", "sanity_kind": "lost_toy"})
                break
    return result
