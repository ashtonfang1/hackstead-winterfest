#!/usr/bin/env bash
# Slow the end-card hold (frames 4350-4378, 174.00-175.16 s) by 8x with motion
# interpolation and join it back between the untouched head and tail.
# Adds 7.84 s to the 2:59.00 master -> 3:06.84.
set -euo pipefail
FF=.venv-media/lib/python3.12/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2
$FF -y -hide_banner -loglevel warning -stats -i submission/video/frostline-demo.mp4 \
  -filter_complex "[0:v]trim=start_frame=0:end_frame=4350,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=4350:end_frame=4379,setpts=(PTS-STARTPTS)*8,minterpolate=fps=25:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none[b];[0:v]trim=start_frame=4379,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[v]" \
  -map "[v]" -r 25 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -movflags +faststart shots/finalbuild/visual_187.mp4
