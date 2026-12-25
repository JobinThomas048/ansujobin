/* =====================================================================
   JOBIN THOMAS & ANSU RACHEL GEORGE — INTERACTION SCRIPT
   Handles:
     - Opening "two hands coming together" sequence & petal burst
     - Ambient floating golden dust & rose petals
     - Real-time countdown timer to Jan 25, 2027 · 3:00 PM IST
     - Scroll reveal animations & sticky navigation
     - Calendar (.ics) downloads & Copy-to-Clipboard
     - Gallery & Original Invitation Card Lightbox
     - LocalStorage-persisted RSVP & Blessings Wall
     - Music player synchronization
   ===================================================================== */

(function () {
  "use strict";

  const WEDDING_TARGET_ISO = "2027-01-25T15:00:00+05:30";
  const STORAGE_KEY = "jobin_ansu_wishes_v1";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const introOverlay = $("#introOverlay");
  const skipIntroBtn = $("#skipIntroBtn");
  const introSoundBtn = $("#introSoundBtn");
  const introStatus = $("#introStatus");
  const introProgressBar = $("#introProgressBar");
  const unityPetals = $("#unityPetals");
  const unitySparkles = $("#unitySparkles");
  const siteNav = $("#siteNav");
  const navAudioBtn = $("#navAudioBtn");
  const mobileMenuBtn = $("#mobileMenuBtn");
  const mobileDrawer = $("#mobileDrawer");

  const musicWidget = $("#musicWidget");
  const musicFab = $("#musicFab");
  const musicPanel = $("#musicPanel");
  const closeMusicPanel = $("#closeMusicPanel");
  const panelPlayBtn = $("#panelPlayBtn");
  const trackTitleEl = $("#trackTitle");
  const volumeSlider = $("#volumeSlider");
  const customAudioInput = $("#customAudioInput");

  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxClose = $("#lightboxClose");
  const toastEl = $("#toast");

  let toastTimer = null;
  let introTimers = [];
  let audioUnlocked = false;
  let audioStateListenerAdded = false;

  /* -----------------------------------------------------------------
     Toast feedback
     ----------------------------------------------------------------- */
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  /* -----------------------------------------------------------------
     Ambient Floating Golden Dust / Rose Petals Canvas
     ----------------------------------------------------------------- */
  function startParticleCanvas(canvasEl, options = {}) {
    if (!canvasEl) return () => {};
    const ctx = canvasEl.getContext("2d");
    const count = options.count || 28;
    const mode = options.mode || "gold";
    let rafId = null;
    let width = 0;
    let height = 0;

    function resize() {
      width = canvasEl.width = canvasEl.offsetWidth || window.innerWidth;
      height = canvasEl.height = canvasEl.offsetHeight || window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: mode === "gold" ? 1.2 + Math.random() * 2.4 : 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 0.28,
      vy: mode === "gold" ? -(0.12 + Math.random() * 0.26) : 0.22 + Math.random() * 0.32,
      alpha: 0.25 + Math.random() * 0.45,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.015,
      color: mode === "petals"
        ? ["#f3c6cc", "#f8dce0", "#f4dfc0", "#e9b5be"][Math.floor(Math.random() * 4)]
        : "#d2ab67"
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.x += p.vx + Math.sin(p.angle) * 0.14;
        p.y += p.vy;
        p.angle += p.spin;

        if (mode === "gold" && p.y < -12) { p.y = height + 12; p.x = Math.random() * width; }
        if (mode === "petals" && p.y > height + 16) { p.y = -16; p.x = Math.random() * width; }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (mode === "gold") {
          ctx.beginPath();
          ctx.arc(0, 0, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      rafId = requestAnimationFrame(draw);
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) draw();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }

  startParticleCanvas($("#introParticles"), { count: 34, mode: "gold" });
  startParticleCanvas($("#ambientCanvas"), { count: 18, mode: "petals" });
  startParticleCanvas($("#walkPetalsCanvas"), { count: 22, mode: "petals" });

  /* Walking Couple Film Controls */
  const walkCinema = $("#walkCinema");
  const walkCoupleTrack = $("#walkCoupleTrack");
  const walkToggleBtn = $("#walkToggleBtn");
  const walkToggleText = $("#walkToggleText");
  const walkReplayBtn = $("#walkReplayBtn");

  if (walkToggleBtn && walkCinema) {
    walkToggleBtn.addEventListener("click", () => {
      const paused = walkCinema.classList.toggle("is-paused");
      if (walkToggleText) walkToggleText.textContent = paused ? "Play" : "Pause";
      walkToggleBtn.setAttribute("aria-label", paused ? "Play walking animation" : "Pause walking animation");
    });
  }

  if (walkReplayBtn && walkCoupleTrack && walkCinema) {
    walkReplayBtn.addEventListener("click", () => {
      walkCinema.classList.remove("is-paused");
      if (walkToggleText) walkToggleText.textContent = "Pause";
      walkCoupleTrack.style.animation = "none";
      void walkCoupleTrack.offsetWidth;
      walkCoupleTrack.style.animation = "";
    });
  }

  /* -----------------------------------------------------------------
     Opening Intro Sequence: Automatic Two Hands Coming Together
     ----------------------------------------------------------------- */
  function clearIntroTimers() {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
  }

  function spawnUnityPetals() {
    if (!unityPetals) return;
    unityPetals.innerHTML = "";
    const colors = ["#f2c1c8", "#f7dde0", "#e6c78d", "#fff2e6", "#d99ea8", "#efd4a2"];

    for (let i = 0; i < 30; i++) {
      const el = document.createElement("span");
      el.className = "petal-burst";
      const angle = (Math.PI * 2 * i) / 30 + (Math.random() - 0.5) * 0.35;
      const dist = 120 + Math.random() * 240;
      el.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--ty", `${Math.sin(angle) * dist * 0.7}px`);
      el.style.setProperty("--rot", `${(Math.random() * 520 - 260).toFixed(0)}deg`);
      el.style.setProperty("--dur", `${(1.9 + Math.random() * 1.1).toFixed(2)}s`);
      el.style.setProperty("--delay", `${(Math.random() * 0.25).toFixed(2)}s`);
      el.style.background = colors[i % colors.length];
      unityPetals.appendChild(el);
    }
  }

  function spawnGoldSparkles() {
    if (!unitySparkles) return;
    unitySparkles.innerHTML = "";
    // Delicate starlight cluster centered over the clasped hands & bride's ring
    const spots = [
      [48, 49, 14], [52, 47, 11], [50, 54, 13], [45, 52, 10],
      [55, 53, 12], [61, 52, 15], [42, 46, 9],  [57, 45, 10],
      [49, 43, 11], [53, 58, 9],  [46, 58, 8],  [64, 49, 9]
    ];
    spots.forEach(([x, y, size], idx) => {
      const s = document.createElement("span");
      s.className = "gold-sparkle";
      s.style.setProperty("--sx", `${x}%`);
      s.style.setProperty("--sy", `${y}%`);
      s.style.setProperty("--sz", `${size}px`);
      s.style.setProperty("--dur", `${(1.4 + (idx % 4) * 0.32).toFixed(2)}s`);
      s.style.setProperty("--delay", `${(idx * 0.14).toFixed(2)}s`);
      unitySparkles.appendChild(s);
    });
  }

  function revealMainPage() {
    $$(".hero .reveal").forEach((el) => el.classList.add("is-visible"));
  }

  function finishIntroImmediately() {
    clearIntroTimers();
    introOverlay.classList.add("is-parting");
    introTimers.push(setTimeout(() => {
      introOverlay.classList.add("is-hidden");
      document.body.classList.remove("intro-active");
      revealMainPage();
    }, 600));
  }

  function tryStartMusicAutomatically() {
    if (!window.WeddingAudio) return;
    try {
      window.WeddingAudio.start();
      const ctx = window.WeddingAudio.ctx;
      if (!ctx) return;

      const syncPill = () => {
        if (ctx.state === "running") {
          audioUnlocked = true;
          if (introSoundBtn) introSoundBtn.hidden = true;
        } else if (!audioUnlocked) {
          if (introSoundBtn) introSoundBtn.hidden = false;
        }
      };

      syncPill();
      if (!audioStateListenerAdded) {
        audioStateListenerAdded = true;
        ctx.addEventListener("statechange", syncPill);
      }
    } catch {
      if (introSoundBtn) introSoundBtn.hidden = false;
    }
  }

  function unlockAudioOnGesture(e) {
    if (audioUnlocked || !window.WeddingAudio) return;
    if (e && e.target && e.target.closest && e.target.closest("#navAudioBtn, #panelPlayBtn, #musicFab, #skipIntroBtn")) {
      audioUnlocked = true;
      return;
    }
    audioUnlocked = true;
    window.WeddingAudio.start();
    if (introSoundBtn) introSoundBtn.hidden = true;
  }

  // Unlock music cleanly on the very first touch, click, or key anywhere on the page
  ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
    document.addEventListener(evt, unlockAudioOnGesture, { once: true, passive: true });
  });

  function startAutomaticOpening() {
    clearIntroTimers();
    if (unityPetals) unityPetals.innerHTML = "";
    if (unitySparkles) unitySparkles.innerHTML = "";
    if (introStatus) introStatus.textContent = "Two hands, one covenant in Christ\u2026";

    // Reset progress bar cleanly before animating
    if (introProgressBar) {
      introProgressBar.style.transition = "none";
      introProgressBar.style.width = "0%";
      void introProgressBar.offsetWidth;
      introProgressBar.style.transition = "";
    }

    introOverlay.classList.remove("is-hidden", "is-uniting", "is-clasped", "is-parting", "is-playing-intro");
    document.body.classList.add("intro-active");

    // Attempt music immediately on load
    tryStartMusicAutomatically();

    // Respect reduced motion preferences
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      introOverlay.classList.add("is-uniting", "is-clasped");
      introTimers.push(setTimeout(finishIntroImmediately, 1800));
      return;
    }

    // Begin progress bar
    requestAnimationFrame(() => introOverlay.classList.add("is-playing-intro"));

    // Step 1 (0.45s): Glide the two hands tenderly together
    introTimers.push(setTimeout(() => {
      introOverlay.classList.add("is-uniting");
    }, 450));

    // Step 2 (2.4s): Fingertips clasp — halo, sunbeams, sparkles, petals & chime
    introTimers.push(setTimeout(() => {
      introOverlay.classList.add("is-clasped");
      spawnUnityPetals();
      spawnGoldSparkles();
      if (introStatus) introStatus.textContent = "Welcome to our celebration of love";
      if (window.WeddingAudio && window.WeddingAudio.ctx && window.WeddingAudio.ctx.state === "running") {
        window.WeddingAudio.playUnityGlissando();
      }
    }, 2350));

    // Step 3 (4.8s): Softly part the veil to reveal the invitation portfolio
    introTimers.push(setTimeout(() => {
      introOverlay.classList.add("is-parting");
    }, 4850));

    // Step 4 (5.85s): Hide overlay cleanly & unlock scrolling
    introTimers.push(setTimeout(() => {
      introOverlay.classList.add("is-hidden");
      document.body.classList.remove("intro-active");
      revealMainPage();
    }, 5850));
  }

  function replayOpening() {
    window.scrollTo({ top: 0, behavior: "instant" });
    closeMobileDrawer();
    startAutomaticOpening();
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener("click", () => {
      unlockAudioOnGesture();
      finishIntroImmediately();
    });
  }
  if (introSoundBtn) {
    introSoundBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      unlockAudioOnGesture();
      if (window.WeddingAudio) window.WeddingAudio.playUnityGlissando();
    });
  }
  $$("[data-replay-intro]").forEach((btn) => btn.addEventListener("click", replayOpening));

  // Automatically launch the two-hands-coming-together sequence on page load!
  startAutomaticOpening();

  /* -----------------------------------------------------------------
     Sticky Nav & Mobile Drawer
     ----------------------------------------------------------------- */
  function closeMobileDrawer() {
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  window.addEventListener("scroll", () => {
    siteNav.classList.toggle("is-scrolled", window.scrollY > 40);
  }, { passive: true });

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = !mobileDrawer.classList.contains("is-open");
      mobileDrawer.classList.toggle("is-open", open);
      mobileDrawer.setAttribute("aria-hidden", String(!open));
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
  }
  $$(".drawer-link").forEach((link) => {
    if (!link.hasAttribute("data-replay-intro")) {
      link.addEventListener("click", closeMobileDrawer);
    }
  });

  /* -----------------------------------------------------------------
     Scroll Reveal Observer
     ----------------------------------------------------------------- */
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    $$(".reveal").forEach((el) => observer.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  /* -----------------------------------------------------------------
     Live Countdown Timer (IST: Jan 25, 2027 at 03:00 PM)
     ----------------------------------------------------------------- */
  const targetMs = new Date(WEDDING_TARGET_ISO).getTime();
  const cdDays = $("#cdDays");
  const cdHours = $("#cdHours");
  const cdMins = $("#cdMins");
  const cdSecs = $("#cdSecs");
  const countdownEl = $("#countdown");
  const countdownDone = $("#countdownDone");

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function tickCountdown() {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      if (countdownEl) countdownEl.hidden = true;
      if (countdownDone) countdownDone.hidden = false;
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    if (cdDays) cdDays.textContent = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMins) cdMins.textContent = pad(mins);
    if (cdSecs) cdSecs.textContent = pad(secs);
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* -----------------------------------------------------------------
     Music Player UI Synchronization
     ----------------------------------------------------------------- */
  if (window.WeddingAudio) {
    window.WeddingAudio.onChange((state) => {
      musicWidget.classList.toggle("is-playing", state.isPlaying);
      navAudioBtn.classList.toggle("is-playing", state.isPlaying);
      panelPlayBtn.textContent = state.isPlaying ? "Pause" : "Play";
      trackTitleEl.textContent = state.trackTitle;
      $$(".track-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.track === state.trackKey && state.trackTitle !== "Custom Song");
      });
    });

    navAudioBtn.addEventListener("click", () => {
      window.WeddingAudio.toggle();
    });

    panelPlayBtn.addEventListener("click", () => {
      window.WeddingAudio.toggle();
    });

    musicFab.addEventListener("click", () => {
      const hidden = musicPanel.hasAttribute("hidden");
      if (hidden) {
        musicPanel.removeAttribute("hidden");
        musicFab.setAttribute("aria-expanded", "true");
      } else {
        musicPanel.setAttribute("hidden", "");
        musicFab.setAttribute("aria-expanded", "false");
      }
    });

    closeMusicPanel.addEventListener("click", () => {
      musicPanel.setAttribute("hidden", "");
      musicFab.setAttribute("aria-expanded", "false");
    });

    $$(".track-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.WeddingAudio.setTrack(btn.dataset.track);
        if (!window.WeddingAudio.isPlaying) {
          window.WeddingAudio.start();
        }
      });
    });

    volumeSlider.addEventListener("input", (e) => {
      window.WeddingAudio.setVolume(e.target.value);
    });

    customAudioInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        window.WeddingAudio.loadCustomFile(file);
        showToast(`Playing: ${file.name}`);
      }
    });
  }

  /* -----------------------------------------------------------------
     Copy to Clipboard Buttons
     ----------------------------------------------------------------- */
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(text);
        showToast("Copied to clipboard!");
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = text;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
        showToast("Copied to clipboard!");
      }
    });
  });

  /* -----------------------------------------------------------------
     Calendar (.ics) Export Generator
     UTC times converted from IST (+05:30):
       Ceremony: 25 Jan 2027 15:00-17:00 IST => 09:30-11:30 UTC
       Feast:    25 Jan 2027 18:00-21:00 IST => 12:30-15:30 UTC
     ----------------------------------------------------------------- */
  function buildIcsEvent({ uid, summary, startUtc, endUtc, location, description }) {
    return [
      "BEGIN:VEVENT",
      `UID:${uid}`,
      "DTSTAMP:20261225T160000Z",
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      `SUMMARY:${summary}`,
      `LOCATION:${location}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT"
    ].join("\r\n");
  }

  function downloadIcs(kind) {
    const ceremony = buildIcsEvent({
      uid: "jobin-ansu-ceremony-2027@wedding",
      summary: "Wedding Ceremony — Jobin Thomas & Ansu Rachel George",
      startUtc: "20270125T093000Z",
      endUtc: "20270125T113000Z",
      location: "St. Mary's Orthodox Syrian Church, Pathircode, Malappuram, Kerala",
      description: "Colossians 3:14 — Holy Matrimony of Jobin Thomas & Ansu Rachel George at 03:00 PM IST."
    });

    const feast = buildIcsEvent({
      uid: "jobin-ansu-feast-2027@wedding",
      summary: "Wedding Feast — Jobin Thomas & Ansu Rachel George",
      startUtc: "20270125T123000Z",
      endUtc: "20270125T153000Z",
      location: "Anex Auditorium, Melattur, Malappuram, Kerala",
      description: "Followed by wedding feast at Anex Auditorium, Melattur at 06:00 PM IST."
    });

    let body = "";
    let filename = "jobin-ansu-wedding.ics";
    if (kind === "ceremony") {
      body = ceremony;
      filename = "jobin-ansu-wedding-ceremony.ics";
    } else if (kind === "feast") {
      body = feast;
      filename = "jobin-ansu-wedding-feast.ics";
    } else {
      body = `${ceremony}\r\n${feast}`;
    }

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Jobin and Ansu Wedding//EN",
      "CALSCALE:GREGORIAN",
      body,
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Calendar invite downloaded!");
  }

  $$("[data-ics]").forEach((btn) => {
    btn.addEventListener("click", () => downloadIcs(btn.getAttribute("data-ics")));
  });

  /* -----------------------------------------------------------------
     Gallery & Original Invitation Card Lightbox
     ----------------------------------------------------------------- */
  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Wedding artwork";
    lightboxCaption.textContent = caption || "";
    lightbox.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.setAttribute("hidden", "");
    lightboxImg.src = "";
    if (!document.body.classList.contains("intro-active")) {
      document.body.style.overflow = "";
    }
  }

  $$("[data-lightbox-src]").forEach((tile) => {
    tile.addEventListener("click", () => {
      openLightbox(tile.dataset.lightboxSrc, tile.dataset.lightboxTitle);
    });
  });

  $$("[data-view-card]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox("assets/original-invitation.jpg", "Original Wedding Invitation Card — Jobin Thomas & Ansu Rachel George");
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hasAttribute("hidden")) {
      closeLightbox();
    }
  });

  /* -----------------------------------------------------------------
     RSVP & Blessings Wall -> Send Directly via WhatsApp (+91 7736931582)
     ----------------------------------------------------------------- */
  const WHATSAPP_NUMBER = "917736931582";
  const wishForm = $("#wishForm");
  const wishesList = $("#wishesList");
  const wishesCount = $("#wishesCount");

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors silently
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  function renderWishes() {
    const wishes = loadWishes();
    wishesCount.textContent = `${wishes.length} ${wishes.length === 1 ? "note" : "notes"}`;

    if (wishes.length === 0) {
      wishesList.innerHTML = `
        <div class="wishes-empty">
          &ldquo;Your presence will make our celebration more joyful and blessed.&rdquo;<br />
          <small>Be the first to leave a prayer or wish for Jobin &amp; Ansu.</small>
        </div>
      `;
      return;
    }

    wishesList.innerHTML = wishes
      .map((w) => {
        const isAttending = w.attendance === "Attending";
        const badgeCls = isAttending ? "wish-card__badge" : "wish-card__badge wish-card__badge--pray";
        const badgeTxt = isAttending ? `Attending · ${escapeHtml(w.guests)}` : "Sending Prayers";
        return `
          <article class="wish-card">
            <div class="wish-card__top">
              <strong class="wish-card__author">${escapeHtml(w.name)}</strong>
              <span class="${badgeCls}">${badgeTxt}</span>
            </div>
            <p class="wish-card__text">&ldquo;${escapeHtml(w.message)}&rdquo;</p>
            <div class="wish-card__foot">
              <span>${escapeHtml(w.date)}</span>
              <button type="button" class="wish-delete" data-delete-wish="${escapeHtml(w.id)}">Remove</button>
            </div>
          </article>
        `;
      })
      .join("");

    $$("[data-delete-wish]", wishesList).forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteWish;
        const next = loadWishes().filter((item) => item.id !== id);
        saveWishes(next);
        renderWishes();
        showToast("Note removed.");
      });
    });
  }

  renderWishes();

  if (wishForm) {
    wishForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = $("#guestName");
      const msgInput = $("#guestMessage");
      const guestsInput = $("#guestCount");
      const attInput = wishForm.querySelector('input[name="attendance"]:checked');

      const name = nameInput.value.trim();
      const message = msgInput.value.trim();
      if (!name || !message) {
        showToast("Please add your name and a blessing message.");
        return;
      }

      const guests = guestsInput.value;
      const attendance = attInput ? attInput.value : "Attending";

      // Save a local copy to the Blessings Wall
      const wishes = loadWishes();
      wishes.unshift({
        id: String(Date.now()),
        name,
        message,
        guests,
        attendance,
        date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
      });
      saveWishes(wishes);
      renderWishes();

      // Build formatted WhatsApp message and open directly to +91 7736931582
      const statusText = attendance === "Attending"
        ? `Joyfully Attending (${guests} ${guests === "1" ? "Guest" : "Guests"})`
        : "Sending Prayers & Blessings";

      const waText = [
        "Wedding Wishes for Jobin & Ansu (25 Jan 2027)",
        "--------------------------------",
        `From: ${name}`,
        `Attendance: ${statusText}`,
        "",
        `"${message}"`,
        "",
        "May God bless your marriage! - Colossians 3:14"
      ].join("\n");

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      wishForm.reset();
      showToast("Opening WhatsApp to send your blessing!");
    });
  }
})();
