/* =========================================================
   Interactive 3D Gift Boxes (Pointer Events drag-to-untie
   + tap fallback + 4-side unfolding + golden burst + poster)
   ========================================================= */

(function () {
  "use strict";

  var STORAGE_KEY = "rapunzel_christmas_opened_gifts_v1";
  var DRAG_THRESHOLD_PX = 62;

  var modal, modalLabel, closeBtn, bowHandle, untieFallbackBtn;
  var dragMeterFill, posterImg, posterFallback, posterMissingPath;
  var posterTitle, posterDesc, savePosterBtn, openFullLink, saveNote;
  var particlesEl;

  var activeGift = null;
  var returnFocusEl = null;
  var isUnwrapping = false;
  var isModalOpen = false;
  var phaseTimers = [];

  // Pointer drag state
  var dragActive = false;
  var dragPointerId = null;
  var startX = 0;
  var startY = 0;
  var maxDist = 0;

  var openedSet = {};

  function loadOpened() {
    try {
      var raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) { openedSet = JSON.parse(raw) || {}; }
    } catch (e) {
      openedSet = {};
    }
  }

  function saveOpened(giftId) {
    openedSet[giftId] = true;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(openedSet));
    } catch (e) {
      // Ignore private browsing storage restrictions
    }
    syncSceneGiftStates();
  }

  function syncSceneGiftStates() {
    var buttons = document.querySelectorAll(".gift-spot[data-gift-id]");
    var count = 0;
    buttons.forEach(function (btn) {
      var id = btn.getAttribute("data-gift-id");
      var tag = btn.querySelector(".gift-tag");
      var meta = window.POSTER_CONFIG && window.POSTER_CONFIG[id];
      if (openedSet[id]) {
        btn.classList.add("is-opened");
        if (tag && meta) { tag.textContent = meta.label + " ✓"; }
        count += 1;
      }
    });
    if (window.ChristmasApp && window.ChristmasApp.updateProgress) {
      window.ChristmasApp.updateProgress(count);
    }
  }

  function clearPhaseTimers() {
    phaseTimers.forEach(clearTimeout);
    phaseTimers = [];
  }

  function resetBowPosition() {
    if (!bowHandle) { return; }
    bowHandle.style.transform = "translate3d(0, 0, 0) scale(1)";
    bowHandle.classList.remove("is-dragging");
    if (dragMeterFill) { dragMeterFill.style.width = "0%"; }
  }

  function spawnGoldenParticles() {
    if (!particlesEl) { return; }
    particlesEl.textContent = "";
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { return; }

    var count = 26;
    for (var i = 0; i < count; i++) {
      var dot = document.createElement("span");
      dot.className = "gold-spark";
      var spreadX = (Math.random() - 0.5) * 260;
      var riseY = -(110 + Math.random() * 190);
      var size = 4 + Math.random() * 6;
      dot.style.width = size + "px";
      dot.style.height = size + "px";
      dot.style.setProperty("--sx", spreadX.toFixed(0) + "px");
      dot.style.setProperty("--sy", riseY.toFixed(0) + "px");
      dot.style.setProperty("--s-dur", (0.95 + Math.random() * 0.9).toFixed(2) + "s");
      dot.style.animationDelay = (Math.random() * 0.25).toFixed(2) + "s";
      particlesEl.appendChild(dot);
    }
  }

  function triggerUnwrapSequence() {
    if (!activeGift || isUnwrapping) { return; }
    isUnwrapping = true;
    dragActive = false;
    resetBowPosition();

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      modal.classList.add("phase-untying", "phase-unfold", "phase-poster");
      saveOpened(activeGift.id);
      if (savePosterBtn) { savePosterBtn.focus({ preventScroll: true }); }
      return;
    }

    // 1. Bow unties & cross-ribbons peel back
    modal.classList.add("phase-untying");
    if (dragMeterFill) { dragMeterFill.style.width = "100%"; }

    // 2. Lid lifts off, all 4 walls unfold outward, golden light & particles burst
    phaseTimers.push(setTimeout(function () {
      modal.classList.add("phase-unfold");
      spawnGoldenParticles();
    }, 340));

    // 3. Portrait poster rises gracefully from inside the box
    phaseTimers.push(setTimeout(function () {
      modal.classList.add("phase-poster");
      saveOpened(activeGift.id);
      if (savePosterBtn && !posterImg.classList.contains("is-hidden")) {
        savePosterBtn.focus({ preventScroll: true });
      }
      if (window.ChristmasApp && window.ChristmasApp.announce) {
        window.ChristmasApp.announce("Gift unwrapped! Revealing poster: " + activeGift.title + ".");
      }
    }, 980));
  }

  function loadPosterMedia(meta) {
    if (!posterImg || !posterFallback) { return; }
    posterFallback.classList.add("is-hidden");
    posterImg.classList.remove("is-hidden");
    saveNote.textContent = "Saves as PNG when supported. On iPhone Safari, choose “Save Image” from the share sheet or long-press the poster.";

    posterImg.alt = meta.title + " — " + meta.caption;
    posterImg.onload = function () {
      posterFallback.classList.add("is-hidden");
      posterImg.classList.remove("is-hidden");
      if (savePosterBtn) { savePosterBtn.disabled = false; }
    };
    posterImg.onerror = function () {
      posterImg.classList.add("is-hidden");
      posterFallback.classList.remove("is-hidden");
      if (posterMissingPath) { posterMissingPath.textContent = meta.file; }
      if (savePosterBtn) { savePosterBtn.disabled = true; }
      saveNote.textContent = "Add " + meta.file + " to enable saving this poster.";
    };
    posterImg.src = meta.file;

    if (openFullLink) { openFullLink.href = meta.file; }
    if (posterTitle) { posterTitle.textContent = meta.title; }
    if (posterDesc) { posterDesc.textContent = meta.caption; }
  }

  function openGift(giftId, triggerEl) {
    var meta = window.POSTER_CONFIG && window.POSTER_CONFIG[giftId];
    if (!meta || !modal) { return; }

    clearPhaseTimers();
    activeGift = meta;
    returnFocusEl = triggerEl || document.activeElement;
    isUnwrapping = false;
    isModalOpen = true;
    resetBowPosition();
    if (particlesEl) { particlesEl.textContent = ""; }

    modal.setAttribute("data-theme", meta.theme);
    modal.classList.remove("phase-untying", "phase-unfold", "phase-poster");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (modalLabel) { modalLabel.textContent = meta.boxName; }

    loadPosterMedia(meta);

    if (bowHandle) {
      setTimeout(function () { bowHandle.focus({ preventScroll: true }); }, 140);
    }
    if (window.ChristmasApp && window.ChristmasApp.announce) {
      window.ChristmasApp.announce(meta.boxName + " opened. Pull or tap the ribbon bow to unwrap.");
    }
  }

  function closeModal() {
    if (!modal || !isModalOpen) { return; }
    isModalOpen = false;
    clearPhaseTimers();
    resetBowPosition();
    modal.classList.remove("is-open", "phase-untying", "phase-unfold", "phase-poster");
    modal.setAttribute("aria-hidden", "true");
    if (particlesEl) { particlesEl.textContent = ""; }
    activeGift = null;
    isUnwrapping = false;

    if (returnFocusEl && typeof returnFocusEl.focus === "function") {
      setTimeout(function () { returnFocusEl.focus({ preventScroll: true }); }, 80);
    }
  }

  function handleBowPointerDown(e) {
    if (isUnwrapping || !bowHandle) { return; }
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") { return; }
    dragActive = true;
    dragPointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    maxDist = 0;
    bowHandle.classList.add("is-dragging");
    if (bowHandle.setPointerCapture) {
      try { bowHandle.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }

  function handleBowPointerMove(e) {
    if (!dragActive || e.pointerId !== dragPointerId || isUnwrapping) { return; }
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    var dist = Math.hypot(dx, dy);
    if (dist > maxDist) { maxDist = dist; }

    // Clamp visual drag with elastic pull feel
    var limitedX = Math.max(-78, Math.min(78, dx * 0.85));
    var limitedY = Math.max(-88, Math.min(54, dy * 0.85));
    var progress = Math.min(1, dist / DRAG_THRESHOLD_PX);
    var scale = 1 + progress * 0.12;
    var tilt = (dx / 120) * 14;

    bowHandle.style.transform =
      "translate3d(" + limitedX.toFixed(1) + "px, " + limitedY.toFixed(1) + "px, 0) scale(" + scale.toFixed(3) + ") rotate(" + tilt.toFixed(1) + "deg)";

    if (dragMeterFill) {
      dragMeterFill.style.width = Math.round(progress * 100) + "%";
    }

    if (dist >= DRAG_THRESHOLD_PX) {
      if (bowHandle.releasePointerCapture) {
        try { bowHandle.releasePointerCapture(dragPointerId); } catch (err) {}
      }
      triggerUnwrapSequence();
    }
  }

  function handleBowPointerUp(e) {
    if (!dragActive || e.pointerId !== dragPointerId) { return; }
    dragActive = false;
    bowHandle.classList.remove("is-dragging");
    if (bowHandle.releasePointerCapture) {
      try { bowHandle.releasePointerCapture(dragPointerId); } catch (err) {}
    }
    // Forgiving quick-tap fallback OR near-threshold pull
    if (maxDist < 12 || maxDist >= DRAG_THRESHOLD_PX * 0.72) {
      triggerUnwrapSequence();
    } else {
      resetBowPosition();
    }
  }

  function handleSavePoster() {
    if (!activeGift || !posterImg || savePosterBtn.disabled) { return; }
    savePosterBtn.disabled = true;
    saveNote.textContent = "Preparing high-resolution PNG…";
    window.savePosterAsPng(posterImg, activeGift).then(function (result) {
      savePosterBtn.disabled = false;
      saveNote.textContent = result.message;
      if (window.ChristmasApp && window.ChristmasApp.announce) {
        window.ChristmasApp.announce(result.message);
      }
    });
  }

  function init() {
    loadOpened();

    modal = document.getElementById("giftModal");
    modalLabel = document.getElementById("giftModalLabel");
    closeBtn = document.getElementById("giftModalClose");
    bowHandle = document.getElementById("bowHandle");
    untieFallbackBtn = document.getElementById("untieFallbackBtn");
    dragMeterFill = document.getElementById("dragMeterFill");
    posterImg = document.getElementById("posterImg");
    posterFallback = document.getElementById("posterFallback");
    posterMissingPath = document.getElementById("posterMissingPath");
    posterTitle = document.getElementById("posterTitle");
    posterDesc = document.getElementById("posterDesc");
    savePosterBtn = document.getElementById("savePosterBtn");
    openFullLink = document.getElementById("openFullPosterLink");
    saveNote = document.getElementById("savePosterNote");
    particlesEl = document.getElementById("giftParticles");

    document.querySelectorAll(".gift-spot[data-gift-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openGift(btn.getAttribute("data-gift-id"), btn);
      });
    });

    if (bowHandle) {
      bowHandle.addEventListener("pointerdown", handleBowPointerDown);
      bowHandle.addEventListener("pointermove", handleBowPointerMove);
      bowHandle.addEventListener("pointerup", handleBowPointerUp);
      bowHandle.addEventListener("pointercancel", handleBowPointerUp);
      bowHandle.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerUnwrapSequence();
        }
      });
    }

    if (untieFallbackBtn) {
      untieFallbackBtn.addEventListener("click", triggerUnwrapSequence);
    }

    if (savePosterBtn) {
      savePosterBtn.addEventListener("click", handleSavePoster);
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) { closeModal(); }
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isModalOpen) { closeModal(); }
    });

    syncSceneGiftStates();
  }

  window.GiftBoxesController = {
    init: init,
    openGift: openGift,
    close: closeModal,
    getOpenedCount: function () { return Object.keys(openedSet).length; },
    isOpen: function () { return isModalOpen; }
  };
})();
