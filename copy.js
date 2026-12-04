(function () {
  var btn = document.getElementById("copy-btn");
  var status = document.getElementById("copy-status");
  var promptEl = document.getElementById("prompt");
  if (!btn || !promptEl) return;

  var resetTimer;

  function promptText() {
    return (promptEl.innerText || promptEl.textContent || "").replace(/^\n+|\n+$/g, "") + "\n";
  }

  function setState(ok, message) {
    status.textContent = message;
    btn.classList.toggle("is-copied", ok);
    btn.textContent = ok ? "Copied!" : "Copy Prompt";
    clearTimeout(resetTimer);
    resetTimer = setTimeout(function () {
      btn.classList.remove("is-copied");
      btn.textContent = "Copy Prompt";
      status.textContent = "";
    }, 2500);
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "0";
    area.style.width = "2em";
    area.style.height = "2em";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, text.length);
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function selectInBox() {
    var range = document.createRange();
    range.selectNodeContents(promptEl);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  btn.addEventListener("click", function () {
    var text = promptText();

    function onSuccess() {
      setState(true, "Prompt copied. Paste it into Muse or Grok Bot.");
    }

    function onFail() {
      selectInBox();
      setState(false, "Select the highlighted text and copy it.");
      btn.textContent = "Copy Prompt";
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        if (fallbackCopy(text)) onSuccess();
        else onFail();
      });
      return;
    }

    if (fallbackCopy(text)) onSuccess();
    else onFail();
  });
})();
