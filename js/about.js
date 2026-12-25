/**
 * Royal Bela — About Us Page Interactions
 * - Top gold-to-ruby scroll progress thread & scrolled header elevation
 * - Direction-aware scroll-reveal choreography (never blocks visibility)
 * - Smooth animated heritage counters (16+, 100%, 6) on viewport entry
 * - Full-screen click-to-zoom craft photo lightbox with keyboard navigation
 * - Mobile menu drawer, Policy info modal, and Copy Address helper
 */

(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ==================== MOBILE MENU ====================
  const menuToggleBtn = document.getElementById("menu-toggle-btn");
  const mobileNav = document.getElementById("mobile-nav");

  function closeMobileMenu() {
    if (!mobileNav || mobileNav.hidden) return;
    mobileNav.hidden = true;
    menuToggleBtn.setAttribute("aria-expanded", "false");
  }

  if (menuToggleBtn && mobileNav) {
    menuToggleBtn.addEventListener("click", function () {
      const willOpen = mobileNav.hidden;
      mobileNav.hidden = !willOpen;
      menuToggleBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });
  }

  // ==================== ANIMATED HERITAGE COUNTERS ====================
  function animateCounter(el) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";

    const target = Number(el.getAttribute("data-count-to"));
    const suffix = el.getAttribute("data-count-suffix") || "";
    if (Number.isNaN(target) || prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }

    window.requestAnimationFrame(step);
  }

  // ==================== SCROLL REVEALS & PROGRESS BAR ====================
  let scrollObserver = null;

  function revealElement(el) {
    el.classList.add("is-visible");
    if (scrollObserver) {
      scrollObserver.unobserve(el);
    }
    el.querySelectorAll("[data-count-to]").forEach(animateCounter);
    if (el.hasAttribute("data-count-to")) {
      animateCounter(el);
    }
  }

  function initScrollReveals() {
    const els = Array.from(document.querySelectorAll("[data-animate]"));
    if (!els.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      els.forEach(revealElement);
      return;
    }

    scrollObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            revealElement(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    els.forEach(function (el) {
      const delay = el.getAttribute("data-delay");
      if (delay) {
        el.style.setProperty("--anim-delay", delay + "ms");
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        window.requestAnimationFrame(function () {
          revealElement(el);
        });
      } else {
        scrollObserver.observe(el);
      }
    });
  }

  function sweepVisibleElements() {
    const atBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 60;
    document.querySelectorAll("[data-animate]:not(.is-visible)").forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (atBottom || rect.top < window.innerHeight * 0.98) {
        revealElement(el);
      }
    });
  }

  const scrollProgressEl = document.getElementById("scroll-progress");
  const siteHeaderEl = document.getElementById("site-header");
  let scrollTicking = false;

  function handleScrollFrame() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgressEl && docHeight > 0) {
      const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
      scrollProgressEl.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    if (siteHeaderEl) {
      siteHeaderEl.classList.toggle("is-scrolled", scrollTop > 24);
    }

    sweepVisibleElements();
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(handleScrollFrame);
      }
    },
    { passive: true }
  );

  // ==================== CRAFT PHOTO LIGHTBOX ====================
  const lightbox = document.getElementById("photo-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const zoomTriggers = Array.from(document.querySelectorAll(".zoomable-trigger"));
  let currentLightboxIdx = 0;
  let lastFocused = null;

  function renderLightbox(index, animateSwap) {
    if (!zoomTriggers.length || !lightbox) return;
    currentLightboxIdx = (index + zoomTriggers.length) % zoomTriggers.length;
    const item = zoomTriggers[currentLightboxIdx];
    if (animateSwap && lightboxImg) {
      lightboxImg.classList.remove("is-switching");
      void lightboxImg.offsetWidth;
      lightboxImg.classList.add("is-switching");
    }
    lightboxImg.src = item.getAttribute("data-lightbox-src") || "";
    lightboxImg.alt = item.getAttribute("data-lightbox-title") || "Royal Bela craft photo";
    lightboxTitle.textContent = item.getAttribute("data-lightbox-title") || "";
    lightboxCaption.textContent = item.getAttribute("data-lightbox-caption") || "";
    if (lightboxCounter) {
      lightboxCounter.textContent = currentLightboxIdx + 1 + " / " + zoomTriggers.length;
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    renderLightbox(index, false);
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  zoomTriggers.forEach(function (trigger, idx) {
    trigger.addEventListener("click", function () {
      openLightbox(idx);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", function () {
      renderLightbox(currentLightboxIdx - 1, true);
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", function () {
      renderLightbox(currentLightboxIdx + 1, true);
    });
  }
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }

  // ==================== POLICY INFO MODAL ====================
  const infoModal = document.getElementById("info-modal");
  const infoModalClose = document.getElementById("info-modal-close");
  const infoModalDone = document.getElementById("info-modal-done");
  const infoModalTitle = document.getElementById("info-modal-title");
  const infoModalContent = document.getElementById("info-modal-content");

  const INFO_CONTENT = {
    privacy: {
      title: "Privacy Policy",
      paragraphs: [
        "Royal Bela respects your privacy. This website is a static direct-from-manufacturer brand showcase built without logins, tracking cookies, or online payment gateways.",
        "When you reach out via WhatsApp (+91 70384 42143), phone, or email for product samples, factory visits, or wholesale rates, your contact details are used solely to assist with your enquiry."
      ]
    },
    terms: {
      title: "Terms & Conditions",
      paragraphs: [
        "All garment photographs, specifications, and indicative INR (₹) pricing on this site represent genuine Royal Bela in-house manufactured bra lines by Dataar Enterprises, Kalyan.",
        "Current shade availability, 6-piece retail box assortments, and wholesale rate cards may vary by fabric lot. Contact our factory desk directly on WhatsApp to confirm live stock."
      ]
    }
  };

  function openInfoModal(key) {
    const data = INFO_CONTENT[key];
    if (!data || !infoModal) return;
    lastFocused = document.activeElement;
    infoModalTitle.textContent = data.title;
    infoModalContent.innerHTML = "";
    data.paragraphs.forEach(function (text) {
      const p = document.createElement("p");
      p.textContent = text;
      infoModalContent.appendChild(p);
    });
    infoModal.hidden = false;
    document.body.classList.add("modal-open");
    if (infoModalClose) infoModalClose.focus();
  }

  function closeInfoModal() {
    if (!infoModal || infoModal.hidden) return;
    infoModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.querySelectorAll("[data-info-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openInfoModal(btn.getAttribute("data-info-modal"));
    });
  });

  if (infoModalClose) infoModalClose.addEventListener("click", closeInfoModal);
  if (infoModalDone) infoModalDone.addEventListener("click", closeInfoModal);
  if (infoModal) {
    infoModal.addEventListener("click", function (event) {
      if (event.target === infoModal) closeInfoModal();
    });
  }

  // ==================== COPY ADDRESS HELPER ====================
  const copyAddressBtn = document.getElementById("copy-address-btn");
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", function () {
      const addr = "Dataar Enterprises, Shree Samarth Complex B-208, Adiwali, Kalyan - 421306, Maharashtra";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(function () {
          copyAddressBtn.textContent = "Address Copied ✓";
          window.setTimeout(function () {
            copyAddressBtn.textContent = "Copy Factory Address";
          }, 2200);
        });
      }
    });
  }

  // ==================== KEYBOARD HANDLER ====================
  document.addEventListener("keydown", function (event) {
    if (lightbox && !lightbox.hidden) {
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") renderLightbox(currentLightboxIdx - 1, true);
      else if (event.key === "ArrowRight") renderLightbox(currentLightboxIdx + 1, true);
      return;
    }
    if (event.key !== "Escape") return;
    if (infoModal && !infoModal.hidden) closeInfoModal();
    else if (mobileNav && !mobileNav.hidden) {
      closeMobileMenu();
      if (menuToggleBtn) menuToggleBtn.focus();
    }
  });

  initScrollReveals();
  handleScrollFrame();
})();
