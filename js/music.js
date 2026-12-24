/* =========================================================
   OPTIONAL BACKGROUND MUSIC — OFF BY DEFAULT
   Plays a gentle, original Web Audio fairytale music-box
   lullaby ONLY after an explicit tap on the Music toggle.
   Optionally drop a licensed MP3 into assets/audio/ and set
   CUSTOM_AUDIO_URL below.
   ========================================================= */

(function () {
  "use strict";

  var CUSTOM_AUDIO_URL = ""; // e.g. "assets/audio/christmas-theme.mp3"

  var toggleBtn = null;
  var labelEl = null;
  var isPlaying = false;
  var wasPlayingBeforeHide = false;

  // Web Audio state
  var audioCtx = null;
  var masterGain = null;
  var loopTimer = null;
  var stepIndex = 0;

  // Optional HTMLAudioElement fallback
  var htmlAudio = null;

  // Gentle original 32-step celesta lullaby in F major / D minor (frequencies in Hz)
  // Inspired by floating winter lanterns — original motif, zero copyright issues.
  var MELODY = [
    349.23, 440.00, 523.25, 0,      659.25, 587.33, 523.25, 440.00,
    392.00, 466.16, 587.33, 0,      523.25, 440.00, 392.00, 0,
    293.66, 440.00, 523.25, 587.33, 698.46, 659.25, 587.33, 523.25,
    466.16, 440.00, 392.00, 440.00, 349.23, 0,      0,      0
  ];

  var BASS = [
    174.61, 0, 0, 0, 174.61, 0, 0, 0,
    196.00, 0, 0, 0, 130.81, 0, 0, 0,
    146.83, 0, 0, 0, 174.61, 0, 0, 0,
    116.54, 0, 130.81, 0, 174.61, 0, 0, 0
  ];

  var STEP_MS = 560; // Peaceful ~107 eighth-note pulse

  function setUiState(playing, customText) {
    if (!toggleBtn || !labelEl) { return; }
    toggleBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    toggleBtn.setAttribute("aria-label", playing ? "Turn background music off" : "Turn background music on");
    labelEl.textContent = customText || (playing ? "Music: On" : "Music: Off");
  }

  function ensureAudioContext() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { return null; }
    if (!audioCtx) {
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0001;

      // Subtle fairytale delay echo shimmer
      var delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = 0.38;
      var feedback = audioCtx.createGain();
      feedback.gain.value = 0.28;
      var wetFilter = audioCtx.createBiquadFilter();
      wetFilter.type = "lowpass";
      wetFilter.frequency.value = 2200;

      masterGain.connect(audioCtx.destination);
      masterGain.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(audioCtx.destination);
    }
    return audioCtx;
  }

  function playCelestaNote(freq, durationSec, volume) {
    if (!audioCtx || !masterGain || !freq) { return; }
    var now = audioCtx.currentTime;

    var osc = audioCtx.createOscillator();
    var overtone = audioCtx.createOscillator();
    var noteGain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);
    var overGain = audioCtx.createGain();
    overGain.gain.value = 0.14;

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(noteGain);
    overtone.connect(overGain);
    overGain.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
  }

  function scheduleNextStep() {
    if (!isPlaying) { return; }
    var m = MELODY[stepIndex % MELODY.length];
    var b = BASS[stepIndex % BASS.length];
    if (m > 0) { playCelestaNote(m, 1.45, 0.24); }
    if (b > 0) { playCelestaNote(b, 2.2, 0.14); }
    stepIndex += 1;
    loopTimer = setTimeout(scheduleNextStep, STEP_MS);
  }

  function startSynth() {
    var ctx = ensureAudioContext();
    if (!ctx) {
      setUiState(false, "Music N/A");
      return;
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    var now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(0.32, now + 0.65);
    isPlaying = true;
    setUiState(true);
    clearTimeout(loopTimer);
    scheduleNextStep();
  }

  function stopSynth() {
    isPlaying = false;
    clearTimeout(loopTimer);
    if (audioCtx && masterGain) {
      var now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    }
    setUiState(false);
  }

  function startMusic() {
    if (CUSTOM_AUDIO_URL) {
      if (!htmlAudio) {
        htmlAudio = new Audio(CUSTOM_AUDIO_URL);
        htmlAudio.loop = true;
        htmlAudio.volume = 0.45;
      }
      htmlAudio.play().then(function () {
        isPlaying = true;
        setUiState(true);
      }).catch(function () {
        startSynth();
      });
      return;
    }
    startSynth();
  }

  function stopMusic() {
    if (htmlAudio && !htmlAudio.paused) {
      htmlAudio.pause();
    }
    stopSynth();
  }

  function toggle() {
    if (isPlaying) {
      stopMusic();
      if (window.ChristmasApp && window.ChristmasApp.announce) {
        window.ChristmasApp.announce("Background music turned off.");
      }
    } else {
      startMusic();
      if (window.ChristmasApp && window.ChristmasApp.announce) {
        window.ChristmasApp.announce("Background music turned on.");
      }
    }
  }

  function init() {
    toggleBtn = document.getElementById("musicToggle");
    labelEl = document.getElementById("musicLabel");
    if (!toggleBtn) { return; }

    setUiState(false);
    toggleBtn.addEventListener("click", toggle);

    // Gracefully pause when backgrounded on iPhone / tab switch
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        wasPlayingBeforeHide = isPlaying;
        if (isPlaying) { stopMusic(); }
      } else if (wasPlayingBeforeHide) {
        wasPlayingBeforeHide = false;
        startMusic();
      }
    });
  }

  window.MusicController = {
    init: init,
    toggle: toggle,
    stop: stopMusic
  };
})();
