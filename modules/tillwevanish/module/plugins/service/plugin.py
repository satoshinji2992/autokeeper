"""Issue the table's opening cost once and use only an explicitly classified shock."""


def handle(event, ctx, api):
    state = ctx["state"]
    effects = []
    out = {"state": state, "effects": effects}
    if event["hook"] == "start":
        for card in ctx["investigators"]:
            who = card["id"]
            if who not in state:
                loss = sum(api.roll("3D10"))
                state[who] = loss
                effects.append({"kind": "luck", "who": who, "amount": -loss})
    elif event.get("rule") == "sanity_terms" and event["input"].get("kind") == "human_violence":
        out["rule"] = {"minimum": True}
    return out
