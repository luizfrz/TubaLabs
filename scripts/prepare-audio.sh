#!/usr/bin/env bash
# Gera public/audio/ a partir das notas sustentadas de tuba da VSCO 2 CE (CC0, domínio público).
# As notas sem gravação própria saem da vizinha, transposta em até 3 semitons.
#
# Uso:  bash scripts/prepare-audio.sh      (requer curl e ffmpeg)
set -euo pipefail

BASE="https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/Brass/Tuba/sus"
OUT_DIR="public/audio"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# nota : gravação : semitons
for spec in F1:F0_v1:0 G1:A%230_v2:-3 A1:A%230_v2:-1 Bb1:A%230_v2:0 C2:A%230_v2:2 D2:D%231_v2:-1 \
            Eb2:D%231_v2:0 F2:F1_v2:0 G2:F1_v2:2 A2:A%231_v2:-1 Bb2:A%231_v2:0; do
  IFS=: read -r note sample semitones <<<"$spec"
  src="$TMP/$sample.wav"
  [ -f "$src" ] || curl -sSf -o "$src" "$BASE/Tuba3_sus_${sample}_rr1_Mid.wav"
  rate=$(awk -v s="$semitones" 'BEGIN { printf "%d", 44100 * 2 ^ (s / 12) + 0.5 }')
  filter="silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,aresample=44100,asetrate=${rate},aresample=44100,loudnorm=I=-16:TP=-1.5:LRA=11,atrim=0:4,afade=t=out:st=3.8:d=0.2"
  echo "→ $note"
  ffmpeg -hide_banner -loglevel error -y -i "$src" -af "$filter" -ac 1 -ar 44100 -codec:a libmp3lame -q:a 4 "$OUT_DIR/Tuba.ff.$note.mp3"
  ffmpeg -hide_banner -loglevel error -y -i "$src" -af "$filter" -ac 1 -ar 44100 -codec:a libvorbis -q:a 4 "$OUT_DIR/Tuba.ff.$note.ogg"
done
