(() => {
  "use strict";

  const ready = (callback) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  };

  ready(() => {
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

    const header = $(".site-header");
    const menuToggle = $("#menuToggle");
    const menuButton = $(".menu-btn");
    const nav = $("#mainNav");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* =======================================================
       1. STICKY HEADER ON SCROLL
       ======================================================= */
    let scrollPending = false;
    const updateHeader = () => {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 20);
      scrollPending = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (scrollPending) return;
        scrollPending = true;
        window.requestAnimationFrame(updateHeader);
      },
      { passive: true }
    );
    updateHeader();

    /* =======================================================
       2. MOBILE NAVIGATION MENU (UNIFIED ACROSS ALL PAGES)
       ======================================================= */
    const isMenuOpen = () => {
      if (menuToggle) return Boolean(menuToggle.checked);
      return Boolean(nav && nav.classList.contains("is-open"));
    };

    const setMenuOpen = (open) => {
      if (!nav) return;
      if (menuToggle) {
        menuToggle.checked = open;
      }
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      if (menuButton) {
        menuButton.setAttribute("aria-expanded", String(open));
      }
    };

    const closeMenu = ({ returnFocus = false } = {}) => {
      if (!isMenuOpen()) return;
      setMenuOpen(false);
      if (returnFocus && menuButton) {
        menuButton.focus();
      }
    };

    if (nav && menuButton) {
      setMenuOpen(false);

      menuButton.addEventListener("click", (event) => {
        event.stopPropagation();
        setMenuOpen(!isMenuOpen());
      });

      if (menuToggle) {
        menuToggle.addEventListener("change", () => {
          setMenuOpen(menuToggle.checked);
        });
      }

      $$("a", nav).forEach((link) => {
        link.addEventListener("click", () => closeMenu());
      });

      document.addEventListener("click", (event) => {
        if (!isMenuOpen()) return;
        if (nav.contains(event.target) || menuButton.contains(event.target)) return;
        closeMenu();
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isMenuOpen()) {
          closeMenu({ returnFocus: true });
        }
      });

      const desktopQuery = window.matchMedia("(min-width: 951px)");
      const handleDesktopChange = (event) => {
        if (event.matches) closeMenu();
      };
      if (typeof desktopQuery.addEventListener === "function") {
        desktopQuery.addEventListener("change", handleDesktopChange);
      } else {
        desktopQuery.addListener(handleDesktopChange);
      }
    }

    /* =======================================================
       3. REVEAL ANIMATIONS
       ======================================================= */
    const revealItems = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("visible"));
    } else if (revealItems.length) {
      const observer = new IntersectionObserver(
        (entries, currentObserver) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");
            currentObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealItems.forEach((item) => observer.observe(item));
    }

    /* =======================================================
       4. LAZY IMAGE LOADING
       ======================================================= */
    $$('img[loading="lazy"]').forEach((img) => {
      const markLoaded = () => img.classList.add("loaded");
      if (img.complete) {
        markLoaded();
        return;
      }
      img.addEventListener("load", markLoaded, { once: true });
      img.addEventListener("error", markLoaded, { once: true });
    });

    /* =======================================================
       5. SMOOTH INTERNAL ANCHOR LINKS
       ======================================================= */
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;

        let target;
        try {
          target = document.querySelector(href);
        } catch {
          return;
        }
        if (!target) return;

        event.preventDefault();
        const headerOffset = header?.getBoundingClientRect().height || 0;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset - 8;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: reduceMotion ? "auto" : "smooth"
        });
        closeMenu();
      });
    });

    /* =======================================================
       6. HERO TESTIMONIAL ROTATOR (INDEX PAGE)
       ======================================================= */
    const heroReviewText = $("#maHeroReviewText");
    const heroReviewAuthor = $("#maHeroReviewAuthor");

    if (heroReviewText && heroReviewAuthor && !reduceMotion) {
      const reviews = [
        {
          text: "The foundation they received at Ma’an Academy made their transition to school smooth and successful, Alhamdulillah.",
          author: "R. E."
        },
        {
          text: "My son enjoys going and looks forward to it, even on days where there’s no school.",
          author: "M. M."
        },
        {
          text: "His arabic vocabulary increased dramatically and quickly.",
          author: "Parent review"
        },
        {
          text: "Excellent teachers, kids enjoy learning and are excited to attend every lesson.",
          author: "Parent review"
        }
      ];

      let currentReview = 0;
      window.setInterval(() => {
        currentReview = (currentReview + 1) % reviews.length;
        heroReviewText.style.opacity = "0";
        window.setTimeout(() => {
          heroReviewText.textContent = reviews[currentReview].text;
          heroReviewAuthor.textContent = reviews[currentReview].author;
          heroReviewText.style.opacity = "1";
        }, 250);
      }, 6500);
    }

    /* =======================================================
       7. GALLERY LIGHTBOX (GALLERY PAGE)
       ======================================================= */
    const galleryItems = $$(".gallery-item");
    const lightbox = $("#galleryLightbox");

    if (galleryItems.length && lightbox) {
      const lbContent = $("#lightboxContent");
      const lbCounter = $("#lightboxCounter");
      const lbClose = $("#lightboxClose");
      const lbPrev = $("#lightboxPrev");
      const lbNext = $("#lightboxNext");
      let currentSlide = 0;

      const showSlide = (index) => {
        currentSlide = (index + galleryItems.length) % galleryItems.length;
        if (lbContent) {
          lbContent.innerHTML = "";
          const img = document.createElement("img");
          img.src = galleryItems[currentSlide].dataset.src;
          img.alt = galleryItems[currentSlide].querySelector("img")?.alt || "Ma'an Academy gallery image";
          lbContent.appendChild(img);
        }
        if (lbCounter) {
          lbCounter.textContent = `${currentSlide + 1} / ${galleryItems.length}`;
        }
      };

      const openLightbox = (index) => {
        showSlide(index);
        lightbox.classList.add("is-open");
        document.body.classList.add("lightbox-open");
        if (lbClose) lbClose.focus();
      };

      const closeLightbox = () => {
        if (lbContent) lbContent.innerHTML = "";
        lightbox.classList.remove("is-open");
        document.body.classList.remove("lightbox-open");
      };

      galleryItems.forEach((item, index) => {
        item.addEventListener("click", () => openLightbox(index));
      });

      if (lbPrev) lbPrev.addEventListener("click", () => showSlide(currentSlide - 1));
      if (lbNext) lbNext.addEventListener("click", () => showSlide(currentSlide + 1));
      if (lbClose) lbClose.addEventListener("click", closeLightbox);

      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
      });

      document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("is-open")) return;
        if (event.key === "Escape") closeLightbox();
        if (event.key === "ArrowLeft") showSlide(currentSlide - 1);
        if (event.key === "ArrowRight") showSlide(currentSlide + 1);
      });
    }

    /* =======================================================
       8. DONATION AMOUNT SELECTOR (DONATE PAGE)
       ======================================================= */
    const donateButtons = $$(".donate-amount");
    const donateCustom = $("#donateCustom");
    const donateBtn = $("#donateBtn");

    if (donateButtons.length && donateBtn) {
      const updateDonationLink = (amount) => {
        const cleanAmount = Math.max(1, Number(amount) || 50);
        donateBtn.href = `https://maanacademy.org/school-donations.php?amount=${cleanAmount}`;
        donateBtn.textContent = `Donate $${cleanAmount} Online`;
      };

      donateButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          donateButtons.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          if (donateCustom) donateCustom.value = "";
          updateDonationLink(btn.dataset.amount);
        });
      });

      if (donateCustom) {
        donateCustom.addEventListener("input", () => {
          const val = parseFloat(donateCustom.value);
          if (val > 0) {
            donateButtons.forEach((b) => b.classList.remove("active"));
            updateDonationLink(val);
          } else if (!donateButtons.some((b) => b.classList.contains("active"))) {
            donateButtons[0].classList.add("active");
            updateDonationLink(donateButtons[0].dataset.amount);
          }
        });
      }
    }

    document.documentElement.classList.add("js-ready");
  });
})();
