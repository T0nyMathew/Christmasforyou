/* =========================================================
   EDITABLE CHRISTMAS LETTER CONTENT & SCROLL CONTROLLER
   All wording is preserved exactly inside LETTER_CONFIG below.
   Edit text freely in this single file — zero HTML edits needed.
   ========================================================= */

window.LETTER_CONFIG = {
  eyebrow: "December 25 · Special Delivery",
  title: "A Christmas Letter",
  paragraphs: [
    "Dear you,",
    "Merry Christmas! ✨",
    "I hope this little corner of the internet brings you a bit of the magic that Christmas is supposed to hold. I wanted to make something a little different this year — something with floating lanterns, a little fairytale magic, a few surprises, and perhaps just enough Christmas sparkle to make even Rapunzel jealous.",
    "But beneath all the decorations and little adventures, there's something I genuinely wanted to tell you.",
    "I'm really grateful for your presence in my life. Sometimes, we don't quite realise how much someone adds to our days until we pause and think about it. And I just wanted you to know that having you around is something I appreciate. Whether it's a conversation, a laugh, a random little moment or simply knowing you're there, these things can make ordinary days feel a little less ordinary.",
    "I hope this Christmas brings you the kind of warmth that makes even the coldest winter nights feel cosy. May your days be filled with laughter, lovely surprises, good food, peaceful moments and enough happiness to make Santa consider outsourcing his delivery duties to you.",
    "And since we're borrowing a little magic from Rapunzel, I hope life keeps sending a thousand little lanterns your way — each one carrying a reason to smile, a new adventure to look forward to, or a reminder that wonderful things can happen when you least expect them. Remember, there's a whole world beyond the tower, and I hope you get to explore plenty of it.",
    "Now, I couldn't possibly let a literary occasion pass without a little mention of Pride and Prejudice. In the spirit of Elizabeth Bennet, may you always keep your wit, your opinions and your wonderfully independent mind. And may life bring you fewer misunderstandings than the Bennets and Darcys managed to create. Though, if a certain Mr Darcy ever appears, I suppose we should at least give him credit for knowing how to write a rather memorable letter.",
    "Perhaps that's the thing about stories: first impressions aren't always the whole story, some chapters surprise us, and the best parts sometimes happen when we least expect them. Not every good story needs a perfect plot, after all. Sometimes it just needs a few interesting characters and a little patience from the reader.",
    "So here's my Christmas wish for you:",
    "May you find reasons to laugh even on difficult days, courage for the adventures ahead, people who make you feel appreciated, and little moments of magic tucked into the most ordinary corners of life.",
    "May your heart be light, your hot chocolate be plentiful, your presents be excellent, and your Christmas be absolutely lit — preferably with a thousand lanterns.",
    "Thank you for being part of my story. I'm glad our paths crossed, and I hope the coming year has some beautiful chapters waiting for you.",
    "Merry Christmas!"
  ],
  signOff: "With warmth,",
  signature: "Tony",
  ornamentNote: "Lanterns · Stories · Winter"
};

(function () {
  "use strict";

  var overlay, scroller, closeBtnTop, closeBtnEnd, paragraphsEl;
  var eyebrowEl, titleEl, signOffEl, signatureEl, ornamentNoteEl;
  var returnFocusEl = null;
  var isOpen = false;
  var timerUnroll = null;
  var timerText = null;

  function populateLetter() {
    var cfg = window.LETTER_CONFIG;
    if (!cfg || !paragraphsEl) { return; }

    eyebrowEl.textContent = cfg.eyebrow;
    titleEl.textContent = cfg.title;
    signOffEl.textContent = cfg.signOff;
    signatureEl.textContent = cfg.signature;
    ornamentNoteEl.textContent = cfg.ornamentNote;

    paragraphsEl.textContent = "";
    cfg.paragraphs.forEach(function (text, idx) {
      var p = document.createElement("p");
      p.textContent = text;
      p.style.transitionDelay = Math.min(idx * 48, 520) + "ms";
      if (idx === 0) { p.className = "is-salutation"; }
      else if (idx === 1) { p.className = "is-greeting"; }
      paragraphsEl.appendChild(p);
    });
  }

  function openLetter(triggerEl) {
    if (!overlay || isOpen) { return; }
    isOpen = true;
    returnFocusEl = triggerEl || document.activeElement;

    clearTimeout(timerUnroll);
    clearTimeout(timerText);

    overlay.classList.remove("is-unrolled", "is-text-visible");
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    if (scroller) { scroller.scrollTop = 0; }

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      overlay.classList.add("is-unrolled", "is-text-visible");
    } else {
      timerUnroll = setTimeout(function () {
        overlay.classList.add("is-unrolled");
      }, 40);
      timerText = setTimeout(function () {
        overlay.classList.add("is-text-visible");
      }, 420);
    }

    if (closeBtnTop) {
      setTimeout(function () { closeBtnTop.focus({ preventScroll: true }); }, 120);
    }
    if (window.ChristmasApp && window.ChristmasApp.announce) {
      window.ChristmasApp.announce("Christmas letter opened. Scroll down to read.");
    }
  }

  function closeLetter() {
    if (!overlay || !isOpen) { return; }
    isOpen = false;
    clearTimeout(timerUnroll);
    clearTimeout(timerText);

    overlay.classList.remove("is-text-visible", "is-unrolled", "is-open");
    overlay.setAttribute("aria-hidden", "true");

    if (returnFocusEl && typeof returnFocusEl.focus === "function") {
      setTimeout(function () { returnFocusEl.focus({ preventScroll: true }); }, 100);
    }
  }

  function init() {
    overlay = document.getElementById("letterOverlay");
    scroller = document.getElementById("letterScroller");
    closeBtnTop = document.getElementById("letterCloseTop");
    closeBtnEnd = document.getElementById("letterCloseEnd");
    paragraphsEl = document.getElementById("letterParagraphs");
    eyebrowEl = document.getElementById("letterEyebrow");
    titleEl = document.getElementById("letterMainTitle");
    signOffEl = document.getElementById("letterSignOff");
    signatureEl = document.getElementById("letterSignature");
    ornamentNoteEl = document.getElementById("letterOrnamentNote");

    populateLetter();

    if (closeBtnTop) { closeBtnTop.addEventListener("click", closeLetter); }
    if (closeBtnEnd) { closeBtnEnd.addEventListener("click", closeLetter); }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) {
        closeLetter();
      }
    });
  }

  window.LetterExperience = {
    init: init,
    open: openLetter,
    close: closeLetter,
    isOpen: function () { return isOpen; }
  };
})();
