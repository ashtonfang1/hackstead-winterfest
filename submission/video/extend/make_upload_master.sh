#!/usr/bin/env bash
# Build the high-quality YouTube upload master from the 3:06 visual bed and WAV mix.
# 2560x1440 (1440p) so YouTube gives the video its VP9/AV1 1440p tier, which looks
# much sharper in fullscreen and theatre than an 810p source.
# Lanczos upscale + light luma sharpening; CRF 20 preset slower; AAC 384k.
set -euo pipefail
FF=.venv-media/lib/python3.12/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2
$FF -y -hide_banner -stats -i shots/finalbuild/visual_187.mp4 -i shots/finalbuild/master_audio_187.wav \
  -vf "scale=2560:1440:flags=lanczos+accurate_rnd,unsharp=5:5:0.35:5:5:0.0" \
  -c:v libx264 -preset slower -crf 20 -profile:v high -level 5.1 -pix_fmt yuv420p \
  -g 50 -keyint_min 25 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 384k -ar 48000 -ac 2 \
  -map 0:v:0 -map 1:a:0 -shortest -movflags +faststart \
  /tmp/uq/frostline-1440p.mp4
