/* popup.js — reads storage and updates the popup UI */

var codeEl  = document.getElementById("problemCode");
var clearBtn = document.getElementById("clearBtn");

/* Load saved problem code */
chrome.storage.local.get(["cfLastProblem"], function (result) {
  if (result.cfLastProblem) {
    codeEl.textContent = result.cfLastProblem;
    codeEl.classList.remove("empty");
  } else {
    codeEl.textContent = "None saved yet";
    codeEl.classList.add("empty");
  }
});

/* Clear button */
clearBtn.addEventListener("click", function () {
  chrome.storage.local.remove("cfLastProblem", function () {
    codeEl.textContent = "Cleared";
    codeEl.className = "value empty";
    setTimeout(function () {
      codeEl.textContent = "None saved yet";
    }, 1200);
  });
});
