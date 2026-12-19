/* =========================================================
   HANZ_ZKA PORTFOLIO — script.js (Vanilla JS)
   Isi:
   1.  Helper & data
   2.  Tema (dark / light) + warna tema
   3.  Navbar mobile
   4.  Typing animation
   5.  Scroll: progress, scroll-spy, back to top
   6.  Scroll reveal
   7.  Project filter
   8.  Modal project (video / gambar / link)
   9.  Lightbox galeri
   10. Galeri: tampilkan semua
   11. Form kontak
   12. Keyboard global & init
========================================================= */
(() => {
  "use strict";

  /* =======================================================
     1. HELPER & DATA
  ======================================================= */
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Buat elemen DOM dengan aman (tanpa innerHTML)
  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (value === false || value == null) return;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else node.setAttribute(key, value === true ? "" : value);
    });
    children.forEach((child) => node.append(child));
    return node;
  };

  // Kunci scroll halaman (dipakai modal & lightbox)
  let lockCount = 0;
  const lockScroll = (on) => {
    lockCount = Math.max(0, lockCount + (on ? 1 : -1));
    root.classList.toggle("no-scroll", lockCount > 0);
  };

  // Jebakan fokus untuk dialog
  const FOCUSABLE = 'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';
  const trapFocus = (container, event) => {
    const nodes = $$(FOCUSABLE, container).filter((n) => n.getClientRects().length > 0);
    if (!nodes.length) {
      event.preventDefault();
      container.focus();
      return;
    }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === container)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !container.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  };

  // Data video & project untuk modal
  const yt = (id, title) => ({ provider: "youtube", id, title });
  const drive = (id, title) => ({ provider: "drive", id, title });

  const MODALS = {
    arab: {
      kind: "videos",
      title: "Video Bahasa Arab",
      desc: "Kumpulan video project Bahasa Arab",
      videos: [
        yt("J6_fxs3FvrQ", "Video Bahasa Arab 1"),
        yt("eOuIkGIICe0", "Video Bahasa Arab 2"),
        yt("VaA2WAYFqMk", "Video Bahasa Arab 3"),
        yt("1nJwRnFr2Bk", "Video Bahasa Arab 4"),
        yt("Vj4MPw43lNo", "Video Bahasa Arab 5"),
        yt("0ObrIiSNQi8", "Video Bahasa Arab 6"),
      ],
    },

    inggris: {
      kind: "videos",
      title: "Video Bahasa Inggris",
      desc: "Kumpulan video project Bahasa Inggris",
      videos: [
        drive("1s5vge1HX2-EwVo_Z5Qq1ZXNEHiSTbewY", "Video Bahasa Inggris 1"),
        drive("12efAIuX_P0xdel9eu3cLMdj5OqwU4EKC", "Video Bahasa Inggris 2"),
        drive("1dzjdTsyqROronb0OoY8hauWv12JaOANg", "Video Bahasa Inggris 3"),
        drive("1b3Fy7gVuM1Urk7rUN_Wxn0YmIugGl5C2", "Video Bahasa Inggris 4"),
        drive("1IGQat5i9pXl9hBJqjAP5PADBrxINOSR0", "Video Bahasa Inggris 5"),
        drive("1HRXx5EYuLRhrslRDP1zeiH8lFMmPa1Rq", "Video Bahasa Inggris 6"),
        drive("1UkZgJ9xuaOG-612Qabvx1QP6Wz3F6GGi", "Video Bahasa Inggris 7"),
      ],
    },

    aqidatuna: {
      kind: "videos",
      title: "Aqidatuna",
      desc: "Kumpulan video project Aqidatuna",
      videos: [], // Tambahkan video di sini
    },
    fathul: {
      kind: "videos",
      title: "Fathul Ali",
      desc: "Kumpulan video project Fathul Ali",
      videos: [
        drive("1BcYeGnOhwizK2SrTk2DPcVhrD_Nnq7ie", "Video Fathul Ali 1"),
        drive("1dqsQ8fP8L2K6K59yTTN7qpLZtPtNWXsz", "Video Fathul Ali 2"),
        drive("1j0HusDeIn-npWic-PE5oTzZFlOLU77LO", "Video Fathul Ali 3"),
      ],
    },
    nabiyuna: {
      kind: "videos",
      title: "Nabiyuna",
      desc: "Kumpulan video project Nabiyuna",
      videos: [
        drive("1EeOQY6aLhtG4_QcYZdLoeLhRqTo7bbAe", "Video Nabiyuna 1"),
        drive("1yMWmCq_5nhXnl1gITZlUp0ZPqEqmaN-9", "Video Nabiyuna 2"),
        drive("1vbAI_UcG1q2VoJKNik1Ba-rMJgAPYkt4", "Video Nabiyuna 3"),
        drive("1BjTHFDLZ9kehe-uQ86LVpRFb8Q0YnNc3", "Video juz 28"), // video baru
        drive("1n5Rr5JjK0vNO-mFNh-Vywj6DF_tCvETQ", "Video Juz 29"),
      ],
    },
    it: {
      kind: "link",
      title: "Project IT",
      desc: "Lihat project IT saya secara langsung.",
      url: "https://hanifazka.pythonanywhere.com/",
      label: "Lihat Project",
    },
    poster: {
      kind: "image",
      title: "Poster Tahajji",
      desc: "Ini adalah foto poster tahajji qaidah samiriyah.",
      alt: "Poster tahajji qaidah samiriyah",
    },

    "sertifikat-web": {
      kind: "image",
      title: "Sertifikat Dasar Web Development",
      desc: "Sertifikat Mahir.dev Academy atas nama Hanif Azka.",
      alt: "Sertifikat Dasar Web Development Hanif Azka",
    },

    // Untuk kartu "Sertifikat" (data-open="sertifikat")
    sertifikat: {
      kind: "image",
      title: "Sertifikat",
      desc: "Ini adalah foto sertifikat saya.",
      alt: "Sertifikat Hanif Azka",
    },
  };

  /* =======================================================
     2. TEMA (DARK / LIGHT)
  ======================================================= */
  const themeToggle = $("#themeToggle");
  const themeMeta = $('meta[name="theme-color"]');

  const applyTheme = (theme, save) => {
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-label", isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
    themeToggle.setAttribute("aria-pressed", String(!isDark));
    if (themeMeta) themeMeta.setAttribute("content", isDark ? "#050912" : "#f7fafd");
    if (save) {
      try {
        localStorage.setItem("theme", theme);
      } catch (e) {
        /* penyimpanan diblokir — abaikan */
      }
    }
  };

  themeToggle.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
  });
  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark", false);

  /* ---------- WARNA TEMA ---------- */
  const colorDots = $$(".color-picker button");

  const applyAccent = (color, save) => {
    root.setAttribute("data-accent", color);
    colorDots.forEach((dot) => {
      const on = dot.dataset.color === color;
      dot.classList.toggle("active", on);
      dot.setAttribute("aria-pressed", String(on));
    });
    if (save) {
      try {
        localStorage.setItem("accent", color);
      } catch (e) {
        /* penyimpanan diblokir — abaikan */
      }
    }
  };

  if (colorDots.length) {
    colorDots.forEach((dot) => {
      dot.addEventListener("click", () => applyAccent(dot.dataset.color, true));
    });

    let savedAccent = null;
    try {
      savedAccent = localStorage.getItem("accent");
    } catch (e) {
      /* abaikan */
    }
    const known = colorDots.some((dot) => dot.dataset.color === savedAccent);
    applyAccent(known ? savedAccent : colorDots[0].dataset.color, false);
  }

  /* =======================================================
     3. NAVBAR MOBILE
  ======================================================= */
  const navbar = $("#navbar");
  const navLinks = $("#navLinks");
  const hamburger = $("#hamburger");

  const setMenu = (open) => {
    navLinks.classList.toggle("is-open", open);
    hamburger.classList.toggle("is-open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  };

  hamburger.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
  navLinks.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (navLinks.classList.contains("is-open") && !e.target.closest("#navbar")) setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) setMenu(false);
  });

  /* =======================================================
     4. TYPING ANIMATION
  ======================================================= */
  const typingEl = $("#typing");
  const roles = ["Programmer", "Web Developer", "UI Designer"];

  if (typingEl && !reducedMotion) {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const word = roles[roleIndex];
      typingEl.textContent = word.slice(0, charIndex);
      if (!deleting) {
        if (charIndex < word.length) {
          charIndex++;
          setTimeout(tick, 85);
        } else {
          deleting = true;
          setTimeout(tick, 1500);
        }
        return;
      }
      if (charIndex > 0) {
        charIndex--;
        setTimeout(tick, 40);
      } else {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, 300);
      }
    };
    tick();
  }

  /* =======================================================
     5. SCROLL: PROGRESS, SCROLL-SPY, BACK TO TOP
  ======================================================= */
  const progressBar = $("#scrollProgress");
  const toTop = $("#toTop");
  const ringFg = $(".ring-fg", toTop);
  const sections = $$("main section[id]");
  const navAnchors = $$("a", navLinks);
  const RING_LENGTH = 2 * Math.PI * 20;
  let ticking = false;

  ringFg.style.strokeDasharray = String(RING_LENGTH);

  const updateOnScroll = () => {
    ticking = false;
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, y / max) : 0;

    progressBar.style.transform = `scaleX(${progress})`;
    ringFg.style.strokeDashoffset = String(RING_LENGTH * (1 - progress));
    navbar.classList.toggle("is-scrolled", y > 8);
    toTop.classList.toggle("is-visible", y > 480);

    let current = sections[0].id;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
    });
    if (max - y < 4) current = sections[sections.length - 1].id;

    navAnchors.forEach((a) => {
      const on = a.getAttribute("href") === `#${current}`;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateOnScroll);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });
  updateOnScroll();

  /* =======================================================
     6. SCROLL REVEAL
  ======================================================= */
  const initReveal = () => {
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    const targets = $$(
      ".section-head, .about-text, .about-photo, .skill-card, .filters, .project-card, .g-item, .gallery-more, .contact-card"
    );

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          const delay = order++ * 70;
          target.style.transitionDelay = `${delay}ms`;
          target.classList.add("is-visible");
          observer.unobserve(target);
          // Setelah selesai, kembalikan transisi normal (agar efek hover tidak ikut tertunda)
          setTimeout(() => {
            target.classList.remove("reveal", "is-visible");
            target.style.removeProperty("transition-delay");
          }, 900 + delay);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((target) => {
      target.classList.add("reveal");
      observer.observe(target);
    });
  };

  /* =======================================================
     7. PROJECT FILTER
  ======================================================= */
  const chips = $$(".chip");
  const projectCards = $$("#projectGrid [data-category]");
  const emptyState = $("#emptyState");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;

      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });

      let shown = 0;
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.hidden = !match;
        if (!match) return;

        card.classList.remove("reveal", "is-visible", "pop");
        if (!reducedMotion) {
          void card.offsetWidth; // restart animasi
          card.style.animationDelay = `${Math.min(shown, 8) * 50}ms`;
          card.classList.add("pop");
        }
        shown++;
      });
      emptyState.hidden = shown > 0;
    });
  });

  /* =======================================================
     8. MODAL PROJECT
  ======================================================= */
  const modal = $("#modal");
  const modalDialog = $("#modalDialog");
  const modalTitle = $("#modalTitle");
  const modalDesc = $("#modalDesc");
  const modalBody = $("#modalBody");
  let modalTrigger = null;

  const buildVideoCard = (video) => {
    const frame = el("div", { class: "video-frame" });
    const thumb = el("button", {
      class: video.provider === "drive" ? "video-thumb is-drive" : "video-thumb",
      type: "button",
      "aria-label": `Putar ${video.title}`,
    });

    if (video.provider === "youtube") {
      thumb.append(el("img", { src: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`, alt: "", loading: "lazy" }));
    } else {
      thumb.append(el("span", { class: "thumb-note", text: "Video dari Google Drive" }));
    }
    thumb.append(el("span", { class: "play-badge", "aria-hidden": "true" }));

    // Video baru dimuat saat diklik (hemat kuota & lebih cepat)
    thumb.addEventListener("click", () => {
      const src =
        video.provider === "youtube"
          ? `https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`
          : `https://drive.google.com/file/d/${video.id}/preview`;
      const iframe = el("iframe", {
        src,
        title: video.title,
        allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
        allowfullscreen: true,
        referrerpolicy: "strict-origin-when-cross-origin",
      });
      frame.replaceChildren(iframe);
    });

    frame.append(thumb);
    return el("figure", { class: "video-card" }, [frame, el("figcaption", { text: video.title })]);
  };

  const buildModalBody = (data, trigger) => {
    if (data.kind === "videos") {
      if (!data.videos.length) {
        return el("p", { class: "modal-empty", text: "Video untuk project ini akan segera hadir." });
      }
      return el("div", { class: "modal-videos" }, data.videos.map(buildVideoCard));
    }
    if (data.kind === "link") {
      return el("div", { class: "modal-link" }, [
        el("a", {
          class: "btn btn-primary",
          href: data.url,
          target: "_blank",
          rel: "noopener noreferrer",
          text: `${data.label} ↗`,
        }),
      ]);
    }
    // kind === "image": ambil gambar dari thumbnail card agar path tidak ditulis dua kali
    const source = trigger && $("img", trigger);
    return el("img", { class: "modal-image", src: source ? source.getAttribute("src") : "", alt: data.alt });
  };

  const openModal = (key, trigger) => {
    const data = MODALS[key];
    if (!data) return;
    modalTrigger = trigger || document.activeElement;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc || "";
    modalBody.replaceChildren(buildModalBody(data, trigger));
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    lockScroll(true);
    modalDialog.scrollTop = 0;
    modalDialog.focus();
  };

  const closeModal = () => {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    modalBody.replaceChildren(); // hentikan video yang sedang diputar
    lockScroll(false);
    if (modalTrigger && typeof modalTrigger.focus === "function") modalTrigger.focus();
  };

  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open]");
    if (opener) {
      openModal(opener.dataset.open, opener);
      return;
    }
    if (e.target.closest("[data-close]") && modal.contains(e.target)) closeModal();
  });

  /* =======================================================
     9. LIGHTBOX GALERI
  ======================================================= */
  const galleryGrid = $("#galleryGrid");
  const lightbox = $("#lightbox");
  const lbStage = $("#lbStage");
  const lbCaption = $("#lbCaption");
  const lbCount = $("#lbCount");
  const lbClose = $("#lbClose");
  let lbItems = [];
  let lbIndex = 0;
  let lbTrigger = null;

  const renderLightbox = () => {
    const item = lbItems[lbIndex];
    const src = item.dataset.src;
    const caption = ($("figcaption", item) || {}).textContent || "";
    const media =
      item.dataset.type === "video"
        ? el("video", { class: "lb-media", src, controls: true, autoplay: true, playsinline: true, preload: "auto" })
        : el("img", { class: "lb-media", src, alt: caption.trim() });

    lbStage.replaceChildren(media);
    lbCaption.textContent = caption.trim();
    lbCount.textContent = `${lbIndex + 1} / ${lbItems.length}`;

    // Preload foto di kiri & kanan agar perpindahan terasa instan
    [-1, 1].forEach((step) => {
      const neighbour = lbItems[(lbIndex + step + lbItems.length) % lbItems.length];
      if (neighbour.dataset.type === "image") new Image().src = neighbour.dataset.src;
    });
  };

  const stepLightbox = (step) => {
    lbIndex = (lbIndex + step + lbItems.length) % lbItems.length;
    renderLightbox();
  };

  const openLightbox = (item) => {
    lbItems = $$(".g-item", galleryGrid).filter((n) => n.getClientRects().length > 0);
    lbIndex = Math.max(0, lbItems.indexOf(item));
    lbTrigger = document.activeElement;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lockScroll(true);
    renderLightbox();
    lbClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lbStage.replaceChildren(); // hentikan video
    lockScroll(false);
    if (lbTrigger && typeof lbTrigger.focus === "function") lbTrigger.focus();
  };

  galleryGrid.addEventListener("click", (e) => {
    const button = e.target.closest(".g-btn");
    if (button) openLightbox(button.closest(".g-item"));
  });
  $("#lbPrev").addEventListener("click", () => stepLightbox(-1));
  $("#lbNext").addEventListener("click", () => stepLightbox(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target.closest("[data-lb-close]")) closeLightbox();
  });

  // Geser (swipe) di layar sentuh
  let touchX = null;
  let touchY = null;
  lbStage.addEventListener(
    "touchstart",
    (e) => {
      touchX = e.changedTouches[0].clientX;
      touchY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );
  lbStage.addEventListener(
    "touchend",
    (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;
      touchX = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) stepLightbox(dx < 0 ? 1 : -1);
    },
    { passive: true }
  );

  /* =======================================================
     10. GALERI: BUKA & TUTUP
  ======================================================= */
  const galleryToggle = $("#galleryToggle");
  const totalGallery = $$(".g-item", galleryGrid).length;

  galleryToggle.addEventListener("click", () => {
    // Cek apakah galeri sedang tertutup
    const sedangTertutup = galleryGrid.hidden;

    if (sedangTertutup) {
      // Buka galeri
      galleryGrid.hidden = false;
      galleryGrid.classList.remove("is-collapsed");

      galleryToggle.textContent = "Tutup Galeri";
      galleryToggle.setAttribute("aria-expanded", "true");
    } else {
      // Tutup galeri
      galleryGrid.hidden = true;

      galleryToggle.textContent = `Tampilkan semua (${totalGallery})`;
      galleryToggle.setAttribute("aria-expanded", "false");

      $("#gallery").scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  });

  /* =======================================================
     11. FORM KONTAK (dikirim lewat WhatsApp)
  ======================================================= */
  const form = $("#contactForm");
  const fields = { name: $("#formName"), email: $("#formEmail"), message: $("#formMessage") };
  const formStatus = $("#formStatus");

  const validators = {
    name: (v) => (v.trim().length >= 2 ? "" : "Nama minimal 2 karakter."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Masukkan alamat email yang valid."),
    message: (v) => (v.trim().length >= 10 ? "" : "Pesan minimal 10 karakter."),
  };

  const setError = (key, message) => {
    $(`#err-${key}`).textContent = message;
    fields[key].setAttribute("aria-invalid", message ? "true" : "false");
  };

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener("input", () => {
      if (fields[key].getAttribute("aria-invalid") === "true") setError(key, validators[key](fields[key].value));
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formStatus.className = "form-status";
    formStatus.replaceChildren();

    let firstInvalid = null;
    Object.keys(fields).forEach((key) => {
      const message = validators[key](fields[key].value);
      setError(key, message);
      if (message && !firstInvalid) firstInvalid = fields[key];
    });

    if (firstInvalid) {
      formStatus.classList.add("is-error");
      formStatus.textContent = "Periksa kembali isian yang ditandai.";
      firstInvalid.focus();
      return;
    }

    const url = new URL($("[data-wa]").href);
    url.searchParams.set(
      "text",
      `Halo Hanif, saya ${fields.name.value.trim()} (${fields.email.value.trim()}).\n\n${fields.message.value.trim()}`
    );

    const win = window.open(url.toString(), "_blank");
    if (win) win.opener = null;

    formStatus.classList.add("is-success");
    formStatus.append("Terima kasih! WhatsApp akan terbuka untuk mengirim pesanmu. ");
    if (!win) {
      formStatus.append(
        el("a", { href: url.toString(), target: "_blank", rel: "noopener noreferrer", text: "Klik di sini jika tidak terbuka." })
      );
    }

    form.reset();
    Object.keys(fields).forEach((key) => setError(key, ""));
  });

  /* =======================================================
     12. KEYBOARD GLOBAL & INIT
  ======================================================= */
  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("is-open")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "Tab") trapFocus(lightbox, e);
      else if (e.target.tagName !== "VIDEO" && e.key === "ArrowRight") stepLightbox(1);
      else if (e.target.tagName !== "VIDEO" && e.key === "ArrowLeft") stepLightbox(-1);
      return;
    }
    if (modal.classList.contains("is-open")) {
      if (e.key === "Escape") closeModal();
      else if (e.key === "Tab") trapFocus(modalDialog, e);
      return;
    }
    if (e.key === "Escape") setMenu(false);
  });

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  initReveal();
})();