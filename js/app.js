/* =========================================================
   App Orchestrator — Floating Lanterns, Gentle Snow Canvas,
   Accessibility Live Region & Progress HUD
   ========================================================= */

(function () {
  "use strict";

  var canvas, ctx, width = 0, height = 0;
  var flakes = [];
  var motes = [];
  var rafId = null;
  var reducedMotion = false;
  var liveEl = null;

  function announce(msg) {
    if (!liveEl) { return; }
    liveEl.textContent = "";
    setTimeout(function () { liveEl.textContent = msg; }, 30);
  }

  function updateProgress(giftsOpened) {
    var dots = document.querySelectorAll(".progress-dot[data-progress-gift]");
    dots.forEach(function (dot, i) {
      dot.classList.toggle("is-done", i < giftsOpened);
    });
    var text = document.getElementById("progressGiftText");
    if (text) { text.textContent = giftsOpened + "/3 Gifts"; }
  }

  function updateLetterStatus(isRead) {
    var dot = document.getElementById("progressLetterDot");
    var txt = document.getElementById("progressLetterText");
    if (dot) { dot.classList.toggle("is-done", Boolean(isRead)); }
    if (txt) { txt.textContent = isRead ? "Letter Read" : "Letter"; }
  }

  function populateSkyLanterns() {
    var layer = document.getElementById("lanternLayer");
    if (!layer) { return; }
    layer.textContent = "";

    var configs = [
      { left: 8,  size: 26, dur: 28, delay: -6,  drift: 22,  op: 0.88, sway: 5.4 },
      { left: 20, size: 18, dur: 34, delay: -18, drift: -16, op: 0.68, sway: 6.2 },
      { left: 32, size: 30, dur: 25, delay: -12, drift: 18,  op: 0.92, sway: 4.8 },
      { left: 48, size: 16, dur: 38, delay: -24, drift: -20, op: 0.56, sway: 6.8 },
      { left: 66, size: 28, dur: 27, delay: -3,  drift: 16,  op: 0.90, sway: 5.1 },
      { left: 79, size: 20, dur: 32, delay: -15, drift: -14, op: 0.72, sway: 5.9 },
      { left: 91, size: 24, dur: 29, delay: -9,  drift: -22, op: 0.84, sway: 5.6 }
    ];

    configs.forEach(function (cfg) {
      var img = document.createElement("img");
      img.src = "assets/illustrations/lantern.svg";
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      img.className = "sky-lantern";
      img.style.left = cfg.left + "%";
      img.style.setProperty("--l-size", cfg.size + "px");
      img.style.setProperty("--l-dur", cfg.dur + "s");
      img.style.setProperty("--l-delay", cfg.delay + "s");
      img.style.setProperty("--l-drift", cfg.drift + "px");
      img.style.setProperty("--l-op", String(cfg.op));
      img.style.setProperty("--l-sway", cfg.sway + "s");
      if (reducedMotion) {
        img.style.bottom = (28 + (cfg.left * 0.55) % 52) + "%";
        img.style.animation = "none";
      }
      layer.appendChild(img);
    });
  }

  function resizeCanvas() {
    if (!canvas) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedParticles() {
    flakes = [];
    motes = [];
    var isMobile = width < 640;
    var flakeCount = isMobile ? 48 : 82;
    var moteCount = isMobile ? 16 : 26;

    for (var i = 0; i < flakeCount; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.4,
        speedY: 0.35 + Math.random() * 0.85,
        drift: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2,
        op: 0.25 + Math.random() * 0.65
      });
    }

    for (var j = 0; j < moteCount; j++) {
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 1.9,
        speedY: -(0.12 + Math.random() * 0.28),
        phase: Math.random() * Math.PI * 2,
        op: 0.2 + Math.random() * 0.55
      });
    }
  }

  function drawFrame() {
    if (!ctx) { return; }
    ctx.clearRect(0, 0, width, height);

    // Snowflakes
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (!reducedMotion) {
        f.y += f.speedY;
        f.phase += 0.015;
        f.x += f.drift + Math.sin(f.phase) * 0.28;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x < -8) { f.x = width + 8; }
        else if (f.x > width + 8) { f.x = -8; }
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(247, 244, 255, " + f.op.toFixed(2) + ")";
      ctx.fill();
    }

    // Subtle rising golden dust motes
    for (var j = 0; j < motes.length; j++) {
      var m = motes[j];
      if (!reducedMotion) {
        m.y += m.speedY;
        m.phase += 0.02;
        m.x += Math.sin(m.phase) * 0.2;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
      }
      var twinkle = reducedMotion ? m.op : m.op * (0.65 + 0.35 * Math.sin(m.phase * 1.6));
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 220, 160, " + twinkle.toFixed(2) + ")";
      ctx.fill();
    }
  }

  function animate() {
    drawFrame();
    if (!reducedMotion && !document.hidden) {
      rafId = window.requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  }

  function startCanvas() {
    canvas = document.getElementById("magicCanvas");
    if (!canvas || !canvas.getContext) { return; }
    ctx = canvas.getContext("2d");
    resizeCanvas();
    seedParticles();
    if (reducedMotion) {
      drawFrame();
    } else {
      animate();
    }

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resizeCanvas();
        seedParticles();
        if (reducedMotion) { drawFrame(); }
      }, 150);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!reducedMotion && rafId === null) {
        animate();
      }
    });
  }

  function onWorldRevealed() {
    announce("Welcome to the enchanted Christmas world. Three gifts and a mailbox await around the tree.");
  }

  function init() {
    reducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    liveEl = document.getElementById("srAnnouncer");

    populateSkyLanterns();
    startCanvas();

    if (window.MusicController) { window.MusicController.init(); }
    if (window.LetterExperience) { window.LetterExperience.init(); }
    if (window.GiftBoxesController) { window.GiftBoxesController.init(); }
    if (window.MailboxController) { window.MailboxController.init(); }
    if (window.InvitationController) { window.InvitationController.init(); }

    if (window.MailboxController && window.MailboxController.isRead) {
      updateLetterStatus(window.MailboxController.isRead());
    }
  }

  window.ChristmasApp = {
    announce: announce,
    updateProgress: updateProgress,
    updateLetterStatus: updateLetterStatus,
    onWorldRevealed: onWorldRevealed
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
