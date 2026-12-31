// Project assistant: predefined questions, then a prefilled WhatsApp message.
// Runs in the browser only. Questions, choices and the WhatsApp number are
// edited in lang/assistant.json (never in this file).
(function () {
  "use strict";

  var source = document.getElementById("assistant-config");
  if (!source) return;
  var cfg;
  try { cfg = JSON.parse(source.textContent); } catch (e) { return; }
  var copy = cfg.copy;
  if (!copy || !cfg.whatsappNumber) return;

  // Answers stay in memory: kept when the panel is closed, gone on reload.
  var state = { open: false, step: 0, need: null, timing: null, details: "" };
  var SVG = "http://www.w3.org/2000/svg";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function icon(paths) {
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    paths.forEach(function (d) {
      var path = document.createElementNS(SVG, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }
  var ICON_CHAT = ["M7.9 20A9 9 0 1 0 4 16.1L2 22Z"];
  var ICON_CLOSE = ["M18 6 6 18", "m6 6 12 12"];
  var ICON_BACK = ["M19 12H5", "m12 19-7-7 7-7"];

  function buildMessage() {
    var extra = state.details.trim().slice(0, cfg.maxDetails);
    var lines = [
      copy.message.greeting,
      copy.message.intro,
      "",
      copy.message.need + copy.needs[state.need],
      copy.message.timing + copy.timings[state.timing]
    ];
    if (extra) lines.push(copy.message.details + extra);
    lines.push("", copy.message.closing);
    return lines.join("\n");
  }
  function whatsappUrl() {
    return "https://wa.me/" + String(cfg.whatsappNumber).replace(/\D/g, "") + "?text=" + encodeURIComponent(buildMessage());
  }

  var launcher = el("button", "assistant-launcher");
  launcher.type = "button";
  launcher.setAttribute("aria-controls", "project-assistant");

  var backdrop = el("div", "assistant-backdrop");
  backdrop.hidden = true;
  backdrop.setAttribute("aria-hidden", "true");

  var panel = el("div", "assistant-panel");
  panel.id = "project-assistant";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "project-assistant-title");

  var head = el("div", "assistant-head on-navy");
  var headText = el("div", "assistant-head-text");
  var title = el("p", "assistant-title", copy.title);
  title.id = "project-assistant-title";
  headText.appendChild(title);
  headText.appendChild(el("p", "assistant-subtitle", copy.subtitle));
  var closeBtn = el("button", "assistant-close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", copy.close);
  closeBtn.appendChild(icon(ICON_CLOSE));
  head.appendChild(headText);
  head.appendChild(closeBtn);

  var body = el("div", "assistant-body");
  panel.appendChild(head);
  panel.appendChild(body);

  function setOpen(open, returnFocus) {
    state.open = open;
    panel.hidden = !open;
    backdrop.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    launcher.setAttribute("aria-label", open ? copy.close : copy.open);
    launcher.replaceChildren(icon(open ? ICON_CLOSE : ICON_CHAT));
    if (open) { render(); syncViewport(); }
    else if (returnFocus) launcher.focus();
  }

  function goTo(step) { state.step = step; render(); }
  function afterAnswer() { goTo(!state.need ? 0 : !state.timing ? 1 : 2); }

  function choices(ids, labels, selected, onPick) {
    var list = el("ul", "assistant-options");
    ids.forEach(function (id) {
      var item = el("li");
      var btn = el("button", "assistant-option", labels[id]);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(selected === id));
      btn.addEventListener("click", function () { onPick(id); });
      item.appendChild(btn);
      list.appendChild(item);
    });
    return list;
  }

  function render() {
    body.replaceChildren();

    var bar = el("div", "assistant-bar");
    if (state.step > 0) {
      var back = el("button", "assistant-back");
      back.type = "button";
      back.appendChild(icon(ICON_BACK));
      back.appendChild(document.createTextNode(copy.back));
      back.addEventListener("click", function () { goTo(state.step - 1); });
      bar.appendChild(back);
    }
    bar.appendChild(el("p", "assistant-step", copy.step.replace("{n}", String(state.step + 1))));
    body.appendChild(bar);

    var question = el("h2", "assistant-question", copy.questions[state.step]);
    question.tabIndex = -1;
    body.appendChild(question);

    if (state.step === 0) {
      body.appendChild(choices(cfg.needs, copy.needs, state.need, function (id) { state.need = id; afterAnswer(); }));
    } else if (state.step === 1) {
      body.appendChild(choices(cfg.timings, copy.timings, state.timing, function (id) { state.timing = id; afterAnswer(); }));
    } else {
      var label = el("label", "sr-only", copy.questions[2] + " (" + copy.optional + ")");
      label.htmlFor = "project-assistant-details";
      var field = el("textarea", "assistant-details");
      field.id = "project-assistant-details";
      field.rows = 2;
      field.maxLength = cfg.maxDetails;
      field.placeholder = copy.placeholders[state.need] || "";
      field.value = state.details;
      var hint = el("p", "assistant-hint");
      hint.appendChild(el("span", null, copy.optional));
      var count = el("span", null, state.details.length + "/" + cfg.maxDetails);
      count.dir = "ltr";
      hint.appendChild(count);

      var link = el("a", "assistant-whatsapp", copy.whatsapp);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.href = whatsappUrl();

      field.addEventListener("input", function () {
        if (field.value.length > cfg.maxDetails) field.value = field.value.slice(0, cfg.maxDetails);
        state.details = field.value;
        count.textContent = state.details.length + "/" + cfg.maxDetails;
        link.href = whatsappUrl();
      });

      var summary = el("dl", "assistant-summary");
      summary.setAttribute("aria-label", copy.summary);
      [[copy.summaryNeed, copy.needs[state.need], 0], [copy.summaryTiming, copy.timings[state.timing], 1]].forEach(function (row) {
        var line = el("div", "assistant-summary-row");
        var text = el("div");
        text.appendChild(el("dt", null, row[0]));
        text.appendChild(el("dd", null, row[1]));
        var edit = el("button", "assistant-edit", copy.edit);
        edit.type = "button";
        edit.setAttribute("aria-label", copy.edit + " : " + row[0]);
        edit.addEventListener("click", function () { goTo(row[2]); });
        line.appendChild(text);
        line.appendChild(edit);
        summary.appendChild(line);
      });

      body.appendChild(label);
      body.appendChild(field);
      body.appendChild(hint);
      body.appendChild(summary);
      body.appendChild(link);
      body.appendChild(el("p", "assistant-note", copy.note));
    }

    var alt = el("p", "assistant-alt");
    var contact = el("a", null, copy.contactLink);
    contact.href = cfg.contactUrl;
    contact.addEventListener("click", function () { setOpen(false, false); });
    alt.appendChild(contact);
    body.appendChild(alt);

    question.focus({ preventScroll: true });
  }

  // Keep the mobile sheet above the on-screen keyboard.
  function syncViewport() {
    var vv = window.visualViewport;
    if (!vv || !state.open) return;
    panel.style.setProperty("--assistant-keyboard", Math.max(0, window.innerHeight - vv.height - vv.offsetTop) + "px");
    panel.style.setProperty("--assistant-viewport", vv.height + "px");
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewport);
    window.visualViewport.addEventListener("scroll", syncViewport);
  }

  launcher.addEventListener("click", function () { setOpen(!state.open, true); });
  closeBtn.addEventListener("click", function () { setOpen(false, true); });
  backdrop.addEventListener("click", function () { setOpen(false, true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.open) setOpen(false, true);
  });

  document.body.appendChild(backdrop);
  document.body.appendChild(panel);
  document.body.appendChild(launcher);
  setOpen(false, false);
})();
