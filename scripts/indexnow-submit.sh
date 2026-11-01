#!/usr/bin/env bash
# IndexNow 批量提交：拉取线上 sitemap → 全量 POST 给 api.indexnow.org。
# 用法: bash scripts/indexnow-submit.sh [sitemapURL]   (缺省线上正式域 sitemap)
# 前置: key 文件已随 public/ 部署上线 (IndexNow 会回访 /<key>.txt 验证)。
# 发布新闻/新页后跑一次即可，Bing/Yandex/Seznam/Naver 共享受理。
set -euo pipefail

SITEMAP="${1:-https://phantombladezero.live/sitemap.xml}"
KEY_FILE="$(find "$(dirname "$0")/../public" -maxdepth 1 -name '[0-9a-f]*.txt' | head -1)"
if [ -z "$KEY_FILE" ]; then echo "未找到 public/ 下的 IndexNow key 文件" >&2; exit 1; fi
KEY="$(cat "$KEY_FILE")"
HOST="$(python3 -c "import sys; from urllib.parse import urlparse; print(urlparse(sys.argv[1]).netloc)" "$SITEMAP")"

URLS="$(curl -sf --noproxy '*' -m 30 "$SITEMAP" | grep -o '<loc>[^<]*</loc>' | sed 's/<[^>]*>//g')"
if [ -z "$URLS" ]; then echo "sitemap 无 URL: $SITEMAP" >&2; exit 1; fi
COUNT="$(printf '%s\n' "$URLS" | wc -l | tr -d ' ')"

STATUS="$(printf '%s\n' "$URLS" | SITEMAP_HOST="$HOST" SITEMAP_KEY="$KEY" python3 -c '
import json, os, sys, urllib.request, urllib.error
host, key = os.environ["SITEMAP_HOST"], os.environ["SITEMAP_KEY"]
urls = [u.strip() for u in sys.stdin if u.strip()]
req = urllib.request.Request(
    "https://api.indexnow.org/indexnow",
    data=json.dumps({
        "host": host, "key": key,
        "keyLocation": f"https://{host}/{key}.txt",
        "urlList": urls,
    }).encode(),
    headers={"Content-Type": "application/json; charset=utf-8"},
    method="POST")
try:
    print(urllib.request.urlopen(req, timeout=30).status)
except urllib.error.HTTPError as e:
    print(e.code)
')"
echo "HTTP $STATUS — $HOST 提交 $COUNT 条 URL (key=${KEY:0:8}…)"
case "$STATUS" in 200|202) exit 0 ;; *) echo "IndexNow 拒绝: 检查 key 文件线上可达 (curl https://$HOST/$KEY.txt)" >&2; exit 1 ;; esac
