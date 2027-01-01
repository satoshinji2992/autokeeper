def handle(event, ctx, api):
    # 临时疯狂会消退。只记亲历者，照用本次理智检定的裁定。
    state = dict(ctx["state"])
    if event["hook"] == "rule" and event["core"]["temporary"]:
        state[event["input"]["who"]] = True
    effects = []
    if event["hook"] == "ending":
        for who in event["survivors"]:
            if who in state:
                effects.append({"kind": "skill", "who": who, "key": event["lore"], "amount": 5})
    return {"state": state, "effects": effects}
