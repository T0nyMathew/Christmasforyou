/* =========================================================
   Sealed Christmas Invitation Reveal Sequence
   Wax seal break -> flap opens -> card rises -> golden bloom
   -> Enchanted Christmas World crossfade.
   ========================================================= */

(function () {
  "use strict";

  var screen, envelopeBtn, bloom, world, hudBrand, progressPill;
  var isOpening = false;

  function revealWorld() {
    if (world) { world.classList.add("is-revealed"); }
    if (hudBrand) { hudBrand.classList.add("is-visible"); }
    if (progressPill) { progressPill.classList.add("is-visible"); }
    if (screen) {
      screen.classList.add("is-leaving");
      setTimeout(function () {
        screen.classList.add("is-hidden");
        screen.setAttribute("aria-hidden", "true");
      }, 900);
    }
    if (bloom) {
      setTimeout(function () {
        bloom.classList.remove("is-active");
      }, 420);
    }
    if (window.ChristmasApp && window.ChristmasApp.onWorldRevealed) {
      window.ChristmasApp.onWorldRevealed();
    }
  }

  function openInvitation() {
    if (isOpening) { return; }
    isOpening = true;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      revealWorld();
      return;
    }

    if (screen) { screen.classList.add("is-opening"); }
    if (envelopeBtn) {
      envelopeBtn.classList.add("is-opening");
      envelopeBtn.setAttribute("aria-expanded", "true");
    }

    setTimeout(function () {
      if (bloom) { bloom.classList.add("is-active"); }
    }, 920);

    setTimeout(revealWorld, 1320);
  }

  function init() {
    screen = document.getElementById("invitationScreen");
    envelopeBtn = document.getElementById("openInvitationBtn");
    bloom = document.getElementById("goldenBloom");
    world = document.getElementById("christmasWorld");
    hudBrand = document.getElementById("hudBrand");
    progressPill = document.getElementById("progressPill");

    if (!envelopeBtn) { return; }
    envelopeBtn.addEventListener("click", openInvitation);
  }

  window.InvitationController = {
    init: init,
    open: openInvitation
  };
})();
