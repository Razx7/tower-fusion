#!/usr/bin/env bash
# Index compact du projet (généré, jamais à tenir à jour à la main) : fichiers dans l'ordre de
# chargement d'index.html, avec taille (Ko), nombre de lignes et rôle (1re ligne de commentaire en-tête).
# Usage : tools/index.sh        puis tools/map.sh FICHIER pour le détail d'un fichier.
cd "$(dirname "$0")/.." || exit 1
for f in $(grep -oE '(src|href)="[^"?]+\.(js|css)' index.html | sed -E 's/.*="//'); do
  role=$(sed -n '1,14p' "$f" | grep -vE "^\s*(/\*|\*/|\*+|=+|'use strict';?)\s*$" | sed -E "s/^\s*(\/\/|\/\*|\*)+\s*//; s/^'use strict';\s*//; s/=+//g; s/\*+\/?//g; s/\s+/ /g; s/^[ -]+//" | grep -m1 '[A-Za-zÀ-ÿ]')
  printf '%s %sKo %sl %s\n' "$f" "$(( $(wc -c < "$f") / 1024 ))" "$(wc -l < "$f")" "$(printf '%s' "$role" | cut -c1-70)"
done
echo "+ index.html README.md tools/(check bot sheet map index bump-version)"
