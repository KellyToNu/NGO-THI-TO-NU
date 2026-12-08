
(function () {
  "use strict";

  var currentScript = document.currentScript;
  var useRepl = currentScript && currentScript.hasAttribute("data-repl");
  var buffer = [];
  var listEl = null;

  function describe(value) {
    if (value === undefined) return "undefined";
    if (value === null) return "null";
    if (typeof value === "string") return value;
    if (typeof value === "function") return value.toString();
    if (value && value.nodeType === 1) {
      var html = value.outerHTML || "";
      return html.length > 160 ? html.slice(0, 160) + " …" : html;
    }
    if (value && value.nodeType === 3) {
      return "#text " + JSON.stringify(value.nodeValue);
    }
    if (value && value.nodeType === 9) return "#document";
    if (typeof value === "object") {
      try { return JSON.stringify(value); } catch (e) { return String(value); }
    }
    return String(value);
  }

  function render(entry) {
    var row = document.createElement("div");
    row.className = "cm-row cm-" + entry.type;
    var tag = document.createElement("strong");
    tag.className = "cm-tag";
    tag.textContent = entry.type;
    var text = document.createElement("code");
    text.className = "cm-text";
    text.textContent = entry.text;
    row.appendChild(tag);
    row.appendChild(text);
    listEl.appendChild(row);
    listEl.scrollTop = listEl.scrollHeight;
  }

  function push(type, args) {
    var parts = [];
    for (var i = 0; i < args.length; i++) parts.push(describe(args[i]));
    var entry = { type: type, text: parts.join(" ") };
    if (listEl) render(entry); else buffer.push(entry);
  }

  ["log", "info", "warn", "error"].forEach(function (name) {
    var original = console[name];
    console[name] = function () {
      push(name, arguments);
      return original.apply(console, arguments);
    };
  });

  var originalAlert = window.alert;
  window.alert = function (message) {
    push("alert", [message]);
    return originalAlert.call(window, message);
  };

  window.addEventListener("error", function (e) {
    var where = e.filename ? " (" + e.filename.split("/").slice(-2).join("/") + ":" + e.lineno + ")" : "";
    push("uncaught", ["Uncaught " + (e.message || "Error") + where]);
  });

  function evaluate(code) {
    push("input", ["> " + code]);
    try {
      var result = (0, eval)(code); // indirect eval => phạm vi toàn cục
      push("result", ["< " + describe(result)]);
      return result;
    } catch (err) {
      push("uncaught", ["Uncaught " + err.name + ": " + err.message]);
    }
  }

  function addStyles() {
    var css =
      ".cm-panel{max-width:960px;margin:24px auto 16px;border:1px solid #c9a27a;border-radius:8px;overflow:hidden;" +
      "font-family:'Be Vietnam Pro','Segoe UI',Arial,sans-serif;background:#fffaf1;box-shadow:0 2px 8px rgba(90,53,32,.15);clear:both}" +
      ".cm-head{background:#5a3520;color:#ffe2a6;padding:7px 12px;font-size:13px;font-weight:600;letter-spacing:.02em}" +
      ".cm-list{max-height:260px;overflow:auto;padding:4px 0;font-size:13px}" +
      ".cm-row{display:flex;gap:10px;padding:4px 12px;border-bottom:1px solid #f1e4cf;align-items:baseline;text-align:left}" +
      ".cm-tag{min-width:68px;font-size:11px;text-transform:uppercase;color:#8a6a4f}" +
      ".cm-text{white-space:pre-wrap;word-break:break-word;font-family:Consolas,'DejaVu Sans Mono',monospace;color:#3b2416;background:none;padding:0}" +
      ".cm-warn{background:#fff4cf}.cm-warn .cm-tag{color:#9a6a00}" +
      ".cm-error,.cm-uncaught{background:#fde3dc}.cm-error .cm-tag,.cm-uncaught .cm-tag{color:#b3261e}" +
      ".cm-alert{background:#fbe7ef}.cm-alert .cm-tag{color:#a23b66}" +
      ".cm-input .cm-text{color:#7b3f61}.cm-result .cm-text{color:#8a4b2a}" +
      ".cm-repl{display:flex;border-top:1px solid #e6d2b5}" +
      ".cm-repl strong{padding:8px 10px;color:#b5542f;font-family:Consolas,monospace}" +
      ".cm-repl input{flex:1;border:0;outline:0;padding:8px 6px;font-family:Consolas,'DejaVu Sans Mono',monospace;font-size:13px;background:#fffaf1;width:auto;height:auto;margin:0;box-shadow:none;border-radius:0}";
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
  }

  function build() {
    addStyles();
    var panel = document.createElement("section");
    panel.className = "cm-panel";
    panel.setAttribute("aria-label", "Console minh chứng");
    var head = document.createElement("div");
    head.className = "cm-head";
    head.textContent = "Console (sao chép từ console của trình duyệt để minh chứng)";
    listEl = document.createElement("div");
    listEl.className = "cm-list";
    panel.appendChild(head);
    panel.appendChild(listEl);

    if (useRepl) {
      var repl = document.createElement("div");
      repl.className = "cm-repl";
      var prompt = document.createElement("strong");
      prompt.textContent = ">";
      var input = document.createElement("input");
      input.type = "search";
      input.id = "cmReplInput";
      input.setAttribute("placeholder", "Nhập biểu thức JavaScript rồi nhấn Enter, ví dụ: count");
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && input.value.trim() !== "") {
          evaluate(input.value);
          input.value = "";
        }
      });
      repl.appendChild(prompt);
      repl.appendChild(input);
      panel.appendChild(repl);
    }

    document.body.appendChild(panel);
    buffer.forEach(render);
    buffer = [];
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }

  window.ConsoleMirror = { evaluate: evaluate };
})();
