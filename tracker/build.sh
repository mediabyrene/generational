#!/bin/sh
set -eu
cd "$(dirname "$0")"
out=../v6/.vercel/output
fn="$out/functions/api/visit.func"
mkdir -p "$fn"
./node_modules/.bin/esbuild collect.cjs --bundle --platform=node --target=node22 --outfile="$fn/index.js"
echo '{"runtime":"nodejs22.x","handler":"index.js","launcherType":"Nodejs","shouldAddHelpers":false}' > "$fn/.vc-config.json"
cp ../v6/index.html ../v6/mission.html ../v6/visit.js ../v6/measure.js "$out/static/"
