/* =========================================================
   POSTER CONFIGURATION & PNG EXPORT HELPER
   To replace posters: upload new JPG files with the EXACT
   same filenames into assets/posters/ — no JS edit needed!
   ========================================================= */

(function () {
  "use strict";

  window.POSTER_CONFIG = {
    "gift-1": {
      id: "gift-1",
      theme: "gold",
      label: "Gift One",
      boxName: "Champagne Gold Gift Box",
      file: "assets/posters/poster-1.jpg",
      downloadName: "rapunzel-christmas-poster-1.png",
      title: "A Thousand Lanterns",
      caption: "May life keep sending golden lights your way."
    },
    "gift-2": {
      id: "gift-2",
      theme: "burgundy",
      label: "Gift Two",
      boxName: "Burgundy Red Gift Box",
      file: "assets/posters/poster-2.jpg",
      downloadName: "rapunzel-christmas-poster-2.png",
      title: "Winter’s Warmth",
      caption: "Cosy nights, bright laughter, and plenty of hot chocolate."
    },
    "gift-3": {
      id: "gift-3",
      theme: "purple",
      label: "Gift Three",
      boxName: "Royal Purple Gift Box",
      file: "assets/posters/poster-3.jpg",
      downloadName: "rapunzel-christmas-poster-3.png",
      title: "Chapters & Letters",
      caption: "First impressions aren’t always the whole story."
    }
  };

  /**
   * Converts the loaded poster <img> into a crisp PNG blob via <canvas>.
   * Uses native Web Share API with files on iOS Safari when supported
   * (so recipients can tap "Save Image" right into Photos), then falls
   * back to an anchor PNG download. Never fabricates success.
   */
  window.savePosterAsPng = function (imgEl, posterMeta) {
    return new Promise(function (resolve) {
      if (!imgEl || !imgEl.complete || imgEl.naturalWidth === 0) {
        resolve({
          status: "error",
          message: "Poster image is not ready yet. Check that " + posterMeta.file + " exists."
        });
        return;
      }

      var blobPromise;
      try {
        var canvas = document.createElement("canvas");
        canvas.width = imgEl.naturalWidth;
        canvas.height = imgEl.naturalHeight;
        var ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Canvas unavailable");
        }
        ctx.drawImage(imgEl, 0, 0);
        blobPromise = new Promise(function (resBlob, rejBlob) {
          if (canvas.toBlob) {
            canvas.toBlob(function (b) {
              if (b) { resBlob(b); } else { rejBlob(new Error("toBlob returned null")); }
            }, "image/png");
          } else {
            rejBlob(new Error("toBlob unsupported"));
          }
        });
      } catch (err) {
        resolve({
          status: "canvas-blocked",
          message: "Direct PNG export is blocked in this browser preview. Use “Open Full Image” below, then long-press or choose Share → Save Image."
        });
        return;
      }

      blobPromise.then(function (pngBlob) {
        // 1. Prefer iOS Safari / mobile Web Share Sheet with PNG file
        if (typeof File === "function" && navigator.canShare && navigator.share) {
          try {
            var pngFile = new File([pngBlob], posterMeta.downloadName, { type: "image/png" });
            if (navigator.canShare({ files: [pngFile] })) {
              navigator.share({
                files: [pngFile],
                title: posterMeta.title
              }).then(function () {
                resolve({
                  status: "shared",
                  message: "Share sheet opened. Choose “Save Image” or “Save to Files” to keep it."
                });
              }).catch(function (shareErr) {
                if (shareErr && shareErr.name === "AbortError") {
                  resolve({
                    status: "cancelled",
                    message: "Share cancelled. You can tap Save Poster again anytime."
                  });
                } else {
                  triggerAnchorDownload(pngBlob, posterMeta.downloadName, resolve);
                }
              });
              return;
            }
          } catch (ignoreShareErr) {
            // Fall through to anchor download
          }
        }
        // 2. Standard browser PNG file download
        triggerAnchorDownload(pngBlob, posterMeta.downloadName, resolve);
      }).catch(function () {
        resolve({
          status: "canvas-blocked",
          message: "Could not export PNG automatically (often happens when opened directly as a local file://). Tap “Open Full Image” or long-press the poster to save."
        });
      });
    });
  };

  function triggerAnchorDownload(blob, filename, resolve) {
    try {
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 2500);
      resolve({
        status: "downloaded",
        message: "Download started (" + filename + "). On iPhone Safari, tap the downloads icon or long-press the poster to save to Photos."
      });
    } catch (e) {
      resolve({
        status: "error",
        message: "Could not trigger download. Tap “Open Full Image” and long-press the image to save."
      });
    }
  }
})();
