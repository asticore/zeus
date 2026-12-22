#!/bin/sh
# Test scripts/youtube.mjs without the network: caption clean-up, --grep, --max, bad input, missing and failing yt-dlp.
ROOT=$(cd "$(dirname "$0")/.." && pwd)
Y="$ROOT/scripts/youtube.mjs"
V="$ROOT/tests/fixtures/youtube.vtt"
NODE=$(command -v node)
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
cd "$T" || exit 1
fail() { echo "FAIL: $1" >&2; exit 1; }

node "$Y" --vtt "$V" >/dev/null || fail "vtt run"
printf '%s\n' '[0:00] welcome to the talk today caching' '[0:40] cache writes cost 1.25x & reads 0.1x' \
  '[1:02:03] thanks for watching' | diff - .zeus/logs/youtube-youtube.txt || fail "transcript text"
out=$(node "$Y" --vtt "$V" --grep 'WRITES')
echo "$out" | grep -q '0:40' || fail "--grep match"
echo "$out" | grep -q 'welcome' && fail "--grep shows other lines"
node "$Y" --vtt "$V" --max 10 | grep -q 'cut at 10 characters' || fail "--max"

# Bad input stops before yt-dlp runs: exit 2.
for bad in 'https://example.com/watch?v=dQw4w9WgXcQ' '--exec' 'https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ'; do
  PATH="$T" "$NODE" "$Y" "$bad" 2>/dev/null
  [ $? -eq 2 ] || fail "accepted: $bad"
done
PATH="$T" "$NODE" "$Y" https://youtu.be/dQw4w9WgXcQ 2>err.txt
[ $? -eq 3 ] || fail "missing yt-dlp exit code"
grep -q 'yt-dlp not found' err.txt || fail "missing yt-dlp message"

# A stand-in yt-dlp: writes captions for a video, prints JSON for a search.
mkdir bin
cat > bin/yt-dlp <<EOF
#!/bin/sh
printf '%s\n' "\$@" > "$T/args.txt"
case "\$*" in
  *ytsearch*) echo '{"id":"dQw4w9WgXcQ","title":"Prompt caching","channel":"Docs","duration":754,"view_count":10,"timestamp":1760000000}' ;;
  *watch*) while [ \$# -gt 0 ]; do [ "\$1" = -o ] && cp "$V" "\$(dirname "\$2")/x.en.vtt"; shift; done ;;
esac
EOF
chmod +x bin/yt-dlp
PATH="$T/bin:$PATH" node "$Y" 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5' --grep cache | grep -q '^dQw4w9WgXcQ: 3 lines saved.*1 match' || fail "video run"
PATH="$T/bin:$PATH" node "$Y" search 'prompt caching' --n 1 | grep -q '^2025-10-09 | 12:34 | 10 views | Docs | Prompt caching | https://youtu.be/dQw4w9WgXcQ$' || fail "search row"
grep -qx 'ytsearch1:prompt caching' args.txt || fail "search arguments"

printf '#!/bin/sh\necho "ERROR: Video unavailable" >&2\nexit 1\n' > bin/yt-dlp
PATH="$T/bin:$PATH" node "$Y" dQw4w9WgXcQ 2>&1 | grep -q 'yt-dlp failed: ERROR: Video unavailable' || fail "yt-dlp error"
printf '#!/bin/sh\necho "ERROR: Sign in to confirm you are not a bot." >&2\nexit 1\n' > bin/yt-dlp
PATH="$T/bin:$PATH" node "$Y" dQw4w9WgXcQ 2>/dev/null
[ $? -eq 4 ] || fail "bot check exit code"
echo "youtube test ok"
