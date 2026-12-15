# How the demo was extended from 2:59 to 3:06, and the YouTube upload master

Hackstead asks for a 3-5 minute demo. The previous master (`e125407`) was 2:59.00.
The scripts take the previous master and the score as input and write their
output under `shots/finalbuild/` (a working folder that is not in git).

1. `extend_video.sh` slows the end-card hold (frames 4350-4378, 174.00-175.16 s)
   by 8x with ffmpeg motion interpolation and joins it between the untouched
   head and tail. Output: `shots/finalbuild/visual_187.mp4` (3:06.52, 1440 x 810).
2. `extend_ending.py` keeps the final audio mix up to 172.4 s and inserts an 8 s
   loop of the score (passage 162.6-172.6 s, same gain as the mix, 2 s
   equal-power crossfades) before the original fade-out. It needs the decoded
   audio of the previous master as `/tmp/final_a.wav` and the score at 48 kHz as
   `/tmp/music48.wav`. Output: `shots/finalbuild/master_audio_187.wav` (187.0 s).
3. Mux: copy the video, encode the audio to AAC 192k, `-shortest`, faststart.
   Result: 3:06.52, 1440 x 810, 25 fps, -14.4 LUFS, -1.5 dBFS.
4. `make_upload_master.sh` builds the YouTube upload master from those two files:
   Lanczos upscale to 2560 x 1440 (1440p) with a light luma sharpen
   (`unsharp=5:5:0.35`), x264 preset slower CRF 19 (about 3.4 Mbps video),
   AAC stereo 48 kHz, 2 s keyframes, faststart. The script then runs an
   `h264_metadata` copy remux (no re-encode) that writes BT.709 colour tags into
   the stream and the container.
   Output: `submission/video/frostline-demo.mp4` - 3:06.52, 2560 x 1440, 84.7 MB,
   -14.4 LUFS, -1.5 dBFS. Upload this file to YouTube as Public and pick 1440p
   in the player's quality menu.
