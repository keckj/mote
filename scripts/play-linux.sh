#!/usr/bin/env bash
# WHY: the desktop window needs its own Vulkan surface. The headless
# settings cost the viewer most of the beats of a 120 Hz screen on X11.
set -eu
cd "$(dirname "$0")/.."
chrome=${MOTE_CHROME:-"$HOME/tools/chrome-cft/chrome-linux64/chrome"}
if [[ ! -x "$chrome" ]]; then
    chrome=$(command -v google-chrome || command -v chromium || true)
fi
if [[ -z "$chrome" ]]; then
    echo "Set MOTE_CHROME to the path to Chrome for Testing." >&2
    exit 1
fi

driver=/usr/share/vulkan/icd.d/nvidia_icd.json
if [[ -e /dev/nvidia0 && -f "$driver" ]]; then export VK_DRIVER_FILES=${VK_DRIVER_FILES:-$driver}; fi
window=(--enable-gpu --ozone-platform=x11 --enable-features=Vulkan --force_high_performance_gpu
    --no-first-run --no-default-browser-check --disable-extensions --start-maximized)
if [[ ${MOTE_ANGLE:-vulkan} == gl ]]; then
    window+=(--use-angle=gl --disable-vulkan-surface)
else
    window+=(--use-angle=vulkan)
fi

# The guarded viewer benchmark owns its temporary profile and local server.
if [[ ${1:-} == --bench ]]; then
    exec "$chrome" "${window[@]}" --user-data-dir="$2" --remote-debugging-port=0 --app="$3"
fi

profile=$(mktemp -d)
server=
cleanup() {
    if [[ -n "$server" ]]; then kill "$server" 2>/dev/null || true; fi
    rm -rf -- "$profile"
}
trap cleanup EXIT
url=http://localhost:5200/
ready() { curl --fail --silent --max-time 1 "$url" | grep -q '<title>mote.gs'; }
if ! ready; then
    node node_modules/vite/bin/vite.js &
    server=$!
    for ((attempt=0; attempt<100; attempt++)); do
        if ready; then break; fi
        kill -0 "$server" 2>/dev/null || exit 1
        sleep .1
    done
    ready || { echo "mote.gs did not start at $url" >&2; exit 1; }
fi

"$chrome" "${window[@]}" --user-data-dir="$profile" --app="$url${1:-?lake&height=1440}"
