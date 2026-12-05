#!/usr/bin/env bash
# Carte du code sans tout lire : fonctions, constantes et objets de premier niveau
# avec leur numéro de ligne. Usage : tools/map.sh [fichier.js ...]  (défaut : tous)
# Option -g MOT : où MOT est défini et utilisé (grep -n sur tous les .js).
cd "$(dirname "$0")/.." || exit 1
if [ "$1" = "-g" ]; then grep -n --color=never -w "$2" *.js | cut -c1-160; exit; fi
files=("$@"); [ ${#files[@]} -eq 0 ] && files=(*.js)
for f in "${files[@]}"; do
  echo "== $f ($(wc -l < "$f") lignes)"
  grep -nE '^(async )?function [A-Za-z_$]|^(const|let|var) [A-Za-z_$]+ ?=|^  [A-Za-z_$]+: ?[\[{(]|^  [A-Za-z_$]+\(.*\) ?\{' "$f" \
    | sed -E 's/^([0-9]+):(async )?function ([A-Za-z0-9_$]+).*/\1 \3()/; s/^([0-9]+):(const|let|var) ([A-Za-z0-9_$]+).*/\1 \3/; s/^([0-9]+):  ([A-Za-z0-9_$]+).*/\1   .\2/' \
    | paste -sd' ' | fold -s -w 150
done
