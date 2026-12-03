#!/usr/bin/env python3
"""Fetch WideShot Discord members grouped by role and write members.json.

Runs in GitHub Actions. Needs DISCORD_BOT_TOKEN (repo secret) and
DISCORD_GUILD_ID in the environment. members.json is only rewritten when
the member list actually changes, so the repo isn't re-committed every run.
"""

import json
import os
import urllib.request
from datetime import datetime, timezone

API = "https://discord.com/api/v10"
TOKEN = os.environ["DISCORD_BOT_TOKEN"]
GUILD_ID = os.environ.get("DISCORD_GUILD_ID", "1562938490675658754")
OUTPUT = "members.json"


def get(path):
    request = urllib.request.Request(
        API + path,
        headers={
            "Authorization": "Bot " + TOKEN,
            "User-Agent": "WideShotMembers (https://wideshotcreative.github.io, 1.0)",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def avatar_url(user):
    if user.get("avatar"):
        return "https://cdn.discordapp.com/avatars/{}/{}.png?size=64".format(
            user["id"], user["avatar"]
        )
    # New Discord usernames: default avatar picked from the user ID.
    index = (int(user["id"]) >> 22) % 6
    return "https://cdn.discordapp.com/embed/avatars/{}.png".format(index)


def display_name(member):
    user = member["user"]
    return member.get("nick") or user.get("global_name") or user["username"]


def main():
    roles = get("/guilds/{}/roles".format(GUILD_ID))
    members = get("/guilds/{}/members?limit=1000".format(GUILD_ID))

    role_map = {role["id"]: role for role in roles if role["name"] != "@everyone"}
    ordered = sorted(role_map.values(), key=lambda role: role["position"], reverse=True)

    sections = []
    used_roles = set()
    for role in ordered:
        section_members = []
        for member in members:
            user = member["user"]
            if user.get("bot") or role["id"] not in member.get("roles", []):
                continue
            used_roles.update(member.get("roles", []))
            section_members.append(
                {"name": display_name(member), "avatar": avatar_url(user)}
            )
        if not section_members:
            continue
        section_members.sort(key=lambda m: m["name"].lower())
        sections.append(
            {
                "role": role["name"],
                "color": "#{:06x}".format(role["color"]) if role["color"] else None,
                "members": section_members,
            }
        )

    # Everyone with no role other than @everyone goes in a final section.
    roleless = [
        {"name": display_name(m), "avatar": avatar_url(m["user"])}
        for m in members
        if not m["user"].get("bot") and not m.get("roles")
    ]
    if roleless:
        roleless.sort(key=lambda m: m["name"].lower())
        sections.append({"role": "Members", "color": None, "members": roleless})

    changed = True
    if os.path.exists(OUTPUT):
        with open(OUTPUT, encoding="utf-8") as f:
            try:
                existing = json.load(f)
            except json.JSONDecodeError:
                existing = None
        if existing and existing.get("roles") == sections:
            changed = False

    if changed:
        data = {
            "updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "roles": sections,
        }
        with open(OUTPUT, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.write("\n")
        print("members.json updated")
    else:
        print("member list unchanged, members.json left as is")


if __name__ == "__main__":
    main()
