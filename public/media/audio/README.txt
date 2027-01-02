Self-hosted royalty-free audio folder for SayantanOS Music Player.

Only store personally owned, CC0, Public Domain, CC-BY, or royalty-free audio files here.
See ../CREDITS.md for the licenses and attributions of the included sample tracks.
YouTube tracks stream directly through the official YouTube IFrame Player API and are NOT stored here.

To swap or compress a new track with ffmpeg (install via: winget install Gyan.FFmpeg):
  ffmpeg -y -i "<raw>" -vn -map_metadata -1 -c:a libmp3lame -b:a 80k -ac 2 -ar 44100 "public/media/audio/<slug>.mp3"

Then update DEFAULT_MUSIC_TRACKS inside lib/mediaData.ts with sourceType: "local" and localUrl: "/media/audio/<slug>.mp3".
