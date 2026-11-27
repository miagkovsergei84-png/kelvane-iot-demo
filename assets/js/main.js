/* Kelvane demo site: small, dependency-free behaviours.
   Every feature checks for its markup first, so one file serves all pages. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.documentElement;

  /* ---------- Header: shadow once the page scrolls ---------- */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var desktop = window.matchMedia("(min-width: 960px)");
    var label = toggle.querySelector(".nav-toggle__label");

    var setOpen = function (open, returnFocus) {
      toggle.setAttribute("aria-expanded", String(open));
      root.classList.toggle("nav-open", open);
      if (label) label.textContent = open ? "Close" : "Menu";
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      } else if (returnFocus) {
        toggle.focus();
      }
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true", true);
    });

    // Escape closes the menu; Tab cycles between the toggle and the menu links.
    document.addEventListener("keydown", function (event) {
      if (!root.classList.contains("nav-open")) return;
      if (event.key === "Escape") {
        setOpen(false, true);
        return;
      }
      if (event.key !== "Tab") return;
      var links = nav.querySelectorAll("a");
      var last = links[links.length - 1];
      if (event.shiftKey && document.activeElement === toggle) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        toggle.focus();
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false, false);
    });

    var onBreakpoint = function (event) {
      if (event.matches) setOpen(false, false);
    };
    if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint);
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Vibration trace (canvas) ----------
     Velocity waveform of a pump bearing with an outer-race defect:
     1x running speed, a little 2x, and decaying impacts at BPFO (4.2x). */
  var traceCanvas = document.querySelector("[data-trace]");
  if (traceCanvas && traceCanvas.getContext) {
    var ctx = traceCanvas.getContext("2d");
    var styles = getComputedStyle(traceCanvas);
    var traceColor = (styles.getPropertyValue("--trace") || "#93aaff").trim();
    var width = 0;
    var height = 0;
    var phase = 0;
    var running = false;
    var visible = true;
    var lastTime = 0;
    var CYCLES = 3.2; // running-speed cycles across the window
    var BPFO = 4.2;

    var hash = function (n) {
      var x = Math.sin(n * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };

    var sample = function (t) {
      var base = 0.5 * Math.sin(2 * Math.PI * t) + 0.16 * Math.sin(4 * Math.PI * t + 1.1);
      var u = (t * BPFO) % 1;
      var strength = 0.75 + 0.25 * Math.sin(2 * Math.PI * t * 0.5);
      var impact = Math.exp(-u * 7) * Math.sin(2 * Math.PI * u * 9) * 0.55 * strength;
      var noise = (hash(Math.floor(t * 260)) - 0.5) * 0.08;
      return base + impact + noise;
    };

    var resize = function () {
      var rect = traceCanvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      traceCanvas.width = Math.max(1, Math.round(width * dpr));
      traceCanvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    var draw = function () {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      // faint grid: 8 vertical divisions, centre line
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var i = 1; i < 8; i++) {
        var gx = Math.round((width / 8) * i) + 0.5;
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
      }
      ctx.moveTo(0, Math.round(height / 2) + 0.5);
      ctx.lineTo(width, Math.round(height / 2) + 0.5);
      ctx.stroke();

      var mid = height / 2;
      var amp = height * 0.36;
      ctx.beginPath();
      for (var x = 0; x <= width; x += 1) {
        var t = (x / width) * CYCLES + phase;
        var y = mid - sample(t) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = traceColor;
      ctx.lineJoin = "round";
      ctx.stroke();

      // emphasised live endpoint
      var endY = mid - sample(CYCLES + phase) * amp;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(width - 3, endY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    };

    var frame = function (time) {
      if (!running) return;
      var dt = lastTime ? Math.min(time - lastTime, 64) : 16;
      lastTime = time;
      phase += dt * 0.00022;
      draw();
      window.requestAnimationFrame(frame);
    };

    var start = function () {
      if (running || reduceMotion.matches || !visible || document.hidden) return;
      running = true;
      lastTime = 0;
      window.requestAnimationFrame(frame);
    };

    var stop = function () {
      running = false;
    };

    if ("ResizeObserver" in window) {
      new ResizeObserver(resize).observe(traceCanvas);
    } else {
      window.addEventListener("resize", resize);
    }
    resize();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      }).observe(traceCanvas);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });

    var onMotionChange = function () {
      if (reduceMotion.matches) {
        stop();
        draw();
      } else {
        start();
      }
    };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onMotionChange);
    start();
  }

  /* ---------- Simulated live readings ----------
     <span data-live="3.6" data-jitter="0.12" data-decimals="1"> wanders around its base value.
     [data-live-gauge] mirrors the value of the reading named in its attribute. */
  var liveEls = Array.prototype.slice.call(document.querySelectorAll("[data-live]"));
  if (liveEls.length) {
    var tick = function () {
      if (reduceMotion.matches || document.hidden) return;
      liveEls.forEach(function (el) {
        var base = parseFloat(el.getAttribute("data-live"));
        var jitter = parseFloat(el.getAttribute("data-jitter") || "0.1");
        var decimals = parseInt(el.getAttribute("data-decimals") || "1", 10);
        var value = base + (Math.random() * 2 - 1) * jitter;
        el.textContent = value.toFixed(decimals);
        var id = el.getAttribute("data-live-id");
        if (id) {
          document.querySelectorAll('[data-live-gauge="' + id + '"]').forEach(function (gauge) {
            gauge.style.setProperty("--value", value.toFixed(2));
          });
        }
      });
    };
    window.setInterval(tick, 2200);
  }

  /* ---------- Solutions sub-navigation: highlight the section in view ---------- */
  var subnav = document.querySelector("[data-subnav]");
  if (subnav && "IntersectionObserver" in window) {
    var links = Array.prototype.slice.call(subnav.querySelectorAll('a[href^="#"]'));
    var sections = links
      .map(function (link) {
        return document.getElementById(link.getAttribute("href").slice(1));
      })
      .filter(Boolean);

    var setActive = function (id) {
      links.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + id;
        if (active) {
          link.setAttribute("aria-current", "true");
          var list = link.closest("ul");
          if (list && list.scrollWidth > list.clientWidth) {
            var left = link.offsetLeft - 16;
            list.scrollTo({ left: left, behavior: reduceMotion.matches ? "auto" : "smooth" });
          }
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ---------- Contact form: client-side validation and success state ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var successPanel = document.getElementById("form-success");
    var statusBox = document.getElementById("form-status");
    var submitBtn = form.querySelector('[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.querySelector(".btn__label") : null;
    var attempted = false;

    // Pre-select the topic from links such as contact.html?topic=pilot
    try {
      var params = new URLSearchParams(window.location.search);
      var topic = params.get("topic");
      var topicSelect = document.getElementById("topic");
      if (topic && topicSelect && topicSelect.querySelector('option[value="' + topic.replace(/[^a-z-]/gi, "") + '"]')) {
        topicSelect.value = topic;
      }
    } catch (e) {
      /* URLSearchParams unsupported: keep the default topic */
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var phonePattern = /^[+()\d\s.-]{7,20}$/;

    var rules = {
      name: function (v) {
        if (!v) return "Enter your full name.";
        if (v.length < 2) return "Name needs at least 2 characters.";
        return "";
      },
      email: function (v) {
        if (!v) return "Enter your work email so we can reply.";
        if (!emailPattern.test(v)) return "Enter an email address in the format name@company.com.";
        return "";
      },
      company: function (v) {
        return v ? "" : "Enter your company or plant name.";
      },
      phone: function (v) {
        if (!v) return "";
        var digits = v.replace(/\D/g, "");
        if (!phonePattern.test(v) || digits.length < 7) return "Enter a phone number with country code, for example +31 40 123 4567.";
        return "";
      },
      industry: function (v) {
        return v ? "" : "Choose the industry closest to your plant.";
      },
      message: function (v) {
        if (!v) return "Tell us which assets or problems you want to discuss.";
        if (v.length < 20) return "Add a little more detail: at least 20 characters (" + v.length + " so far).";
        return "";
      },
      consent: function (v, el) {
        return el.checked ? "" : "Tick the box so we may use your details to reply.";
      }
    };

    var labelFor = {
      name: "Full name",
      email: "Work email",
      company: "Company",
      phone: "Phone",
      industry: "Industry",
      message: "Message",
      consent: "Consent"
    };

    var validateField = function (name) {
      var el = form.elements[name];
      if (!el) return "";
      var value = typeof el.value === "string" ? el.value.trim() : "";
      var message = rules[name](value, el);
      var field = el.closest(".field") || el.closest(".consent-field");
      var errorEl = document.getElementById(name + "-error");
      if (errorEl) errorEl.textContent = message;
      if (field) field.classList.toggle("has-error", Boolean(message));
      if (message) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
      return message;
    };

    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      if (!el) return;
      el.addEventListener("blur", function () {
        if (attempted || el.value) validateField(name);
      });
      el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", function () {
        if (attempted || el.getAttribute("aria-invalid") === "true") validateField(name);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      attempted = true;

      var failed = Object.keys(rules).filter(function (name) {
        return validateField(name) !== "";
      });

      if (failed.length) {
        statusBox.textContent =
          (failed.length === 1 ? "1 field needs attention: " : failed.length + " fields need attention: ") +
          failed
            .map(function (n) {
              return labelFor[n];
            })
            .join(", ") +
          ".";
        form.elements[failed[0]].focus();
        return;
      }

      statusBox.textContent = "";
      submitBtn.setAttribute("aria-busy", "true");
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending…";

      // No backend in this demo: simulate a short network round-trip.
      window.setTimeout(function () {
        var firstName = form.elements.name.value.trim().split(/\s+/)[0];
        var ref = "KLV-" + String(Math.floor(10000 + Math.random() * 89999));
        document.getElementById("success-name").textContent = firstName;
        document.getElementById("success-ref").textContent = ref;
        document.getElementById("success-email").textContent = form.elements.email.value.trim();

        form.closest("[data-form-wrap]").hidden = true;
        successPanel.hidden = false;
        successPanel.focus();

        submitBtn.removeAttribute("aria-busy");
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Send request";
      }, 900);
    });

    var again = document.getElementById("form-again");
    if (again) {
      again.addEventListener("click", function () {
        form.reset();
        attempted = false;
        Object.keys(rules).forEach(function (name) {
          var el = form.elements[name];
          var errorEl = document.getElementById(name + "-error");
          if (errorEl) errorEl.textContent = "";
          if (el) el.removeAttribute("aria-invalid");
          var field = el && (el.closest(".field") || el.closest(".consent-field"));
          if (field) field.classList.remove("has-error");
        });
        successPanel.hidden = true;
        form.closest("[data-form-wrap]").hidden = false;
        form.elements.name.focus();
      });
    }
  }
})();
