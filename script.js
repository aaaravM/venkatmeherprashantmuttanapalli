/* ==========================================================================
   Meher Muttanapalli — Portfolio
   Lenis smooth scroll + GSAP/ScrollTrigger + custom interactions
   ========================================================================== */

(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasGSAP && hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis smooth scroll ----------------------------------------- */
  let lenis = null;
  if (!reduced && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false,
    });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (hasST) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------- Anchor links via Lenis -------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -20, duration: 1.6 });
      else target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  /* ---------- Nav scroll + progress bar ---------------------------------- */
  const nav = document.querySelector(".nav");
  const progress = document.querySelector(".progress");
  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? (y / h) * 100 : 0;
      progress.style.width = p + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Custom cursor ---------------------------------------------- */
  const cursor = document.querySelector(".cursor");
  const dot = document.querySelector(".cursor-dot");
  const isHover = window.matchMedia("(hover: hover)").matches;
  if (cursor && dot && isHover) {
    let mx = innerWidth / 2, my = innerHeight / 2;
    let cx = mx, cy = my;
    window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
    function loop() {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    }
    loop();

    const hovTargets = "a, button, [data-magnetic], .bento-card, .ach, .tags li";
    document.querySelectorAll(hovTargets).forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });
    window.addEventListener("mousedown", () => document.body.classList.add("cursor-down"));
    window.addEventListener("mouseup",   () => document.body.classList.remove("cursor-down"));
  }

  /* ---------- Magnetic elements ------------------------------------------ */
  if (!reduced && isHover) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      const strength = 0.35;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transition = "transform 500ms cubic-bezier(.2,.7,.2,1)";
        el.style.transform = "translate(0,0)";
        setTimeout(() => (el.style.transition = ""), 520);
      });
      el.addEventListener("mouseenter", () => (el.style.transition = ""));
    });
  }

  /* ---------- Reveal observers ------------------------------------------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    document
      .querySelectorAll(".reveal-lines, .reveal-fade, [data-reveal], .role")
      .forEach((el) => io.observe(el));

    /* bento cards (no transform; only opacity, so tilt doesn't fight) */
    const bentoCards = Array.from(document.querySelectorAll(".bento-card"));
    const bentoIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = bentoCards.indexOf(entry.target);
            entry.target.style.transitionDelay = (idx * 60) + "ms";
            entry.target.classList.add("is-visible");
            bentoIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    bentoCards.forEach((el) => bentoIO.observe(el));
  } else {
    document.querySelectorAll(".reveal-lines, .reveal-fade, [data-reveal], .role, .bento-card").forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Count-up stats --------------------------------------------- */
  const counters = document.querySelectorAll(".about-stats .num[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const countIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const end = parseInt(el.dataset.count, 10);
          const dur = 1600;
          const start = performance.now();
          function step(t) {
            const p = Math.min(1, (t - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(end * eased).toString();
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          countIO.unobserve(el);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => countIO.observe(c));
  }

  /* ---------- Timeline spine pointer ------------------------------------- */
  const spine = document.querySelector(".timeline-spine");
  const pointer = document.querySelector(".timeline-pointer");
  const timeline = document.querySelector(".timeline");
  if (spine && pointer && timeline) {
    function updatePointer() {
      const rect = timeline.getBoundingClientRect();
      const wH = window.innerHeight;
      const total = rect.height;
      const passed = Math.min(Math.max(wH * 0.5 - rect.top, 0), total);
      const pct = total > 0 ? passed / total : 0;
      pointer.style.top = pct * 100 + "%";
    }
    window.addEventListener("scroll", updatePointer, { passive: true });
    window.addEventListener("resize", updatePointer);
    updatePointer();
  }

  /* ---------- Hero parallax + mesh -------------------------------------- */
  if (hasGSAP && hasST && !reduced) {
    const hero = document.querySelector(".hero");
    if (hero) {
      gsap.to(".hero .display", { yPercent: -8, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
      gsap.to(".hero .tagline", { yPercent: -16, opacity: 0.4, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
      gsap.to(".mesh", { yPercent: 12, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
    }
  }

  /* ---------- Tag stagger + ach stagger ---------------------------------- */
  if (hasGSAP && hasST && !reduced) {
    const tagsEl = document.querySelector(".tags");
    if (tagsEl) {
      gsap.from(".tags li", { opacity: 0, y: 20, duration: 0.7, ease: "power3.out",
        stagger: 0.04, scrollTrigger: { trigger: tagsEl, start: "top 80%" } });
    }
    document.querySelectorAll(".ach-grid").forEach((grid) => {
      gsap.from(grid.querySelectorAll(".ach"), {
        opacity: 0, y: 30, duration: 0.8, ease: "power3.out",
        stagger: 0.06, scrollTrigger: { trigger: grid, start: "top 80%" },
      });
    });
  }

  /* ---------- Hero rotating word ---------------------------------------- */
  const rotator = document.querySelector("[data-rotator]");
  if (rotator) {
    const words = ["trust", "explain", "audit", "rely on", "understand"];
    let i = 0;
    const inner = rotator.querySelector("span");
    function next() {
      inner.style.transition = "opacity 280ms ease, transform 380ms cubic-bezier(.2,.7,.2,1)";
      inner.style.opacity = "0";
      inner.style.transform = "translateY(-40%)";
      setTimeout(() => {
        i = (i + 1) % words.length;
        inner.textContent = words[i];
        inner.style.transition = "none";
        inner.style.transform = "translateY(40%)";
        inner.style.opacity = "0";
        requestAnimationFrame(() => {
          inner.style.transition = "opacity 380ms ease, transform 560ms cubic-bezier(.2,.7,.2,1)";
          inner.style.opacity = "1";
          inner.style.transform = "translateY(0)";
        });
      }, 380);
    }
    setInterval(next, 2400);
  }

  /* ---------- Bento mouse-tilt ------------------------------------------ */
  if (!reduced && isHover) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      let raf = null;
      let targetRX = 0, targetRY = 0;
      let rx = 0, ry = 0;
      let inside = false;

      function tickTilt() {
        rx += (targetRX - rx) * 0.16;
        ry += (targetRY - ry) * 0.16;
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
        if (inside || Math.abs(targetRX - rx) > 0.05 || Math.abs(targetRY - ry) > 0.05) {
          raf = requestAnimationFrame(tickTilt);
        } else {
          el.style.transform = "";
          raf = null;
        }
      }

      el.addEventListener("mouseenter", () => { inside = true; });
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        targetRX = (py - 0.5) * -7;
        targetRY = (px - 0.5) *  7;
        if (!raf) raf = requestAnimationFrame(tickTilt);
      });
      el.addEventListener("mouseleave", () => {
        inside = false;
        targetRX = 0; targetRY = 0;
        if (!raf) raf = requestAnimationFrame(tickTilt);
      });
    });
  }

  /* ---------- Scroll-driven wheel (Currently) --------------------------- */
  (function wheel() {
    const section = document.querySelector("[data-wheel-section]");
    const wheelEl = document.querySelector("[data-wheel]");
    const detailEl = document.querySelector("[data-detail-text]");
    if (!section || !wheelEl || !detailEl) return;

    const items = Array.from(wheelEl.querySelectorAll(".wheel-item"));
    const N = items.length;

    const details = [
      "— the latest FDA AI/ML guidance. Again. Every clause matters.",
      "— a chapter on SaMD trustworthiness for the GAMP AI Guide.",
      "— a new generation of CSV/CSA engineers. They get it faster than we did.",
      "— how LLMs change the compliance lifecycle. Slowly. Carefully.",
      "— to surgeons. They explain safety better than any spec.",
    ];

    let lastActive = -1;

    function place(rotDeg) {
      const R = wheelEl.clientWidth * 0.40;
      let bestIdx = 0, bestDist = 1000;

      for (let i = 0; i < N; i++) {
        const item = items[i];
        const angle = ((i / N) * 360 + rotDeg) % 360;
        const a = angle < 0 ? angle + 360 : angle;
        const rad = a * Math.PI / 180;
        const x = R * Math.sin(rad);
        const y = -R * Math.cos(rad);
        item.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;

        const distFromTop = Math.min(a, 360 - a);
        if (distFromTop < bestDist) { bestDist = distFromTop; bestIdx = i; }

        const t = 1 - distFromTop / 180;          /* 1 at top, 0 at bottom */
        item.style.opacity = (0.18 + t * 0.82).toFixed(3);
        const scale = 0.42 + t * 0.62;
        item.querySelector(".wheel-label").style.transform = `scale(${scale.toFixed(3)})`;
      }

      if (bestIdx !== lastActive) {
        lastActive = bestIdx;
        items.forEach((it, i) => it.classList.toggle("is-active", i === bestIdx));
        detailEl.classList.add("is-changing");
        setTimeout(() => {
          detailEl.textContent = details[bestIdx];
          detailEl.classList.remove("is-changing");
        }, 200);
      }
    }

    function update() {
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const passed = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      const progress = total > 0 ? passed / total : 0;
      /* Rotate (N-1)/N of a full turn so each item gets equal dwell at top. */
      const rotation = -progress * 360 * ((N - 1) / N);
      place(rotation);
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  })();

  /* ---------- Quote rotator with scramble transition -------------------- */
  (function quotes() {
    const block = document.querySelector("[data-quote-block]");
    const text = document.querySelector("[data-quote-text]");
    const btn = document.querySelector("[data-quote-next]");
    if (!block || !text || !btn) return;

    const list = [
      "Quality is not a checklist — it is care, made operational.",
      "On the other side of every line of code is a patient and a surgeon.",
      "Compliance is the floor. Trust is the ceiling. Engineering is the climb.",
      "A system you cannot audit is a system you cannot trust.",
      "Build the framework you wish someone had handed you.",
    ];
    let idx = 0;
    let busy = false;
    const chars = "!<>-_\\/[]{}—=+*^?#________";

    function scrambleTo(finalText, dur = 700) {
      busy = true;
      const start = performance.now();
      const orig = finalText;
      function step(t) {
        const p = Math.min(1, (t - start) / dur);
        let out = "";
        for (let i = 0; i < orig.length; i++) {
          if (i < orig.length * p) out += orig[i];
          else if (orig[i] === " ") out += " ";
          else out += chars[Math.floor(Math.random() * chars.length)];
        }
        text.textContent = out;
        if (p < 1) requestAnimationFrame(step);
        else { text.textContent = orig; busy = false; }
      }
      requestAnimationFrame(step);
    }

    btn.addEventListener("click", () => {
      if (busy) return;
      idx = (idx + 1) % list.length;
      scrambleTo(list[idx]);
    });
  })();

  /* ---------- SVG signature draw on scroll ------------------------------ */
  (function signature() {
    const path = document.querySelector(".sig-path");
    if (!path) return;
    let len;
    try { len = path.getTotalLength(); }
    catch (_) { len = 1500; }
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              path.classList.add("is-drawn");
              io.unobserve(path);
            }
          });
        },
        { threshold: 0.4 }
      );
      io.observe(path);
    } else {
      path.classList.add("is-drawn");
    }
  })();

  /* ---------- Resize: refresh ScrollTrigger ----------------------------- */
  let resizeT;
  window.addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      if (hasST) ScrollTrigger.refresh();
    }, 180);
  });

})();
