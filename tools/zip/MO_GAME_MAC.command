#!/bin/bash
# Mo game co nhac ngay (khong can bam). Dung Chrome hoac Edge, cua so rieng, luu cai dat rieng.
cd "$(dirname "$0")" || exit 1
FILE="$PWD/SanDoVat.html"
[ -f "$FILE" ] || { echo "Khong thay SanDoVat.html. Hay giai nen ZIP truoc."; exit 1; }
URL="file://$(printf '%s' "$FILE" | sed 's/ /%20/g')"
FLAGS=(--app="$URL" --autoplay-policy=no-user-gesture-required --user-data-dir="$HOME/.sandovat-profile" --no-first-run --no-default-browser-check)
for APP in "Google Chrome" "Microsoft Edge" "Chromium" "Brave Browser"; do
  if [ -d "/Applications/$APP.app" ]; then open -na "$APP" --args "${FLAGS[@]}"; exit 0; fi
done
for BIN in google-chrome chromium chromium-browser microsoft-edge; do
  if command -v $BIN >/dev/null 2>&1; then "$BIN" "${FLAGS[@]}" >/dev/null 2>&1 & exit 0; fi
done
echo "Khong tim thay Chrome/Edge. Hay mo SanDoVat.html bang trinh duyet va bam vao man hinh de co nhac."
open "$FILE" 2>/dev/null || xdg-open "$FILE"
