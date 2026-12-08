
(function () {
  "use strict";

  /* ---------- 1. Menu trên điện thoại ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") navLinks.classList.remove("open");
    });
  }

  /* ---------- 2. Hiệu ứng gõ chữ ở phần giới thiệu ---------- */
  var typed = document.getElementById("typed");
  if (typed) {
    var phrases = ["phản hồi người dùng", "kiểm tra dữ liệu form", "cập nhật giỏ hàng", "tạo hiệu ứng với jQuery", "lấy dữ liệu bằng AJAX"];
    var phraseIndex = 0, charIndex = phrases[0].length, deleting = true;
    var tick = function () {
      var current = phrases[phraseIndex];
      typed.textContent = current.substring(0, charIndex);
      if (deleting) {
        charIndex--;
        if (charIndex < 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; charIndex = 0; }
      } else {
        charIndex++;
        if (charIndex > phrases[phraseIndex].length) { deleting = true; setTimeout(tick, 1600); return; }
      }
      setTimeout(tick, deleting ? 35 : 70);
    };
    setTimeout(tick, 2200);
  }


  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var start = null, duration = 1200;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(target * progress) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var revealEls = document.querySelectorAll(".reveal");
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCount(entry.target); co.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count") + (el.getAttribute("data-suffix") || ""); });
  }

  /* ---------- 4. Tabs "Kiến thức đã học" ---------- */
  var tabButtons = document.querySelectorAll(".tab-btn");
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      tabButtons.forEach(function (b) { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      document.querySelectorAll(".tab-panel").forEach(function (p) { p.classList.remove("active"); });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      document.getElementById(btn.getAttribute("data-tab")).classList.add("active");
    });
  });

 
  var sections = document.querySelectorAll("section[id]");
  var menuLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  function onScroll() {
    var y = window.scrollY + 120;
    sections.forEach(function (sec) {
      if (y >= sec.offsetTop && y < sec.offsetTop + sec.offsetHeight) {
        menuLinks.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + sec.id);
        });
      }
    });
    var toTop = document.getElementById("toTop");
    if (toTop) toTop.classList.toggle("show", window.scrollY > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  var toTopBtn = document.getElementById("toTop");
  if (toTopBtn) toTopBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- 6. Ngày cập nhật ---------- */
  var updated = document.getElementById("lastUpdated");
  if (updated && document.lastModified) {
    var d = new Date(document.lastModified);
    if (!isNaN(d)) updated.textContent = d.toLocaleDateString("vi-VN");
  }
})();
