#!/usr/bin/env python3
"""Build public/gacha/data.js from scripts/pbz-cards/sources.json.

Pure stdlib. Deterministic: same sources.json -> identical data.js (stable ids,
stable stat jitter derived from id hashes), so pool updates never invalidate saves.

Usage: python3 scripts/pbz-cards/build_pbz_dataset.py
"""
import hashlib
import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # pbz-wiki-legends/
SRC = ROOT / "scripts/pbz-cards/sources.json"
OUT = ROOT / "public/gacha/data.js"

TIER_NAMES = ["N", "R", "SR", "SSR"]
RAID_VALUE = {"boss": 1, "edge": 2, "weapon": 3, "character": 4, "location": 5, "gear": 6, "cosmetic": 7, "concept": 8, "quest": 9}
# Transparent stat formula (documented in the game's About tab):
#   ATK = (category base + region progress * 220) * rarity multiplier * stable per-card jitter
#   DEF = (category base + region progress * 160) * rarity multiplier * stable per-card jitter
ATK_BASE = {"boss": 6500, "character": 5600, "edge": 4900, "weapon": 4400, "gear": 3600, "location": 3000, "quest": 3200, "cosmetic": 2600, "concept": 2600}
DEF_BASE = {"boss": 7200, "location": 5600, "character": 4800, "concept": 4000, "quest": 4000, "gear": 3800, "edge": 3600, "weapon": 3400, "cosmetic": 3000}
RARITY_MUL = [1.0, 1.22, 1.48, 1.85]


def jitter(card_id: str, salt: str) -> float:
    h = int(hashlib.sha256((card_id + salt).encode()).hexdigest()[:8], 16)
    return 0.92 + (h % 160) / 1000.0  # 0.92 .. 1.079


def clamp(v: float) -> int:
    return max(0, min(15000, round(v)))


def main() -> None:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    regions = data["regions"]
    region_idx = {name: i for i, name in enumerate(regions)}
    cards_out, ids = [], set()
    tier_counts = [0, 0, 0, 0]
    tag_counts = {}
    for c in data["cards"]:
        cid = c["id"]
        if cid in ids:
            sys.exit(f"DUP id: {cid}")
        ids.add(cid)
        ra = c["rarity"]
        if not 0 <= ra <= 3:
            sys.exit(f"bad rarity on {cid}")
        tag = c["tag"]
        if tag not in ATK_BASE:
            sys.exit(f"bad tag on {cid}: {tag}")
        ridx = region_idx.get(c.get("region") or "", 0)
        atk = clamp((ATK_BASE[tag] + ridx * 220) * RARITY_MUL[ra] * jitter(cid, "atk"))
        dfn = clamp((DEF_BASE[tag] + ridx * 160) * RARITY_MUL[ra] * jitter(cid, "def"))
        u = c.get("u") or ""
        # Guide-available rule (explained in About): the card links to a specific
        # guide article (three or more path segments), not a hub page.
        guide_available = u.count("/") >= 3 and not u.endswith(("/guides/bosses", "/guides/guide/complete-guide"))
        img = c.get("img") or ""
        th = f"assets/{img}" if img else ""
        cards_out.append({
            "i": cid, "t": c["en"], "t2": c.get("zh") or "", "e": c["e"], "e2": c.get("e2") or "",
            "th": th, "tag": tag, "r": ra, "atk": atk, "def": dfn,
            "u": u, "ga": guide_available, "src": c.get("src", []),
            "region": c.get("region") or "",
        })
        tier_counts[ra] += 1
        tag_counts[tag] = tag_counts.get(tag, 0) + 1

    if any(t == 0 for t in tier_counts):
        sys.exit(f"empty tier: {tier_counts}")

    meta_src = {k: v for k, v in data["meta"]["sources"].items()}
    out = {
        "meta": {
            "built": date.today().isoformat(),
            "poolVersion": data["meta"]["poolVersion"],
            "lang": "en",
            "langs": ["en", "zh"],
            "source": "Phantom Blade Zero bosses, Phantom Edges and world entries, cross-checked across the linked public sources.",
            "total": len(cards_out),
            "tierCounts": tier_counts,
            "tierNames": TIER_NAMES,
            "license": (
                "Unofficial fan feature on an independent fan site; not affiliated with, endorsed by, or sponsored by S-GAME. "
                "Phantom Blade Zero and all related marks are the property of PARAWULIN PRODUCTION LIMITED. "
                "Card names and descriptions reference publicly released game information; card art (where present) is official "
                "press/media material used for non-commercial fan reference, credited per card. No sale, no ads, no gacha monetization. "
                "Taken down promptly on request from the rights holder."
            ),
            "sources": meta_src,
        },
        "cards": cards_out,
    }
    payload = "window.PBZ_CARDS = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(payload, encoding="utf-8")
    print(f"OK {len(cards_out)} cards -> {OUT}")
    print(f"tiers {dict(zip(TIER_NAMES, tier_counts))}")
    print(f"tags {tag_counts}")
    zh_titled = sum(1 for c in cards_out if c["t2"])
    print(f"zh titled {zh_titled}, with art {sum(1 for c in cards_out if c['th'])}, guide-linked {sum(1 for c in cards_out if c['ga'])}")


if __name__ == "__main__":
    main()
