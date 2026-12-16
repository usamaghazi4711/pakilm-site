/* PakIlm front end. Plain JavaScript, no libraries. */
(function () {
  "use strict";

  var CFG = window.PAKILM || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var TICK = '<svg class="mark" viewBox="0 0 30 24" aria-hidden="true"><path d="M3 13 L11 21 L27 3" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CROSS = '<svg class="mark" viewBox="0 0 30 24" aria-hidden="true"><path d="M7 4 L23 20 M23 4 L7 20" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Mobile menu */
  var header = $(".site-header");
  var toggle = $(".nav-toggle");
  if (header && toggle) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* Dashboard sidebar on small screens */
  var app = $(".app");
  var sideToggle = $(".side-toggle");
  if (app && sideToggle) {
    sideToggle.addEventListener("click", function () {
      var open = app.classList.toggle("side-open");
      sideToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    app.addEventListener("click", function (e) {
      if (app.classList.contains("side-open") && !e.target.closest(".side") && !e.target.closest(".side-toggle")) {
        app.classList.remove("side-open");
        sideToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Contact details from config.js */
  function prettyPhone(n) {
    var d = String(n).replace(/\D/g, "");
    if (d.indexOf("92") === 0 && d.length === 12) return "+92 " + d.slice(2, 5) + " " + d.slice(5);
    return "+" + d;
  }
  $$("[data-contact]").forEach(function (el) {
    var kind = el.getAttribute("data-contact");
    if (kind === "whatsapp") {
      if (CFG.whatsapp) {
        el.innerHTML = '<a href="https://wa.me/' + esc(String(CFG.whatsapp).replace(/\D/g, "")) + '">' + esc(prettyPhone(CFG.whatsapp)) + "</a>";
      } else {
        el.textContent = "[ADD DETAIL: WhatsApp number in assets/js/config.js]";
      }
    }
    if (kind === "email") {
      if (CFG.email) {
        el.innerHTML = '<a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + "</a>";
      } else {
        el.textContent = "[ADD DETAIL: email in assets/js/config.js]";
      }
    }
  });

  /* Tabs (keyboard friendly) */
  $$("[data-tabs]").forEach(function (group) {
    var tabs = $$('[role="tab"]', group);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* Pressed-button switches (pricing) */
  $$("[data-switch]").forEach(function (group) {
    var btns = $$("button", group);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) {
          var on = x === b;
          x.setAttribute("aria-pressed", on ? "true" : "false");
          var t = document.getElementById(x.getAttribute("data-show"));
          if (t) t.hidden = !on;
        });
      });
    });
  });

  /* Question bank used by the hero slip and the practice test */
  var BANK = [
    { subject: "Physics", cls: "Class 9", ch: "Physical quantities",
      q: "What is the SI unit of force?", o: ["Joule", "Newton", "Watt", "Pascal"], a: 1,
      e: "Force is measured in newtons (N). 1 N is the force that gives a 1 kg mass an acceleration of 1 m/s²." },
    { subject: "Physics", cls: "Class 9", ch: "Physical quantities",
      q: "How many base quantities are there in the SI system?", o: ["5", "6", "7", "9"], a: 2,
      e: "There are 7: length, mass, time, electric current, temperature, amount of substance and luminous intensity." },
    { subject: "Chemistry", cls: "Class 9", ch: "Fundamentals of chemistry",
      q: "What is the chemical symbol of sodium?", o: ["Na", "So", "S", "Sd"], a: 0,
      e: "Sodium's symbol Na comes from its Latin name, natrium. S is the symbol for sulphur." },
    { subject: "Chemistry", cls: "Class 10", ch: "Acids, bases and salts",
      q: "What is the pH of pure water at 25°C?", o: ["0", "7", "10", "14"], a: 1,
      e: "Pure water is neutral, so its pH is 7. Below 7 is acidic and above 7 is basic." },
    { subject: "Biology", cls: "Class 9", ch: "Cells and tissues",
      q: "Which part of the cell is called its powerhouse?", o: ["Ribosome", "Nucleus", "Golgi apparatus", "Mitochondria"], a: 3,
      e: "Mitochondria release energy from food through cellular respiration, so they are called the powerhouse of the cell." },
    { subject: "Mathematics", cls: "FSc Part 2", ch: "Differentiation",
      q: "What is the derivative of x² with respect to x?", o: ["x", "2x", "x³/3", "2"], a: 1,
      e: "By the power rule, the derivative of xⁿ is n·xⁿ⁻¹. So for x² it is 2x." },
    { subject: "Physics", cls: "FSc Part 1", ch: "Measurements",
      q: "What is the speed of light in a vacuum, approximately?", o: ["3 × 10⁴ m/s", "3 × 10⁶ m/s", "3 × 10⁸ m/s", "3 × 10¹⁰ m/s"], a: 2,
      e: "Light travels at about 3 × 10⁸ metres per second in a vacuum." },
    { subject: "Biology", cls: "Class 10", ch: "Photosynthesis",
      q: "Which gas do plants take in to make food by photosynthesis?", o: ["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"], a: 0,
      e: "Plants take in carbon dioxide and water and, using sunlight, make glucose and release oxygen." },
    { subject: "Chemistry", cls: "Class 9", ch: "Structure of atoms",
      q: "What is the atomic number of carbon?", o: ["6", "8", "12", "14"], a: 0,
      e: "Carbon has 6 protons, so its atomic number is 6. Its mass number (most common form) is 12." },
    { subject: "Mathematics", cls: "Class 10", ch: "Trigonometry",
      q: "What is the value of sin 90°?", o: ["0", "0.5", "1", "Undefined"], a: 2,
      e: "sin 90° = 1. On the unit circle, the point at 90° is (0, 1) and sine is the y value." }
  ];
  var LETTERS = ["A", "B", "C", "D"];

  /* Hero slip: one live question at a time */
  var slip = $("#hero-mcq");
  if (slip) {
    var heroSet = [0, 4, 2, 9];
    var hi = 0;
    var renderSlip = function () {
      var item = BANK[heroSet[hi]];
      $(".js-subject", slip).textContent = item.subject;
      $(".js-class", slip).textContent = item.cls;
      $(".js-chapter", slip).textContent = item.ch;
      $(".slip-q", slip).textContent = item.q;
      var ul = $(".options", slip);
      ul.innerHTML = item.o.map(function (opt, i) {
        return '<li><button type="button" class="opt" data-i="' + i + '"><span class="bubble">' + LETTERS[i] + "</span><span>" + esc(opt) + "</span></button></li>";
      }).join("");
      $(".slip-feedback", slip).hidden = true;
    };
    slip.addEventListener("click", function (e) {
      var btn = e.target.closest(".opt");
      if (btn && !btn.disabled) {
        var item = BANK[heroSet[hi]];
        var pick = +btn.getAttribute("data-i");
        var opts = $$(".opt", slip);
        opts.forEach(function (b) { b.disabled = true; });
        var right = opts[item.a];
        right.classList.add("is-right");
        right.insertAdjacentHTML("beforeend", TICK);
        var verdict = $(".slip-verdict", slip);
        if (pick === item.a) {
          verdict.innerHTML = 'Shabash! That is correct. <span class="urdu" lang="ur">شاباش</span>';
        } else {
          btn.classList.add("is-wrong");
          btn.insertAdjacentHTML("beforeend", CROSS);
          verdict.textContent = "Not this one. The right answer is " + LETTERS[item.a] + ".";
        }
        $(".slip-explain", slip).textContent = item.e;
        $(".slip-feedback", slip).hidden = false;
      }
      if (e.target.closest(".js-next")) {
        hi = (hi + 1) % heroSet.length;
        renderSlip();
        var first = $(".opt", slip);
        if (first) first.focus();
      }
    });
    renderSlip();
  }

  /* Course catalogue */
  var cat = $("#catalogue");
  if (cat) {
    var LEVELS = {
      matric: { name: "Matric", color: "#0b6e3f" },
      fsc: { name: "FSc and ICS", color: "#2a57c7" },
      olevel: { name: "O and A Level", color: "#7a3fb8" },
      entry: { name: "Entry tests", color: "#d8343d" },
      skills: { name: "Skills", color: "#c47a06" }
    };
    var COURSES = [
      { t: "FSc Physics Part 1", l: "fsc", lang: "Urdu and English", p: "free", sample: true },
      { t: "Physics Class 9", l: "matric", lang: "Urdu and English", p: "free" },
      { t: "Chemistry Class 9", l: "matric", lang: "Urdu and English", p: "free" },
      { t: "Biology Class 9", l: "matric", lang: "Urdu and English", p: "free" },
      { t: "Mathematics Class 9", l: "matric", lang: "Urdu and English", p: "free" },
      { t: "Computer Science Class 9", l: "matric", lang: "English", p: "free" },
      { t: "Physics Class 10", l: "matric", lang: "Urdu and English", p: "plus" },
      { t: "Mathematics Class 10", l: "matric", lang: "Urdu and English", p: "plus" },
      { t: "English Class 10", l: "matric", lang: "English", p: "plus" },
      { t: "FSc Chemistry Part 1", l: "fsc", lang: "Urdu and English", p: "plus" },
      { t: "FSc Biology Part 1", l: "fsc", lang: "Urdu and English", p: "plus" },
      { t: "FSc Mathematics Part 1", l: "fsc", lang: "English", p: "plus" },
      { t: "ICS Computer Science Part 1", l: "fsc", lang: "English", p: "plus" },
      { t: "O Level Mathematics (4024)", l: "olevel", lang: "English", p: "plus" },
      { t: "O Level Physics (5054)", l: "olevel", lang: "English", p: "plus" },
      { t: "A Level Chemistry (9701)", l: "olevel", lang: "English", p: "plus" },
      { t: "MDCAT Biology", l: "entry", lang: "Urdu and English", p: "plus" },
      { t: "MDCAT Chemistry", l: "entry", lang: "Urdu and English", p: "plus" },
      { t: "MDCAT Physics", l: "entry", lang: "Urdu and English", p: "plus" },
      { t: "ECAT Mathematics", l: "entry", lang: "English", p: "plus" },
      { t: "Computer basics in Urdu", l: "skills", lang: "Urdu", p: "free" },
      { t: "Spoken English for beginners", l: "skills", lang: "Urdu and English", p: "plus" },
      { t: "Freelancing basics", l: "skills", lang: "Urdu", p: "plus" },
      { t: "Using AI safely for study", l: "skills", lang: "Urdu and English", p: "free" }
    ];
    var list = $(".course-list", cat);
    var empty = $(".empty", cat);
    var count = $(".js-count", cat);
    var state = { level: "all", q: "" };
    var renderCourses = function () {
      var q = state.q.trim().toLowerCase();
      var shown = COURSES.filter(function (c) {
        return (state.level === "all" || c.l === state.level) && (!q || c.t.toLowerCase().indexOf(q) > -1);
      });
      list.innerHTML = shown.map(function (c) {
        var lv = LEVELS[c.l];
        var tags = '<span class="tag ' + (c.p === "free" ? "tag-free" : "tag-plus") + '">' + (c.p === "free" ? "Free" : "Student Plus") + "</span>";
        if (c.sample) tags = '<span class="tag tag-sample">Sample course</span>' + tags;
        var link = c.sample
          ? '<a class="more" href="course.html">Open sample</a>'
          : '<a class="more" href="signup.html?course=' + encodeURIComponent(c.t) + '">Get early access</a>';
        return '<li class="course"><span class="course-level"><i style="background:' + lv.color + '"></i>' + lv.name + "</span>" +
          "<h3>" + esc(c.t) + "</h3>" +
          '<span class="small muted">Taught in ' + esc(c.lang) + "</span>" +
          '<div class="course-meta">' + tags + link + "</div></li>";
      }).join("");
      empty.hidden = shown.length > 0;
      count.textContent = shown.length === 1 ? "1 course" : shown.length + " courses";
    };
    $$(".filter", cat).forEach(function (f) {
      f.addEventListener("click", function () {
        $$(".filter", cat).forEach(function (x) { x.setAttribute("aria-pressed", x === f ? "true" : "false"); });
        state.level = f.getAttribute("data-level");
        renderCourses();
      });
    });
    var search = $("#course-search");
    search.addEventListener("input", function () { state.q = search.value; renderCourses(); });
    var params = new URLSearchParams(location.search);
    if (params.get("level") && LEVELS[params.get("level")]) {
      var pre = $('.filter[data-level="' + params.get("level") + '"]', cat);
      if (pre) pre.click();
    }
    renderCourses();
  }

  /* Practice test */
  var quiz = $("#quiz");
  if (quiz) {
    var answers = new Array(BANK.length).fill(null);
    var cur = 0;
    var done = false;
    var seconds = 10 * 60;
    var timerEl = $(".timer", quiz);
    var grid = $(".omr-grid", quiz);
    var card = $(".qcard", quiz);
    var resultBox = $("#quiz-result");

    grid.innerHTML = BANK.map(function (_, i) {
      return '<button type="button" class="omr-cell" data-go="' + i + '" aria-label="Question ' + (i + 1) + '">' + (i + 1) + "</button>";
    }).join("");

    var paintGrid = function () {
      $$(".omr-cell", grid).forEach(function (c, i) {
        c.classList.toggle("is-current", i === cur && !done);
        c.classList.toggle("is-answered", answers[i] !== null && !done);
        if (done) {
          c.classList.toggle("is-right", answers[i] === BANK[i].a);
          c.classList.toggle("is-wrong", answers[i] !== BANK[i].a);
        }
      });
      $(".js-answered", quiz).textContent = answers.filter(function (a) { return a !== null; }).length;
    };

    var renderQ = function () {
      var item = BANK[cur];
      $(".qcount", card).textContent = "Question " + (cur + 1) + " of " + BANK.length + ". " + item.subject + ", " + item.cls;
      $(".qtext", card).textContent = item.q;
      $(".options", card).innerHTML = item.o.map(function (opt, i) {
        var picked = answers[cur] === i;
        return '<li><button type="button" class="opt' + (picked ? " is-picked" : "") + '" data-i="' + i + '" aria-pressed="' + picked + '">' +
          '<span class="bubble" style="' + (picked ? "background:#1b2436;border-color:#1b2436;color:#fff" : "") + '">' + LETTERS[i] + "</span><span>" + esc(opt) + "</span></button></li>";
      }).join("");
      $(".js-prev", card).disabled = cur === 0;
      $(".js-next", card).textContent = cur === BANK.length - 1 ? "Review answers" : "Next question";
      paintGrid();
    };

    var finish = function () {
      if (done) return;
      done = true;
      clearInterval(tick);
      var score = answers.reduce(function (s, a, i) { return s + (a === BANK[i].a ? 1 : 0); }, 0);
      card.hidden = true;
      $(".js-submit", quiz).hidden = true;
      resultBox.hidden = false;
      $(".result-score", resultBox).textContent = score + " / " + BANK.length;
      var msg = score >= 8 ? "Excellent work. You are ready for harder questions." :
        score >= 5 ? "Good effort. Read the explanations below for the ones you missed." :
        "Keep going. Every wrong answer below comes with a short explanation.";
      $(".result-msg", resultBox).textContent = msg;
      $(".review", resultBox).innerHTML = BANK.map(function (item, i) {
        var a = answers[i];
        var ok = a === item.a;
        var yours = a === null ? "Not answered" : LETTERS[a] + ". " + item.o[a];
        return "<li><div class=\"r-q\">" + (i + 1) + ". " + esc(item.q) + "</div>" +
          '<div class="r-a ' + (ok ? "ok" : "bad") + '">' + (ok ? "Correct: " : "Your answer: " + esc(yours) + ". Correct: ") + LETTERS[item.a] + ". " + esc(item.o[item.a]) + "</div>" +
          '<p class="r-e">' + esc(item.e) + "</p></li>";
      }).join("");
      paintGrid();
      resultBox.scrollIntoView({ behavior: "smooth", block: "start" });
      $(".result-score", resultBox).focus();
    };

    card.addEventListener("click", function (e) {
      var o = e.target.closest(".opt");
      if (o) { answers[cur] = +o.getAttribute("data-i"); renderQ(); $('.opt[data-i="' + answers[cur] + '"]', card).focus(); }
      if (e.target.closest(".js-prev") && cur > 0) { cur--; renderQ(); }
      if (e.target.closest(".js-next")) {
        if (cur < BANK.length - 1) { cur++; renderQ(); }
        else { $(".js-submit", quiz).focus(); }
      }
    });
    grid.addEventListener("click", function (e) {
      var c = e.target.closest(".omr-cell");
      if (c && !done) { cur = +c.getAttribute("data-go"); renderQ(); }
    });
    $(".js-submit", quiz).addEventListener("click", finish);
    $(".js-retry", quiz).addEventListener("click", function () { location.reload(); });

    var fmt = function (s) { var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; };
    timerEl.textContent = fmt(seconds);
    var tick = setInterval(function () {
      seconds--;
      timerEl.textContent = fmt(Math.max(seconds, 0));
      if (seconds <= 0) finish();
    }, 1000);
    renderQ();
  }

  /* Signup: show fields for the chosen role */
  var signup = $("#signup-form");
  if (signup) {
    var showRole = function () {
      var r = ($('input[name="role"]:checked', signup) || {}).value || "student";
      $$(".cond", signup).forEach(function (el) {
        var on = el.getAttribute("data-role").split(" ").indexOf(r) > -1;
        el.hidden = !on;
        $$("input, select, textarea", el).forEach(function (f) { f.disabled = !on; });
      });
    };
    $$('input[name="role"]', signup).forEach(function (r) { r.addEventListener("change", showRole); });
    var sp = new URLSearchParams(location.search);
    if (sp.get("role")) {
      var rr = $('input[name="role"][value="' + sp.get("role") + '"]', signup);
      if (rr) rr.checked = true;
    }
    if (sp.get("course")) {
      var note = $("#signup-course");
      if (note) note.value = sp.get("course");
    }
    showRole();
  }

  /* Forms that send to WhatsApp (contact, signup) */
  $$("form[data-wa]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msgBox = $(".form-msg", form);
      var lines = [form.getAttribute("data-wa")];
      $$("[data-label]", form).forEach(function (f) {
        if (f.disabled) return;
        if ((f.type === "radio" || f.type === "checkbox") && !f.checked) return;
        if (!String(f.value).trim()) return;
        lines.push(f.getAttribute("data-label") + ": " + f.value.trim());
      });
      var text = lines.join("\n");
      if (CFG.whatsapp) {
        var url = "https://wa.me/" + String(CFG.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(text);
        window.open(url, "_blank", "noopener");
        msgBox.innerHTML = '<div class="notice"><p>WhatsApp is opening with your details. Press send there to reach the PakIlm team.</p></div>';
      } else {
        msgBox.innerHTML = '<div class="notice"><p>This form is ready, but no WhatsApp number is set yet. [ADD DETAIL: WhatsApp number in assets/js/config.js]</p></div>';
      }
      msgBox.hidden = false;
    });
  });

  /* Login: no accounts yet */
  var login = $("#login-form");
  if (login) {
    login.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = $(".form-msg", login);
      m.innerHTML = '<div class="notice"><p>Accounts open with early access. Until then, you can look around the demo dashboards below.</p></div>';
      m.hidden = false;
    });
  }

  /* Course page player controls */
  var player = $(".player");
  if (player) {
    var status = $(".js-player-status");
    var quality = $("#quality");
    var audio = $("#audio-only");
    var update = function () {
      var q = quality.value;
      status.textContent = audio.checked ? "Audio only. Uses the least data." : "Playing at " + q + ".";
    };
    quality.addEventListener("change", update);
    audio.addEventListener("change", update);
    $(".play", player).addEventListener("click", function () {
      $(".player-note", player).textContent = "Video lessons play here when this course opens.";
    });
    var dl = $(".js-download");
    if (dl) dl.addEventListener("click", function () {
      dl.textContent = "Saved for offline (demo)";
      dl.disabled = true;
    });
  }

  /* Pricing: open the teacher plans from a link like pricing.html#teachers */
  if (location.hash === "#teachers") {
    var tb = $('[data-show="plans-teachers"]');
    if (tb) tb.click();
  }

  /* Contact: preselect the topic from contact.html?topic=academy */
  var who = $("#contact-who");
  if (who) {
    var topic = new URLSearchParams(location.search).get("topic");
    if (topic === "academy") who.value = "Academy or school owner";
    if (topic === "teacher") who.value = "Teacher";
  }

  /* Teacher earnings calculator */
  var calc = $("#earn-calc");
  if (calc) {
    var rs = function (n) { return "Rs " + Math.round(n).toLocaleString("en-PK"); };
    var runCalc = function () {
      var price = Math.max(0, +$("#earn-price").value || 0);
      var students = Math.max(0, +$("#earn-students").value || 0);
      var total = price * students;
      var fee = total * 0.10;
      $(".js-earn-total", calc).textContent = rs(total);
      $(".js-earn-fee", calc).textContent = rs(fee);
      $(".js-earn-you", calc).textContent = rs(total - fee);
    };
    $$("input", calc).forEach(function (i) { i.addEventListener("input", runCalc); });
    runCalc();
  }

  /* Demo dashboard "Ask Saathi" box */
  $$(".js-ask").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = $(".js-ask-out", f.parentNode);
      if (out) {
        out.hidden = false;
        out.textContent = "Saathi answers here once it is switched on. In this demo it is not connected.";
      }
    });
  });
})();
