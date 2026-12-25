/**
 * Royal Bela — Direct-from-Factory Bra Brand Interactions
 * Clean, lightweight vanilla JavaScript:
 * - Renders genuine manufactured bras with technical spec boxes & WhatsApp rate buttons
 * - Filters by quality grade + live search across name, GSM, fabric, and shade
 * - Interactive 3-slide genuine product hero slider
 * - Accessible Manufacturer Spec Modal & Policy Info Modal
 * - Static Instant WhatsApp Quote Builder (opens pre-filled WhatsApp enquiry)
 */

(function () {
  "use strict";

  const products = Array.isArray(window.ROYAL_BELA_PRODUCTS) ? window.ROYAL_BELA_PRODUCTS : [];
  const WHATSAPP_NUMBER = "918007864137";

  let activeGrade = "All";
  let searchQuery = "";
  let lastFocusedElement = null;

  // DOM Elements
  const productGrid = document.getElementById("product-grid");
  const emptyState = document.getElementById("empty-state");
  const collectionHeading = document.getElementById("products-heading");
  const collectionSubtitle = document.getElementById("collection-subtitle");
  const filterPills = document.querySelectorAll(".filter-pill");
  const gradeLinks = document.querySelectorAll("[data-grade-link]");
  const resetFilterLinks = document.querySelectorAll("[data-reset-filter]");
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");

  // Search elements
  const searchToggleBtn = document.getElementById("search-toggle-btn");
  const searchDrawer = document.getElementById("header-search-bar");
  const searchForm = document.getElementById("product-search-form");
  const searchInput = document.getElementById("product-search-input");
  const searchClearBtn = document.getElementById("search-clear-btn");
  const activeSearchStatus = document.getElementById("active-search-status");
  const searchStatusText = document.getElementById("search-status-text");
  const resetSearchBtn = document.getElementById("reset-search-btn");
  const emptyResetBtn = document.getElementById("empty-reset-btn");

  // Mobile nav
  const menuToggleBtn = document.getElementById("menu-toggle-btn");
  const mobileNav = document.getElementById("mobile-nav");

  // Product modal elements
  const productModal = document.getElementById("product-modal");
  const productModalClose = document.getElementById("product-modal-close");
  const modalContinueBtn = document.getElementById("modal-continue-btn");
  const modalEnquireBtn = document.getElementById("modal-enquire-btn");
  const modalImage = document.getElementById("modal-product-image");
  const modalPhotoNote = document.getElementById("modal-photo-note");
  const modalGrade = document.getElementById("modal-product-grade");
  const modalTitle = document.getElementById("modal-product-title");
  const modalPrice = document.getElementById("modal-product-price");
  const modalDesc = document.getElementById("modal-product-desc");
  const modalSpecGrid = document.getElementById("modal-spec-grid");
  const modalSizes = document.getElementById("modal-product-sizes");
  const modalHighlights = document.getElementById("modal-product-highlights");
  const modalCare = document.getElementById("modal-product-care");

  // Info modal elements
  const infoModal = document.getElementById("info-modal");
  const infoModalClose = document.getElementById("info-modal-close");
  const infoModalDone = document.getElementById("info-modal-done");
  const infoModalTitle = document.getElementById("info-modal-title");
  const infoModalContent = document.getElementById("info-modal-content");
  const infoTriggers = document.querySelectorAll("[data-info-modal]");

  // WhatsApp quote builder form
  const quoteForm = document.getElementById("whatsapp-quote-form");
  const quoteName = document.getElementById("quote-name");
  const quoteType = document.getElementById("quote-type");
  const quoteGrade = document.getElementById("quote-grade");
  const quoteNotes = document.getElementById("quote-notes");
  const quoteFormNote = document.getElementById("quote-form-note");

  const GRADE_COPY = {
    All: {
      title: "Our Bra Collection",
      subtitle:
        "Actual garment samples from the Royal Bela stitching unit—inspect GSM specs, available sizes, or tap WhatsApp for instant retail and wholesale rates."
    },
    "Wide-Strap Comfort": {
      title: "Wide-Strap Comfort Grade",
      subtitle:
        "Our flagship 180 GSM cotton-lycra bra with cushioned wide straps, double-needle flat seams, and soft ribbed underband."
    },
    "Colorfast Daily": {
      title: "Colorfast Daily Grade",
      subtitle:
        "Dependable everyday breathable cotton-lycra crafted to hold its rich color and soft elastic fit wash after wash."
    },
    "Reinforced Side-Support": {
      title: "Reinforced Side-Support Grade",
      subtitle:
        "Upgraded 190 GSM cotton-lycra with structured diagonal side-panel stitching for fuller wire-free shaping."
    }
  };

  const INFO_CONTENT = {
    privacy: {
      title: "Privacy Policy",
      paragraphs: [
        "Royal Bela respects your privacy. This website is a static direct-from-manufacturer bra catalog built for exploring our quality grades and products without requiring logins, tracking cookies, or online payments.",
        "If you reach out via WhatsApp, email, or phone for retail orders, fabric samples, or wholesale pricing, your details are used solely to assist with your enquiry."
      ]
    },
    terms: {
      title: "Terms & Conditions",
      paragraphs: [
        "All product specifications, sample INR (₹) pricing, and garment photographs displayed on this website represent Royal Bela in-house manufactured bra ranges for catalog showcase purposes.",
        "Shade availability, retail box pack ratios, and wholesale rate cards may vary by seasonal fabric lot. Please contact our factory desk directly via WhatsApp (+91 80078 64137) to confirm current stock and bulk pricing."
      ]
    },
    instagram: {
      title: "@royalbela.official",
      paragraphs: [
        "Thank you for your interest in following Royal Bela on Instagram.",
        "This showcase uses placeholder social handles. Our official Instagram catalog, behind-the-scenes stitching reels, and new shade launches will be linked here."
      ]
    }
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildProductWhatsAppUrl(product) {
    const msg =
      "Hello Royal Bela, I would like retail/wholesale rate and size availability for " +
      product.name +
      " (" +
      product.grade +
      ", " +
      product.shadeName +
      ", " +
      product.priceFormatted +
      ").";
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  // ==================== FILTERING & RENDERING ====================

  function getFilteredProducts() {
    const query = searchQuery.trim().toLowerCase();

    if (query) {
      return products.filter(function (item) {
        const haystack = [
          item.name,
          item.grade,
          item.tag,
          item.shadeName,
          item.shortFabric,
          item.specs ? item.specs.fabric : "",
          item.description,
          item.priceFormatted
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    if (activeGrade === "All") {
      return products;
    }

    return products.filter(function (item) {
      return item.grade === activeGrade;
    });
  }

  function createProductCard(product) {
    const article = document.createElement("article");
    article.className = "product-card";

    const displaySizes = Array.isArray(product.cardSizes) ? product.cardSizes : product.sizes;
    const sizeChipsHtml = displaySizes
      .map(function (sz) {
        return '<span class="size-mini">' + escapeHtml(sz) + "</span>";
      })
      .join("");

    const waUrl = buildProductWhatsAppUrl(product);

    article.innerHTML =
      '<button type="button" class="product-image-btn" data-view-product="' +
      product.id +
      '" aria-label="View specifications for ' +
      escapeHtml(product.name) +
      '">' +
      '<img class="product-image" src="' +
      product.image +
      '" alt="' +
      escapeHtml(product.alt) +
      '" width="800" height="600" loading="lazy" />' +
      '<span class="product-tag">' +
      escapeHtml(product.tag) +
      "</span>" +
      "</button>" +
      '<div class="product-info">' +
      '<div class="product-grade-row">' +
      '<div class="product-grade-left">' +
      '<p class="product-category">' +
      escapeHtml(product.grade) +
      "</p>" +
      '<span class="stock-pill">&#10003; Ready Stock</span>' +
      "</div>" +
      '<span class="product-swatch" style="background-color:' +
      escapeHtml(product.swatchHex) +
      '" title="Shade: ' +
      escapeHtml(product.shadeName) +
      '"></span>' +
      "</div>" +
      '<div class="product-head-row">' +
      '<h3 class="product-name">' +
      escapeHtml(product.name) +
      "</h3>" +
      '<p class="product-price">' +
      escapeHtml(product.priceFormatted) +
      "</p>" +
      "</div>" +
      '<div class="product-spec-box">' +
      '<div class="product-spec-row"><span>Fabric &amp; GSM</span><span>' +
      escapeHtml(product.specs.fabric) +
      "</span></div>" +
      '<div class="product-spec-row"><span>Support</span><span>' +
      escapeHtml(product.specs.support) +
      "</span></div>" +
      '<div class="product-spec-row"><span>Supply</span><span>' +
      escapeHtml(product.specs.packing) +
      "</span></div>" +
      "</div>" +
      '<div class="product-sizes-preview" aria-label="Available sizes">' +
      sizeChipsHtml +
      "</div>" +
      '<div class="product-actions">' +
      '<a href="' +
      waUrl +
      '" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">WhatsApp Rate</a>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-view-product="' +
      product.id +
      '">View Specs</button>' +
      "</div>" +
      "</div>";

    return article;
  }

  function renderProducts() {
    if (!productGrid) return;

    const list = getFilteredProducts();
    const query = searchQuery.trim();

    productGrid.innerHTML = "";

    if (query) {
      collectionHeading.textContent = "Search Results";
      collectionSubtitle.textContent =
        "Showing matching styles from our in-house manufactured bra range.";
      activeSearchStatus.hidden = false;
      searchStatusText.textContent =
        list.length + (list.length === 1 ? " bra" : " bras") + ' matching "' + query + '"';
    } else {
      const copy = GRADE_COPY[activeGrade] || GRADE_COPY.All;
      collectionHeading.textContent = copy.title;
      collectionSubtitle.textContent = copy.subtitle;
      activeSearchStatus.hidden = true;
    }

    filterPills.forEach(function (pill) {
      const isSelected = !query && pill.dataset.filter === activeGrade;
      pill.classList.toggle("is-active", isSelected);
      pill.setAttribute("aria-selected", isSelected ? "true" : "false");
    });

    if (list.length === 0) {
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    const fragment = document.createDocumentFragment();
    list.forEach(function (product) {
      fragment.appendChild(createProductCard(product));
    });
    productGrid.appendChild(fragment);
  }

  function setGrade(grade) {
    activeGrade = grade;
    searchQuery = "";
    if (searchInput) {
      searchInput.value = "";
      searchClearBtn.hidden = true;
    }
    renderProducts();
  }

  function updateActiveNav(target) {
    navLinks.forEach(function (link) {
      const nav = link.getAttribute("data-nav");
      link.classList.toggle("is-active", Boolean(nav && nav === target));
    });
  }

  // ==================== MODALS ====================

  function openProductModal(productId) {
    const product = products.find(function (item) {
      return item.id === productId;
    });
    if (!product || !productModal) return;

    lastFocusedElement = document.activeElement;

    modalImage.src = product.image;
    modalImage.alt = product.alt;
    if (modalPhotoNote) {
      modalPhotoNote.textContent = product.photoNote || "Actual Royal Bela Workshop Sample";
    }
    modalGrade.textContent = product.grade + " · " + product.shadeName;
    modalTitle.textContent = product.name;
    modalPrice.textContent = product.priceFormatted;
    modalDesc.textContent = product.description;
    modalCare.textContent = "Wash Care: " + product.care;

    if (modalEnquireBtn) {
      modalEnquireBtn.href = buildProductWhatsAppUrl(product);
    }

    modalSpecGrid.innerHTML =
      '<div class="modal-spec-item"><dt>Fabric Quality</dt><dd>' +
      escapeHtml(product.specs.fabric) +
      "</dd></div>" +
      '<div class="modal-spec-item"><dt>Support Type</dt><dd>' +
      escapeHtml(product.specs.support) +
      "</dd></div>" +
      '<div class="modal-spec-item"><dt>Strap Design</dt><dd>' +
      escapeHtml(product.specs.straps) +
      "</dd></div>" +
      '<div class="modal-spec-item"><dt>Supply &amp; Packing</dt><dd>' +
      escapeHtml(product.specs.packing) +
      "</dd></div>";

    modalSizes.innerHTML = "";
    product.sizes.forEach(function (size) {
      const chip = document.createElement("span");
      chip.className = "size-pill";
      chip.textContent = size;
      modalSizes.appendChild(chip);
    });

    modalHighlights.innerHTML = "";
    product.highlights.forEach(function (point) {
      const li = document.createElement("li");
      li.textContent = point;
      modalHighlights.appendChild(li);
    });

    productModal.hidden = false;
    document.body.classList.add("modal-open");
    productModalClose.focus();
  }

  function closeProductModal() {
    if (!productModal || productModal.hidden) return;
    productModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function openInfoModal(key) {
    const data = INFO_CONTENT[key];
    if (!data || !infoModal) return;

    lastFocusedElement = document.activeElement;
    infoModalTitle.textContent = data.title;
    infoModalContent.innerHTML = "";

    data.paragraphs.forEach(function (text) {
      const p = document.createElement("p");
      p.textContent = text;
      infoModalContent.appendChild(p);
    });

    infoModal.hidden = false;
    document.body.classList.add("modal-open");
    infoModalClose.focus();
  }

  function closeInfoModal() {
    if (!infoModal || infoModal.hidden) return;
    infoModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  // ==================== MOBILE MENU & SEARCH ====================

  function closeMobileMenu() {
    if (!mobileNav || mobileNav.hidden) return;
    mobileNav.hidden = true;
    menuToggleBtn.setAttribute("aria-expanded", "false");
  }

  function toggleMobileMenu() {
    const isHidden = mobileNav.hidden;
    mobileNav.hidden = !isHidden;
    menuToggleBtn.setAttribute("aria-expanded", isHidden ? "true" : "false");
    if (isHidden) {
      closeSearchDrawer();
    }
  }

  function openSearchDrawer() {
    searchDrawer.hidden = false;
    searchToggleBtn.setAttribute("aria-expanded", "true");
    closeMobileMenu();
    window.setTimeout(function () {
      searchInput.focus();
    }, 30);
  }

  function closeSearchDrawer() {
    if (!searchDrawer || searchDrawer.hidden) return;
    searchDrawer.hidden = true;
    searchToggleBtn.setAttribute("aria-expanded", "false");
  }

  function scrollToCollection() {
    const section = document.getElementById("collection");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ==================== EVENT LISTENERS ====================

  filterPills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      setGrade(pill.dataset.filter);
    });
  });

  gradeLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      const grade = link.getAttribute("data-grade-link");
      if (grade) {
        setGrade(grade);
        updateActiveNav("collection");
      }
      closeMobileMenu();
    });
  });

  resetFilterLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setGrade("All");
      const navKey = link.getAttribute("data-nav") || "home";
      updateActiveNav(navKey);
      closeMobileMenu();
    });
  });

  navLinks.forEach(function (link) {
    const navKey = link.getAttribute("data-nav");
    if (navKey) {
      link.addEventListener("click", function () {
        updateActiveNav(navKey);
        closeMobileMenu();
      });
    }
  });

  document.addEventListener("click", function (event) {
    const trigger = event.target.closest("[data-view-product]");
    if (trigger) {
      openProductModal(trigger.getAttribute("data-view-product"));
    }
  });

  if (searchToggleBtn) {
    searchToggleBtn.addEventListener("click", function () {
      if (searchDrawer.hidden) {
        openSearchDrawer();
      } else {
        closeSearchDrawer();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value;
      searchClearBtn.hidden = searchQuery.trim().length === 0;
      renderProducts();
    });
  }

  if (searchForm) {
    searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      searchQuery = searchInput.value;
      renderProducts();
      scrollToCollection();
    });
  }

  function clearSearch() {
    searchQuery = "";
    if (searchInput) {
      searchInput.value = "";
      searchClearBtn.hidden = true;
    }
    renderProducts();
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", function () {
      clearSearch();
      searchInput.focus();
    });
  }

  if (resetSearchBtn) {
    resetSearchBtn.addEventListener("click", clearSearch);
  }

  if (emptyResetBtn) {
    emptyResetBtn.addEventListener("click", function () {
      setGrade("All");
    });
  }

  if (menuToggleBtn) {
    menuToggleBtn.addEventListener("click", toggleMobileMenu);
  }

  if (productModalClose) {
    productModalClose.addEventListener("click", closeProductModal);
  }
  if (modalContinueBtn) {
    modalContinueBtn.addEventListener("click", closeProductModal);
  }
  if (modalEnquireBtn) {
    modalEnquireBtn.addEventListener("click", closeProductModal);
  }
  if (productModal) {
    productModal.addEventListener("click", function (event) {
      if (event.target === productModal) {
        closeProductModal();
      }
    });
  }

  infoTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openInfoModal(trigger.getAttribute("data-info-modal"));
    });
  });
  if (infoModalClose) {
    infoModalClose.addEventListener("click", closeInfoModal);
  }
  if (infoModalDone) {
    infoModalDone.addEventListener("click", closeInfoModal);
  }
  if (infoModal) {
    infoModal.addEventListener("click", function (event) {
      if (event.target === infoModal) {
        closeInfoModal();
      }
    });
  }

  // Instant WhatsApp Quote Form (Static Client-Side Message Builder)
  if (quoteForm) {
    quoteForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const nameVal = quoteName ? quoteName.value.trim() : "";
      const typeVal = quoteType ? quoteType.value : "Retail / Personal Order";
      const gradeVal = quoteGrade ? quoteGrade.value : "All Quality Grades & Price Sheet";
      const notesVal = quoteNotes ? quoteNotes.value.trim() : "";

      const lines = [
        "Hello Royal Bela,",
        "I would like a factory enquiry quote:",
        "- Order Type: " + typeVal,
        "- Quality Grade: " + gradeVal
      ];
      if (nameVal) {
        lines.splice(2, 0, "- Name / Store: " + nameVal);
      }
      if (notesVal) {
        lines.push("- Sizes / Qty: " + notesVal);
      }

      const url =
        "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));

      if (quoteFormNote) {
        quoteFormNote.textContent = "Opening WhatsApp enquiry to +91 80078 64137...";
      }
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // Copy Factory Address Helper
  const copyAddressBtn = document.getElementById("copy-address-btn");
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", function () {
      const addressText =
        "Dataar Enterprises, Shree Samarth Complex B-208, Adiwali, Kalyan - 421306";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addressText).then(function () {
          copyAddressBtn.textContent = "Address Copied ✓";
          window.setTimeout(function () {
            copyAddressBtn.textContent = "Copy Address";
          }, 2200);
        });
      } else {
        copyAddressBtn.textContent = "Dataar Enterprises, Kalyan 421306";
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (productModal && !productModal.hidden) {
      closeProductModal();
    } else if (infoModal && !infoModal.hidden) {
      closeInfoModal();
    } else if (searchDrawer && !searchDrawer.hidden) {
      closeSearchDrawer();
      searchToggleBtn.focus();
    } else if (mobileNav && !mobileNav.hidden) {
      closeMobileMenu();
      menuToggleBtn.focus();
    }
  });

  // ==================== INTERACTIVE QUICK SIZE FINDER ====================

  const SIZE_MAP = {
    S: { inch: "30", cm: "75" },
    M: { inch: "32", cm: "80" },
    L: { inch: "34", cm: "85" },
    XL: { inch: "36", cm: "90" },
    XXL: { inch: "38", cm: "95" },
    XXXL: { inch: "40", cm: "100" }
  };

  const inchButtons = document.querySelectorAll(".inch-btn");
  const sizeFinderResult = document.getElementById("size-finder-result");
  const sizeTableCells = document.querySelectorAll("[data-col-size]");

  function selectRoyalBelaSize(sizeKey) {
    const info = SIZE_MAP[sizeKey];
    if (!info) return;

    inchButtons.forEach(function (btn) {
      btn.classList.toggle("is-selected", btn.getAttribute("data-size-key") === sizeKey);
    });

    sizeTableCells.forEach(function (cell) {
      cell.classList.toggle("is-col-active", cell.getAttribute("data-col-size") === sizeKey);
    });

    if (sizeFinderResult) {
      sizeFinderResult.innerHTML =
        '<div class="finder-badge">Size <strong>' +
        escapeHtml(sizeKey) +
        "</strong></div>" +
        '<div class="finder-details"><span><strong>' +
        escapeHtml(info.inch) +
        " Inch</strong> &middot; <strong>" +
        escapeHtml(info.cm) +
        " cm</strong></span>" +
        "<small>Available across all 3 Royal Bela cotton-lycra grades</small></div>";
    }
  }

  inchButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectRoyalBelaSize(btn.getAttribute("data-size-key"));
    });
  });

  // ==================== HERO IMAGE SLIDER (WITH SHADE PILLS) ====================

  const heroSlider = document.getElementById("hero-slider");
  const heroSlides = heroSlider ? heroSlider.querySelectorAll(".hero-slide") : [];
  const sliderDots = heroSlider ? heroSlider.querySelectorAll("[data-slide-to]") : [];
  const sliderPrevBtn = document.getElementById("slider-prev");
  const sliderNextBtn = document.getElementById("slider-next");
  const sliderCounter = document.getElementById("slider-counter");
  let currentSlide = 0;
  let sliderTimer = null;
  let touchStartX = 0;

  function showSlide(index) {
    if (!heroSlides.length) return;
    currentSlide = (index + heroSlides.length) % heroSlides.length;

    heroSlides.forEach(function (slide, idx) {
      const isActive = idx === currentSlide;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", isActive ? "false" : "true");
    });

    sliderDots.forEach(function (dot, idx) {
      const isActive = idx === currentSlide;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    if (sliderCounter) {
      const cur = String(currentSlide + 1).padStart(2, "0");
      const total = String(heroSlides.length).padStart(2, "0");
      sliderCounter.textContent = cur + " / " + total;
    }
  }

  function startSliderAutoplay() {
    stopSliderAutoplay();
    if (heroSlides.length < 2) return;
    sliderTimer = window.setInterval(function () {
      if (document.body.classList.contains("modal-open")) return;
      showSlide(currentSlide + 1);
    }, 5000);
  }

  function stopSliderAutoplay() {
    if (sliderTimer) {
      window.clearInterval(sliderTimer);
      sliderTimer = null;
    }
  }

  if (heroSlider && heroSlides.length) {
    if (sliderPrevBtn) {
      sliderPrevBtn.addEventListener("click", function () {
        showSlide(currentSlide - 1);
        startSliderAutoplay();
      });
    }

    if (sliderNextBtn) {
      sliderNextBtn.addEventListener("click", function () {
        showSlide(currentSlide + 1);
        startSliderAutoplay();
      });
    }

    sliderDots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        const targetIndex = Number(dot.getAttribute("data-slide-to"));
        if (!Number.isNaN(targetIndex)) {
          showSlide(targetIndex);
          startSliderAutoplay();
        }
      });
    });

    heroSlider.addEventListener("mouseenter", stopSliderAutoplay);
    heroSlider.addEventListener("mouseleave", startSliderAutoplay);
    heroSlider.addEventListener("focusin", stopSliderAutoplay);
    heroSlider.addEventListener("focusout", startSliderAutoplay);

    heroSlider.addEventListener(
      "touchstart",
      function (event) {
        touchStartX = event.changedTouches[0].screenX;
      },
      { passive: true }
    );

    heroSlider.addEventListener(
      "touchend",
      function (event) {
        const deltaX = event.changedTouches[0].screenX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          showSlide(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
          startSliderAutoplay();
        }
      },
      { passive: true }
    );

    startSliderAutoplay();
  }

  renderProducts();
})();
