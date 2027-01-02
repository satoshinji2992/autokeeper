"""Private exposure counters and a shared environmental deadline."""

SITES = ("ruan_home", "huang_home", "library", "music_square", "night_market", "shipowei", "drain_tunnel", "player_home")
METHODS = {"pry": "力量", "clear": "敏捷", "patch": "智力"}


def contact(result, ctx, who, api):
    for card in ctx["investigators"]:
        if card["id"] == who and who in ctx["members"] and card["location"] == ctx["location"]:
            break
    else:
        return
    if api.check(who, "体质")["passed"]:
        return
    levels = result["state"].setdefault("levels", {})
    if not levels:
        result["effects"].append({"kind": "flag", "key": "pc_transforming"})
    levels[who] = levels.get(who, 0) + 1
    signs = {1: "手背刚擦干，又渗出一层水。", 3: "潮声里好像有人在叫你。"}
    if levels[who] in signs:
        result["effects"].append({"kind": "show", "to": [who], "frames": [{"text": signs[levels[who]]}]})
    result["keeper"] = "已有征兆的调查员：" + "、".join(levels)[:80] + "。抵达闸门才发生邀请。"


def gate(result, ctx, args, api):
    state = result["state"]
    method = args.get("method")
    if ctx["location"] != "drain_gate" or "gate_sealed" in ctx["flags"] or method not in ("pry", "clear", "patch"):
        return
    who = ctx["acting"]
    attempt = [ctx["turn"], who]
    if state.get("attempt") == attempt or who not in ctx["members"]:
        return
    state["attempt"] = attempt
    effects = result["effects"]
    if api.check(who, METHODS[method])["passed"]:
        effects.append({"kind": "flag", "key": "gate_sealed"})
        return
    fails = state.get("gate_fails", 0) + 1
    state["gate_fails"] = fails
    effects.append({"kind": "delay", "minutes": 60})
    if args.get("patrol") is True and fails % 3 == 0 and api.roll("1D3")[0] == 1:
        effects.append({"kind": "flag", "key": "gate_patrol"})


def handle(event, ctx, api):
    state = ctx["state"]
    result = {"state": state, "effects": []}
    if event["hook"] == "visit":
        site = event["location"]
        seen = state.setdefault("seen", [])
        if site in SITES and site not in seen:
            seen.append(site)
            if len(seen) == 2:
                result["effects"].append({"kind": "flag", "key": "outbreak_ready"})
    elif event["hook"] == "action":
        args = event.get("arguments", {})
        if event["action"] == "contact_water":
            contact(result, ctx, args.get("who", ctx["acting"]), api)
        elif event["action"] == "gate_attempt":
            gate(result, ctx, args, api)
    return result
