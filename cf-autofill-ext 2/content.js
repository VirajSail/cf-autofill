/*
 * CF Problem Auto-Fill — content.js
 *
 * On a problem page  → save problem code to chrome.storage
 * On the submit page → read saved code and fill the input field
 */

(function () {
  "use strict";

  /* ─────────────────────────────────────────────
     1.  DETECT PAGE TYPE FROM URL
  ───────────────────────────────────────────── */

  var url = window.location.href;

  /*
   * Supported problem URL patterns:
   *   /problemset/problem/1234/A
   *   /contest/1234/problem/A
   *   /gym/100000/problem/A
   */
  var PROBLEM_RE = [
    /codeforces\.com\/problemset\/problem\/(\d+)\/([A-Za-z][A-Za-z0-9]*)/,
    /codeforces\.com\/contest\/(\d+)\/problem\/([A-Za-z][A-Za-z0-9]*)/,
    /codeforces\.com\/gym\/(\d+)\/problem\/([A-Za-z][A-Za-z0-9]*)/
  ];

  /*
   * Submit page patterns:
   *   /problemset/submit
   *   /contest/1234/submit  (sometimes also needs fill)
   */
  var SUBMIT_RE = /codeforces\.com\/(problemset\/submit|contest\/\d+\/submit)/;

  /* ─────────────────────────────────────────────
     2.  ON PROBLEM PAGE → SAVE PROBLEM CODE
  ───────────────────────────────────────────── */

  for (var i = 0; i < PROBLEM_RE.length; i++) {
    var m = url.match(PROBLEM_RE[i]);
    if (m) {
      var code = m[1] + m[2].toUpperCase(); // e.g. "2106A"
      chrome.storage.local.set({ cfLastProblem: code }, function () {
        console.log("[CF Auto-Fill] Saved problem code:", code);
      });
      break;
    }
  }

  /* ─────────────────────────────────────────────
     3.  ON SUBMIT PAGE → FILL THE INPUT
  ───────────────────────────────────────────── */

  if (SUBMIT_RE.test(url)) {
    chrome.storage.local.get(["cfLastProblem"], function (result) {
      if (!result.cfLastProblem) {
        console.log("[CF Auto-Fill] No saved problem code found.");
        return;
      }
      tryFill(result.cfLastProblem);
    });
  }

  /* ─────────────────────────────────────────────
     4.  FILL LOGIC  (with retry via MutationObserver)
  ───────────────────────────────────────────── */

  function tryFill(code) {
    /* CF renders the submit form with JS, so the input might not
       exist yet when content.js first runs.  We observe DOM
       mutations and stop once we successfully fill the field.    */

    var filled = false;

    function fill() {
      if (filled) return;

      /*
       * CF's submit page has an <input> for the problem code.
       * Multiple selectors tried in order of specificity.
       */
      var selectors = [
        'input[name="submittedProblemCode"]',
        'input[id*="submittedProblemCode"]',
        '#submitForm input[type="text"]:first-of-type',
        'form input[placeholder*="roblem"]'
      ];

      var input = null;
      for (var s = 0; s < selectors.length; s++) {
        input = document.querySelector(selectors[s]);
        if (input) break;
      }

      if (!input) return; // not in DOM yet — observer will retry

      /* Already has a value the user may have typed — don't overwrite */
      if (input.value && input.value.trim() !== "") {
        console.log("[CF Auto-Fill] Field already has a value, skipping.");
        filled = true;
        observer.disconnect();
        return;
      }

      /* Set value */
      input.value = code;

      /* Fire events so CF's JS frameworks (React / jQuery / vanilla)
         pick up the change and enable the submit button              */
      fireEvents(input);

      showToast("Problem auto-filled: " + code);
      console.log("[CF Auto-Fill] Filled field with:", code);

      filled = true;
      observer.disconnect();
    }

    /* Run once immediately (handles cases where form is already present) */
    fill();

    /* Also watch for DOM changes (CF's SPA behaviour) */
    var observer = new MutationObserver(fill);
    observer.observe(document.body, { childList: true, subtree: true });

    /* Safety net: stop observing after 10 s to avoid memory leak */
    setTimeout(function () {
      observer.disconnect();
    }, 10000);
  }

  /* ─────────────────────────────────────────────
     5.  HELPER — fire input / change events
         so CF's frontend registers the new value
  ───────────────────────────────────────────── */

  function fireEvents(el) {
    var events = ["input", "change", "keyup", "keydown"];
    for (var i = 0; i < events.length; i++) {
      var ev = new Event(events[i], { bubbles: true });
      el.dispatchEvent(ev);
    }

    /* jQuery-based pages need $.trigger as well */
    if (window.jQuery) {
      try {
        window.jQuery(el).trigger("input").trigger("change");
      } catch (e) { /* ignore */ }
    }
  }

  /* ─────────────────────────────────────────────
     6.  HELPER — small toast notification
  ───────────────────────────────────────────── */

  function showToast(msg) {
    var toast = document.createElement("div");
    toast.textContent = msg;
    toast.style.cssText = [
      "position:fixed",
      "bottom:20px",
      "right:20px",
      "z-index:999999",
      "background:#1a1a2e",
      "color:#00d4ff",
      "border:1px solid #00d4ff",
      "border-radius:6px",
      "padding:10px 16px",
      "font-size:13px",
      "font-family:monospace",
      "box-shadow:0 2px 12px rgba(0,212,255,0.25)",
      "transition:opacity 0.4s"
    ].join(";");

    document.body.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = "0";
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 400);
    }, 3000);
  }

})();
