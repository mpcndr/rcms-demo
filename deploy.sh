#!/usr/bin/env bash
# Publish the built mockup to Vercel as a static site (served at the site root; Design 1 was removed 17/11).
# Usage: tools/demo-mockup/deploy.sh [--dry-run]
set -euo pipefail

DRY_RUN=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    *) echo "Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
SITE="$SCRIPT_DIR/.site"
SRC="$ROOT/docs/design/mockups/rcms-role-screens.html"

# 1. Check input
if [ ! -f "$SRC" ]; then
  echo "ไม่พบไฟล์: $SRC" >&2
  echo "กรุณารัน 'node tools/demo-mockup/build.mjs' ก่อน" >&2
  exit 1
fi

# 1b. Other chats share this checkout: list mockup work that is not committed, since it is in what gets published
DIRTY="$(git -C "$ROOT" status --porcelain -- tools/demo-mockup docs/design/mockups || true)"
if [ -n "$DIRTY" ]; then
  echo "คำเตือน: mockup มีงานที่ยังไม่ commit ซึ่งจะถูก deploy ไปด้วย:" >&2
  echo "$DIRTY" >&2
fi

# 2. Prepare site dir (keep .vercel/); the mockup itself is the landing page
mkdir -p "$SITE"
find "$SITE" -mindepth 1 -maxdepth 1 ! -name '.vercel' -exec rm -rf {} +
cp "$SRC" "$SITE/index.html"

# 3. version.json from the build id/label stamped by build.mjs (<meta name="rcms-build"> / <meta name="rcms-build-label">)
meta_of() { sed -n "s/.*<meta name=\"$2\" content=\"\([^\"]*\)\">.*/\1/p" "$1" | head -n 1; }
BUILD_ID="$(meta_of "$SRC" rcms-build)"; BUILD_LABEL="$(meta_of "$SRC" rcms-build-label)"
if [ -z "$BUILD_ID" ] || [ -z "$BUILD_LABEL" ]; then
  echo "ไม่พบ build id ในไฟล์ HTML — กรุณารัน 'node tools/demo-mockup/build.mjs' ใหม่" >&2
  exit 1
fi
node -e 'process.stdout.write(JSON.stringify({id: process.argv[1], label: process.argv[2]}, null, 2) + "\n")' "$BUILD_ID" "$BUILD_LABEL" > "$SITE/version.json"

# 4. vercel.json
cat > "$SITE/vercel.json" <<'JSON'
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" },
        { "key": "Cache-Control", "value": "no-cache" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/design-1.html", "destination": "/index.html" },
    { "source": "/design-2.html", "destination": "/index.html" },
    { "source": "/rcms-role-screens.html", "destination": "/index.html" },
    { "source": "/rcms-role-screens-multi-company.html", "destination": "/index.html" }
  ],
  "cleanUrls": false
}
JSON

if [ "$DRY_RUN" -eq 1 ]; then
  echo "Dry run เสร็จแล้ว ไม่ได้ deploy — site dir: $SITE"
  exit 0
fi

# 5. First-run link
if [ ! -f "$SITE/.vercel/project.json" ]; then
  npx --yes vercel@latest link --yes --project rcms-mockup --cwd "$SITE"
fi

# 6. Deploy
npx --yes vercel@latest deploy --prod --yes --cwd "$SITE"
echo "deploy เสร็จแล้ว — Production URL แสดงอยู่ด้านบน"
echo "build ที่ deploy: $BUILD_ID — บันทึกลง docs/project/status.md หัวข้อ Mockup"
