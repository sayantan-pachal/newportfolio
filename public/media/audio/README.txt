Optional self-hosted audio folder for SayantanOS Music Player.

Add only personally owned or royalty-free audio files (.opus, .mp3, .m4a, .ogg).
YouTube tracks are streamed directly through the official YouTube IFrame Player API
and are NOT stored in this folder.

To register a self-hosted track permanently, add an entry to DEFAULT_MUSIC_TRACKS
inside lib/mediaData.ts with sourceType: "local" and localUrl: "/media/audio/<file>".
