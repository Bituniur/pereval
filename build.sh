set -eu
cat engine.js world.js check.js | node
{ cat page; echo '/*'; cat node_modules/three/LICENSE; echo '*/'; cat node_modules/three/build/three.min.js engine.js world.js view.js main.js; echo '</script></html>'; } > Pereval.html
