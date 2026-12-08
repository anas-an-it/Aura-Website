/* =========================================================
   Aura | أورا مكة — interactions
   ========================================================= */
(function () {
  "use strict";

  var doc = document;
  var header = doc.getElementById("site-header");
  var menuToggle = doc.getElementById("menu-toggle");
  var nav = doc.getElementById("primary-nav");
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".nav__link"));

  /* ---------- Header state ---------- */
  function onScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!header || !menuToggle) return;
    header.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
  }

  if (menuToggle && header && nav) {
    menuToggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("nav-open"));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    doc.addEventListener("click", function (event) {
      if (header.classList.contains("nav-open") && !header.contains(event.target)) {
        setMenu(false);
      }
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* ---------- Active navigation link while scrolling ---------- */
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" ? doc.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = doc.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Gallery image fade-in ---------- */
  doc.querySelectorAll(".gallery__item img").forEach(function (img) {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("is-loaded");
    } else {
      img.addEventListener(
        "load",
        function () {
          img.classList.add("is-loaded");
        },
        { once: true }
      );
    }
  });

  /* ---------- Lightbox ---------- */
  var galleryItems = Array.prototype.slice.call(doc.querySelectorAll(".gallery__item"));
  var lightbox = doc.getElementById("lightbox");
  var lightboxImg = doc.getElementById("lightbox-img");
  var lightboxCounter = doc.getElementById("lightbox-counter");
  var lightboxClose = doc.getElementById("lightbox-close");
  var lightboxPrev = doc.getElementById("lightbox-prev");
  var lightboxNext = doc.getElementById("lightbox-next");

  if (galleryItems.length && lightbox && lightboxImg) {
    var currentIndex = 0;
    var lastTrigger = null;
    var touchStartX = null;
    var total = galleryItems.length;

    function renderImage(index) {
      currentIndex = (index + total) % total;
      var item = galleryItems[currentIndex];
      var thumb = item.querySelector("img");

      lightboxImg.src = item.getAttribute("data-full");
      lightboxImg.alt = thumb ? thumb.alt : "تنسيق من أعمال أورا";
      if (lightboxCounter) {
        lightboxCounter.textContent = currentIndex + 1 + " / " + total;
      }

      // Preload the neighbouring photos for a smoother experience.
      [1, -1].forEach(function (offset) {
        var neighbour = galleryItems[(currentIndex + offset + total) % total];
        var preload = new Image();
        preload.src = neighbour.getAttribute("data-full");
      });
    }

    function openLightbox(index, trigger) {
      lastTrigger = trigger || null;
      renderImage(index);
      if (typeof lightbox.showModal === "function") {
        lightbox.showModal();
      } else {
        lightbox.setAttribute("open", "");
      }
      doc.body.classList.add("lightbox-open");
    }

    function closeLightbox() {
      if (typeof lightbox.close === "function") {
        lightbox.close();
      } else {
        lightbox.removeAttribute("open");
        doc.body.classList.remove("lightbox-open");
        if (lastTrigger) lastTrigger.focus();
      }
    }

    galleryItems.forEach(function (item, index) {
      item.addEventListener("click", function () {
        openLightbox(index, item);
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }

    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () {
        renderImage(currentIndex - 1);
      });
    }

    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () {
        renderImage(currentIndex + 1);
      });
    }

    lightbox.addEventListener("click", function (event) {
      if (
        event.target === lightbox ||
        (event.target.classList && event.target.classList.contains("lightbox__inner"))
      ) {
        closeLightbox();
      }
    });

    lightbox.addEventListener("close", function () {
      doc.body.classList.remove("lightbox-open");
      if (lastTrigger) {
        lastTrigger.focus({ preventScroll: true });
      }
    });

    doc.addEventListener("keydown", function (event) {
      if (!lightbox.hasAttribute("open")) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderImage(currentIndex + 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderImage(currentIndex - 1);
      }
    });

    lightbox.addEventListener(
      "touchstart",
      function (event) {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      "touchend",
      function (event) {
        if (touchStartX === null) return;
        var deltaX = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 55) {
          renderImage(currentIndex + (deltaX < 0 ? 1 : -1));
        }
        touchStartX = null;
      },
      { passive: true }
    );
  }

  /* ---------- Footer year ---------- */
  var year = doc.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }
})();
