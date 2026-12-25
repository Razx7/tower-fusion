#!/usr/bin/env bash
# Met à jour ?v= dans index.html : l'empreinte du contenu de chaque fichier.
# Seuls les fichiers modifiés changent de numéro : les joueurs ne retéléchargent qu'eux.
cd "$(dirname "$0")/.." || exit 1
n=0
for f in *.js *.css; do
  grep -q "\"$f?v=" index.html || continue
  v=$(git hash-object "$f" | cut -c1-8)
  grep -q "\"$f?v=$v\"" index.html || { sed -i -E "s/\"$f\?v=[0-9A-Za-z._-]+\"/\"$f?v=$v\"/" index.html; n=$((n + 1)); }
done
echo "$n fichier(s) mis à jour sur $(grep -c '?v=' index.html)"
