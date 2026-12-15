# How the demo was extended from 2:59 to 3:06

Hackstead asks for a 3-5 minute demo. The previous master (`e125407`) was 2:59.00.
Both scripts take the previous master and the score as input:

1. `extend_video.sh` slows the end-card hold (frames 4350-4378, 174.00-175.16 s)
   by 8x with ffmpeg motion interpolation and joins it between the untouched
   head and tail. Output: `shots/finalbuild/visual_187.mp4` (3:06.52).
2. `extend_ending.py` keeps the final audio mix up to 172.4 s and inserts an 8 s
   loop of the score (passage 162.6-172.6 s, same gain as the mix, 2 s
   equal-power crossfades) before the original fade-out. It needs the decoded
   audio of the previous master as `/tmp/final_a.wav` and the score at 48 kHz as
   `/tmp/music48.wav`. Output: `shots/finalbuild/master_audio_187.wav` (187.0 s).
3. Mux: copy the video, encode the audio to AAC 192k, `-shortest`, faststart.

Result: 3:06.52, 1440 x 810, 25 fps, -14.4 LUFS, -1.5 dBFS.
