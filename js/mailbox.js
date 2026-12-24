/* =========================================================
   Decorated Christmas Mailbox & Emerging Letter Interaction
   ========================================================= */

(function () {
  "use strict";

  var MAIL_KEY = "rapunzel_christmas_letter_read_v1";

  var sceneMailboxBtn, mailboxBadge, modal, closeBtn, emergingBtn, hintEl;
  var isOpen = false;
  var letterRead = false;
  var timers = [];

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function loadRead() {
    try {
      letterRead = window.sessionStorage.getItem(MAIL_KEY) === "1";
    } catch (e) {
      letterRead = false;
    }
    syncBadge();
  }

  function markRead() {
    letterRead = true;
    try { window.sessionStorage.setItem(MAIL_KEY, "1"); } catch (e) {}
    syncBadge();
    if (window.ChristmasApp && window.ChristmasApp.updateLetterStatus) {
      window.ChristmasApp.updateLetterStatus(true);
    }
  }

  function syncBadge() {
    if (!sceneMailboxBtn || !mailboxBadge) { return; }
    if (letterRead) {
      sceneMailboxBtn.classList.add("is-opened");
      mailboxBadge.textContent = "Letter ✓";
    } else {
      mailboxBadge.textContent = "Read Letter";
    }
  }

  function openMailbox() {
    if (!modal || isOpen) { return; }
    isOpen = true;
    clearTimers();

    modal.classList.remove("is-opening", "is-letter-out");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (hintEl) { hintEl.textContent = "Opening the mailbox…"; }

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      modal.classList.add("is-opening", "is-letter-out");
      if (hintEl) { hintEl.textContent = "A Christmas letter has arrived. Tap it to read."; }
      if (emergingBtn) { emergingBtn.focus({ preventScroll: true }); }
      return;
    }

    timers.push(setTimeout(function () {
      modal.classList.add("is-opening");
    }, 140));

    timers.push(setTimeout(function () {
      modal.classList.add("is-letter-out");
      if (hintEl) { hintEl.textContent = "Tap the envelope to unroll your letter."; }
      if (emergingBtn) { emergingBtn.focus({ preventScroll: true }); }
    }, 780));
  }

  function closeMailbox() {
    if (!modal || !isOpen) { return; }
    isOpen = false;
    clearTimers();
    modal.classList.remove("is-open", "is-opening", "is-letter-out");
    modal.setAttribute("aria-hidden", "true");
    if (sceneMailboxBtn) {
      setTimeout(function () { sceneMailboxBtn.focus({ preventScroll: true }); }, 60);
    }
  }

  function openEmergingLetter() {
    markRead();
    closeMailbox();
    if (window.LetterExperience && window.LetterExperience.open) {
      window.LetterExperience.open(sceneMailboxBtn);
    }
  }

  function init() {
    sceneMailboxBtn = document.getElementById("mailboxBtn");
    mailboxBadge = document.getElementById("mailboxBadge");
    modal = document.getElementById("mailboxModal");
    closeBtn = document.getElementById("mailboxModalClose");
    emergingBtn = document.getElementById("emergingLetterBtn");
    hintEl = document.getElementById("mailboxHint");

    loadRead();

    if (sceneMailboxBtn) { sceneMailboxBtn.addEventListener("click", openMailbox); }
    if (closeBtn) { closeBtn.addEventListener("click", closeMailbox); }
    if (emergingBtn) { emergingBtn.addEventListener("click", openEmergingLetter); }
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) { closeMailbox(); }
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) { closeMailbox(); }
    });
  }

  window.MailboxController = {
    init: init,
    open: openMailbox,
    close: closeMailbox,
    isRead: function () { return letterRead; }
  };
})();
