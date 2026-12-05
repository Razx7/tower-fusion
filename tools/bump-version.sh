#!/usr/bin/env bash
# Met le même numéro ?v=AAAAMMJJhhmm sur toutes les balises <script>/<link> d'index.html.
cd "$(dirname "$0")/.." || exit 1
v=$(date +%Y%m%d%H%M)
sed -i -E "s/\?v=[0-9A-Za-z._-]+/?v=$v/g" index.html
echo "?v=$v ($(grep -c "?v=$v" index.html) balises)"
