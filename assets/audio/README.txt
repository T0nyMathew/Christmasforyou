Optional Custom Background Music Folder
=======================================

By default, this website plays an original, gentle fairytale music-box melody
generated locally with the Web Audio API (js/music.js) — no MP3 file required,
no external audio downloads, and OFF by default until the visitor taps Music.

If you prefer to use your own properly licensed MP3 track:
1. Place the file here as `christmas-theme.mp3`.
2. In `js/music.js`, set `CUSTOM_AUDIO_URL = "assets/audio/christmas-theme.mp3"`.
   (If the file is missing or cannot play, it automatically falls back to the
    built-in Web Audio music-box lullaby.)
