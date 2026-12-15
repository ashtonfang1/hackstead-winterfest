#!/usr/bin/env bash
# Build the YouTube upload master: submission/video/frostline-demo.mp4
# Run from the repo root, after extend_video.sh and extend_ending.py have made
# shots/finalbuild/visual_187.mp4 and shots/finalbuild/master_audio_187.wav.
#
# 2560x1440 (1440p), 25 fps, H.264 High, CRF 19, preset slower, AAC stereo 48 kHz.
# Lanczos upscale of the 1440x810 bed plus a light luma sharpen (unsharp 5:5:0.35).
# The copy remux (no re-encode) writes BT.709 colour tags into the stream and container.
set -euo pipefail
FF=.venv-media/lib/python3.12/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2
OUT=submission/video/frostline-demo.mp4
TMP=${TMPDIR:-/tmp}/frostline-upload-master
mkdir -p "$TMP"

$FF -y -hide_banner -stats -i shots/finalbuild/visual_187.mp4 -i shots/finalbuild/master_audio_187.wav \
  -vf "scale=2560:1440:flags=lanczos+accurate_rnd,unsharp=5:5:0.35:5:5:0.0" \
  -c:v libx264 -preset slower -crf 19 -profile:v high -level 5.1 -pix_fmt yuv420p \
  -g 50 -keyint_min 25 \
  -c:a aac -b:a 384k -ar 48000 -ac 2 \
  -map 0:v:0 -map 1:a:0 -shortest -movflags +faststart \
  "$TMP/frostline-1440p.mp4"

$FF -y -hide_banner -loglevel error -i "$TMP/frostline-1440p.mp4" -map 0 -c copy \
  -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -movflags +faststart "$OUT"
echo "wrote $OUT"
