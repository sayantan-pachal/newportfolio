Self-hosted royalty-free video folder for SayantanOS Videos Player.

Only store personally owned, project demos, CC0, CC-BY, or royalty-free clips here.
See ../CREDITS.md for the licenses and attributions of the included sample clips.

To compress a silent ambient clip with ffmpeg (install via: winget install Gyan.FFmpeg):
  ffmpeg -y -i "<raw>" -vf "scale='min(1280,iw)':-2,fps=30" -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -an -movflags +faststart "public/media/videos/<slug>.mp4"

To keep audio (music videos / demos with narration):
  ffmpeg -y -i "<raw>" -vf "scale='min(1280,iw)':-2,fps=30" -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -c:a aac -b:a 80k -ar 44100 -ac 2 -movflags +faststart "public/media/videos/<slug>.mp4"

To extract a lightweight poster frame:
  ffmpeg -y -ss 2 -i "public/media/videos/<slug>.mp4" -frames:v 1 -vf "scale='min(640,iw)':-2" -q:v 6 "public/media/posters/<slug>.jpg"

Then update DEFAULT_VIDEOS inside lib/mediaData.ts.
