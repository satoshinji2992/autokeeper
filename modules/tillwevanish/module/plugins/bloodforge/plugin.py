"""A secret carried by physical weapons. Only the committed injury identifies the victim."""


def vision(who, text):
    return {"kind": "show", "to": [who], "frames": [{"text": text}]}


def strike(event, ctx, state, effects):
    item = event.get("item")
    wound = event.get("injury")
    if not wound or not item or not event.get("human") or event["amount"] <= 0:
        return
    arms = state["arms"]
    if item not in arms:
        return
    if arms[item] == "dormant":
        kills = state.setdefault("kills", {})
        if event["dead"]:
            kills[item] = kills.get(item, 0) + 1
        return
    if arms[item] != "active":
        return

    # The weapon can change hands. Later wounds do not extend a victim's deadline.
    marked = state.setdefault("marked", {})
    who = event["who"]
    marked.setdefault(who, "pending")
    if not event["dead"]:
        marked.setdefault(event["target"], "pending")
    if any(card["id"] == who for card in ctx["investigators"]):
        effects.append(vision(who, "四周骤然冷了下来。一团白炽的火在极远处睁开眼睛。"))
        effects.append({"kind": "sanity", "who": who, "success": "1D3", "failure": "1D8", "sanity_kind": "supernatural"})


def action(event, ctx, api, state, effects):
    name = event["action"]
    args = event.get("arguments", {})
    who = ctx["acting"]
    if name == "deadline":
        person = args.get("who", who)
        minutes = args.get("minutes")
        if (person in ctx["members"] and state.get("marked", {}).get(person) == "pending"
                and isinstance(minutes, int) and not isinstance(minutes, bool) and 1 <= minutes <= 10080):
            state["marked"][person] = "waiting"
            effects.append({"kind": "timer", "key": "burn", "minutes": minutes, "who": person, "interrupt": True})
        return

    # A replacement must already have been issued by the host. An old weapon keeps its state.
    item = args.get("item")
    if not isinstance(item, str) or not any(card["id"] == who and item in card["weapons"] for card in ctx["investigators"]):
        return
    arms = state["arms"]
    if name == "replacement" and item not in arms:
        arms[item] = "clean" if api.check(who, "幸运")["passed"] else "dormant"
    elif name == "activate" and arms.get(item) == "dormant" and state.get("kills", {}).get(item):
        arms[item] = "active"
    elif name == "contact" and arms.get(item) == "active":
        effects.append(vision(who, "焦煳味钻进鼻腔，衣袖上却找不到一处火星。"))
        if args.get("shock") is True:
            effects.append({"kind": "sanity", "who": who, "success": "1", "failure": "1D4", "sanity_kind": "supernatural"})


def handle(event, ctx, api):
    state = ctx["state"]
    effects = []
    hook = event["hook"]
    if hook == "start":
        arms = state.setdefault("arms", {})
        arms["i_ppk_demo"] = "active"
        for card in ctx["investigators"]:
            for key, name in card["weapons"].items():
                if name == "瓦尔特 PPK 配枪（握柄刻着奇怪的花纹）":
                    arms[key] = "active"
    elif hook == "harm":
        strike(event, ctx, state, effects)
    elif hook == "action":
        action(event, ctx, api, state, effects)
    elif hook == "timer" and event["key"] == "burn":
        who = event["who"]
        if state.get("marked", {}).get(who) == "waiting":
            state["marked"][who] = "due"
            effects.append(vision(who, "热意已穿过皮肤，从骨头里漫了出来。"))
    elif hook == "roll" and event.get("purpose") == "sanity" and event.get("sanity_kind") == "factory_fire":
        who = event["who"]
        if not api.check(who, "敏捷")["passed"]:
            effects.append({"kind": "damage", "who": who, "amount": api.roll("1D8")[0]})

    out = {"state": state, "effects": effects}
    if state.get("marked"):
        stages = {"pending": "待定时", "waiting": "倒计时", "due": "已到期，立即裁定"}
        people = sorted(state["marked"].items(), key=lambda pair: pair[1] != "due")
        out["keeper"] = "；".join(who + " " + stages[step] for who, step in people)[:120]
    return out
