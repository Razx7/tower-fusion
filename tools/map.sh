#!/usr/bin/env bash
# Carte du code sans tout lire : fonctions, constantes et objets de premier niveau
# avec leur numéro de ligne. Usage : tools/map.sh [fichier.js ...]  (défaut : tous)
# Option -g MOT [fichier.js] : où MOT est défini (d'abord) et utilisé ; sortie limitée à 30 lignes.
cd "$(dirname "$0")/.." || exit 1
if [ "$1" = "-g" ]; then
  w="$2"; shift 2; fs=("$@"); [ ${#fs[@]} -eq 0 ] && fs=(*.js)
  def="^(async )?function $w\\b|^(const|let|var) $w\\b|^  $w(: |\\()"
  all=$(grep -nHw --color=never "$w" "${fs[@]}"); n=$(printf '%s' "$all" | grep -c .)
  { printf '%s\n' "$all" | grep -E ":[0-9]+:($def)"; printf '%s\n' "$all" | grep -vE ":[0-9]+:($def)"; } | grep . | head -30 | cut -c1-140
  [ "$n" -gt 30 ] && echo "… $n lignes au total : préciser le mot ou le fichier (tools/map.sh -g $w fichier.js)"
  exit
fi
files=("$@"); [ ${#files[@]} -eq 0 ] && files=(*.js)
for f in "${files[@]}"; do
  echo "== $f ($(wc -l < "$f") lignes)"
  grep -nE '^(async )?function [A-Za-z_$]|^(const|let|var) [A-Za-z_$]+ ?=|^  [A-Za-z_$]+: ?[\[{(]|^  [A-Za-z_$]+\(.*\) ?\{' "$f" \
    | sed -E 's/^([0-9]+):(async )?function ([A-Za-z0-9_$]+).*/\1 \3()/; s/^([0-9]+):(const|let|var) ([A-Za-z0-9_$]+).*/\1 \3/; s/^([0-9]+):  ([A-Za-z0-9_$]+).*/\1   .\2/' \
    | paste -sd' ' | fold -s -w 150
done
