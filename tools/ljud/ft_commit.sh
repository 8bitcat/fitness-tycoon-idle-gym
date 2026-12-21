#!/bin/bash
# Committar de färdiga ljuden (bara spel/audio/) när ft_valj.py är klar. Rör inget annat i arbetsträdet,
# eftersom en annan session skriver spelkoden i spel/js/ samtidigt. Säger till Carl i Tornet-appen.
set -u
REPO=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
cd "$REPO" || exit 1
klart() { echo "klart[$1]: $2"; }   # ingen notis till Carl (uppdrag 2026-12-21): bara logg
if ! [ -f spel/audio/manifest.json ]; then
  echo "$(date '+%F %T') ft_commit: ingen spel/audio/manifest.json, inget committat"
  klart annat "Fitness Tycoon ljudjobb slutade utan färdiga filer; se tools/ljud/ut/valj.log."
  exit 1
fi
KONTROLL=$(grep "^FEL:" tools/ljud/ut/valj.log 2>/dev/null | tail -1)
git add -- spel/audio tools/ljud
if git diff --cached --quiet -- spel/audio tools/ljud; then echo "$(date '+%F %T') ft_commit: inget nytt i spel/audio"; exit 0; fi
git commit -q -m "feat(ljud): egen AI-musik och 13 effekter (ACE-Step + Stable Audio, lokalt)

Gymmusiken är en sömlös slinga från ACE-Step, och effekterna för entrén, städningen,
bygget och kassan är från Stable Audio Open, gjorda på det egna grafikkortet. Bästa tagningen
valdes på mått av tools/ljud/ft_valj.py; manifest.json listar filerna. Kontroll: ${KONTROLL:-?}

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- spel/audio tools/ljud \
  && { echo "$(date '+%F %T') ft_commit: $(git log -1 --oneline)"; klart ljud "Fitness Tycoon: 1 låt och 13 ljud är klara och committade (spel/audio, $(git log -1 --format=%h)). Kontroll: ${KONTROLL:-?}"; } \
  || { echo "$(date '+%F %T') ft_commit: commit misslyckades"; klart annat "Fitness Tycoon ljud är gjorda men commit misslyckades; se tools/ljud/ut/kedja.log."; }
