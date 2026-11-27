/* Toy B-Click — English demo. Vanilla JS replacement for the original React app.
   No analytics, no pixel, no database writes. */
(function () {
  "use strict";
  var WA_NUMBER = "972526789982";
  var EMAIL = "Hocmaa@gmail.com";
  var d = document, html = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function waLink(text) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text); }
  var ICON_X = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x h-5 w-5" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';

  /* ---------- toast ---------- */
  function toast(msg, type) {
    var host = $("#toaster");
    if (!host) { host = d.createElement("div"); host.id = "toaster"; host.setAttribute("aria-live", "polite"); d.body.appendChild(host); }
    var t = d.createElement("div"); t.className = "toast " + (type || ""); t.setAttribute("role", "status"); t.textContent = msg;
    host.appendChild(t);
    setTimeout(function () { t.style.transition = "opacity .3s"; t.style.opacity = "0"; setTimeout(function () { t.remove(); }, 320); }, 4200);
  }

  /* ---------- header: background on scroll + mobile menu ---------- */
  var header = $("header.fixed");
  if (header) {
    var on = ["bg-card/85", "shadow-toy", "backdrop-blur-xl"], off = ["bg-transparent"];
    var onScroll = function () {
      var s = window.scrollY > 24;
      on.forEach(function (c) { header.classList.toggle(c, s); });
      off.forEach(function (c) { header.classList.toggle(c, !s); });
    };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

    var btn = $("button[aria-expanded]", header), menuIcon = btn ? btn.innerHTML : "";
    var desktopList = $("nav ul", header);
    if (btn && desktopList) {
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        btn.innerHTML = open ? ICON_X : menuIcon;
        var ex = $("#mobile-menu");
        if (ex) ex.remove();
        if (open) {
          var ul = d.createElement("ul");
          ul.id = "mobile-menu";
          ul.className = "mx-4 mb-4 space-y-1 rounded-3xl border-2 border-border bg-card p-3 shadow-toy lg:hidden";
          $$("a", desktopList).forEach(function (a) {
            var li = d.createElement("li"), na = d.createElement("a");
            na.href = a.getAttribute("href"); na.textContent = a.textContent;
            na.className = "block rounded-2xl px-4 py-3 font-semibold hover:bg-secondary";
            na.addEventListener("click", function () { btn.click(); });
            li.appendChild(na); ul.appendChild(li);
          });
          header.appendChild(ul);
        }
      });
    }
  }

  /* ---------- FAQ accordion (single, collapsible) ---------- */
  var items = $$("[data-faq-item]");
  function setItem(it, open) {
    var state = open ? "open" : "closed";
    var trig = $("button", it), panel = $("[role=region]", it);
    [it, $("h3", it), trig, panel].forEach(function (el) { el.setAttribute("data-state", state); });
    trig.setAttribute("aria-expanded", String(open));
    if (open) {
      panel.hidden = false;
      var h = panel.firstElementChild.getBoundingClientRect().height;
      panel.style.setProperty("--radix-collapsible-content-height", h + "px");
    } else if (!panel.hidden) {
      var h2 = panel.getBoundingClientRect().height;
      panel.style.setProperty("--radix-collapsible-content-height", h2 + "px");
      setTimeout(function () { if (panel.getAttribute("data-state") === "closed") panel.hidden = true; }, 200);
    }
  }
  items.forEach(function (it) {
    $("button", it).addEventListener("click", function () {
      var isOpen = it.getAttribute("data-state") === "open";
      items.forEach(function (o) { if (o !== it && o.getAttribute("data-state") === "open") setItem(o, false); });
      setItem(it, !isOpen);
    });
  });

  /* ---------- accessibility widget ---------- */
  var A11Y_KEY = "a11y-prefs", DEF = { contrast: false, bigText: false, links: false, noMotion: false };
  var CLS = { contrast: "a11y-contrast", bigText: "a11y-big-text", links: "a11y-links", noMotion: "a11y-no-motion" };
  var prefs = Object.assign({}, DEF);
  try { var sp = JSON.parse(store(A11Y_KEY) || "null"); if (sp) prefs = Object.assign(prefs, sp); } catch (e) {}
  function applyPrefs() { Object.keys(CLS).forEach(function (k) { html.classList.toggle(CLS[k], !!prefs[k]); }); store(A11Y_KEY, JSON.stringify(prefs)); }
  applyPrefs();
  var a11yBtn = $("[data-a11y-toggle]"), panelTpl = $("#a11y-panel-tpl");
  if (a11yBtn && panelTpl) {
    a11yBtn.addEventListener("click", function () {
      var ex = $("#a11y-panel");
      if (ex) { ex.remove(); a11yBtn.setAttribute("aria-expanded", "false"); return; }
      var p = panelTpl.content.firstElementChild.cloneNode(true); p.id = "a11y-panel";
      d.body.appendChild(p); a11yBtn.setAttribute("aria-expanded", "true");
      var sync = function () {
        $$("[data-k]", p).forEach(function (b) {
          var k = b.getAttribute("data-k"), act = !!prefs[k];
          b.setAttribute("aria-pressed", String(act));
          b.classList.toggle("border-transparent", act); b.classList.toggle("bg-sky", act); b.classList.toggle("text-sky-foreground", act);
          b.classList.toggle("border-border", !act); b.classList.toggle("bg-background", !act);
        });
      };
      sync();
      $$("[data-k]", p).forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-k"); prefs[k] = !prefs[k]; applyPrefs(); sync(); }); });
      $("[data-reset]", p).addEventListener("click", function () { prefs = Object.assign({}, DEF); applyPrefs(); sync(); });
      $("[data-close]", p).addEventListener("click", function () { p.remove(); a11yBtn.setAttribute("aria-expanded", "false"); });
    });
  }

  /* ---------- cookie banner ---------- */
  var cookie = $("[data-cookie-banner]");
  if (cookie) {
    if (store("cookie-consent")) cookie.remove();
    else $$("[data-consent]", cookie).forEach(function (b) {
      b.addEventListener("click", function () { store("cookie-consent", b.getAttribute("data-consent")); cookie.remove(); });
    });
  }

  /* ---------- contact form (demo: validate, then open prefilled WhatsApp) ---------- */
  var form = $("#contact form");
  if (form) {
    var fields = ["name", "phone", "email", "consent"];
    function setErr(name, msg) {
      var input = form.elements[name], wrap = input.closest("div"), id = "err-" + name, p = d.getElementById(id);
      if (msg) {
        if (!p) { p = d.createElement("p"); p.id = id; p.className = "mt-1 text-sm text-destructive"; wrap.appendChild(p); }
        p.textContent = msg; input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", id);
      } else {
        if (p) p.remove(); input.setAttribute("aria-invalid", "false"); input.removeAttribute("aria-describedby");
      }
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = {
        name: form.elements.name.value.trim(), phone: form.elements.phone.value.trim(),
        email: form.elements.email.value.trim(), message: form.elements.message.value.trim(),
        consent: form.elements.consent.checked
      };
      var err = {};
      if (v.name.length < 2) err.name = "Please enter your full name";
      else if (v.name.length > 80) err.name = "That name is too long";
      if (!/^[0-9+\-\s()]+$/.test(v.phone)) err.phone = v.phone ? "Phone numbers can only contain digits" : "Please enter a valid phone number";
      else if (v.phone.replace(/\s/g, "").length < 9) err.phone = "Please enter a valid phone number";
      else if (v.phone.length > 20) err.phone = "That number is too long";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email) || v.email.length > 255) err.email = "Please enter a valid email address";
      if (v.message.length > 1000) err.message = "Your message is too long";
      if (!v.consent) err.consent = "Please accept the Privacy Policy";
      fields.forEach(function (f) { setErr(f, err[f]); });
      if (Object.keys(err).length) { toast("Please check the details in the form", "error"); var first = form.querySelector("[aria-invalid=true]"); if (first) first.focus(); return; }
      var text = ["New inquiry from the Toy B-Click website", "Name: " + v.name, "Phone: " + v.phone, "Email: " + v.email, v.message ? "Message: " + v.message : ""].filter(Boolean).join("\n");
      var w = window.open(waLink(text), "_blank");
      if (w) { try { w.opener = null; } catch (x) {} }
      toast("Thanks! Your details are ready to send — WhatsApp is opening in a new tab. I'll get back to you soon 🎉", "success");
      if (!w) {
        // pop-up blocked: fall back to email
        location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("New inquiry — Toy B-Click") + "&body=" + encodeURIComponent(text);
      }
      form.reset();
    });
  }
})();
