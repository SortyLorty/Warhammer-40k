#!/bin/sh
# Ricostruisce campo/index.html dal sorgente campo/src/app.js, convertendo il codice
# per i browser più vecchi (Chrome/Samsung Internet dal 2017 in poi).
# Uso: sh tools/build-campo.sh   (serve esbuild: npm i -g esbuild, oppure npx esbuild)
set -e
cd "$(dirname "$0")/.."
npx --yes esbuild@0.24.0 campo/src/app.js --target=chrome61 --log-level=error > /tmp/campo-app.js
python3 - <<'PY'
import re
p='campo/index.html'; s=open(p,encoding='utf-8').read()
js=open('/tmp/campo-app.js',encoding='utf-8').read()
a=s.index('<script id="app">'); b=s.index('</script>',a)
s=s[:a]+'<script id="app">\n'+js+'window.__campoOk=true;\n'+s[b:]
open(p,'w',encoding='utf-8').write(s)
PY
echo "campo/index.html aggiornato"
# La libreria MQTT (campo/mqtt.min.js) si ricostruisce così, SENZA rinominare le variabili:
#   npx esbuild node_modules/mqtt/dist/mqtt.min.js --target=chrome61 --minify-whitespace --minify-syntax > campo/mqtt.min.js
