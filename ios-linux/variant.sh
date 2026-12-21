# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Fitness Tycoon: Idle Gym har bara en variant.
#   . ios-linux/variant.sh [gym]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-gym}
case "$VARIANT" in
  gym) APPNAMN=FitnessTycoon; BUNDLE=io.eightbitcat.fitnesstycoonidlegym; APPID=6850289725; NAMN="Fitness Tycoon: Idle Gym"; SCHEMA=fitnesstycoon ;;
  *) echo "okänd variant «$VARIANT» (gym)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
