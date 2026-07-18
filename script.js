document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Nav scroll state ---------- */
  var nav = document.querySelector('.site-nav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile nav toggle ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      if (window.innerWidth <= 860) {
        links.style.display = open ? 'flex' : 'none';
      }
      toggle.textContent = open ? 'Close' : 'Menu';
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    links.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('is-open');
        if (window.innerWidth <= 860) links.style.display = 'none';
        toggle.textContent = 'Menu';
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) {
        links.style.display = '';
        links.classList.remove('is-open');
        toggle.textContent = 'Menu';
        toggle.setAttribute('aria-expanded', 'false');
      }
    }, { passive: true });
  }

  /* ---------- Smooth anchor scrolling ---------- */
  document.querySelectorAll('a[href*="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      var hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;

      var path = href.slice(0, hashIndex);
      var hash = href.slice(hashIndex);
      var onSamePage = !path || path === window.location.pathname.split('/').pop();

      if (!onSamePage) return;

      var target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.pushState(null, '', hash);
    });
  });

  /* ---------- Scroll-reveal ---------- */
  var targets = [];

  document.querySelectorAll(
    '.section-head, .host-grid > *, .cta-band > *, .itinerary .day-row, .about-body > *, .vision-main, .vision-quote-col, .reviews-header, .guest-scroll-header, .showcase-head, .showcase-cta'
  ).forEach(function (el) { targets.push(el); });

  [
    '.tours-grid > *',
    '.reviews-grid > *',
    '.wall-grid > *',
    '.includes-list > li'
  ].forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (el, i) {
      el.style.setProperty('--reveal-delay', (i * 0.1) + 's');
      targets.push(el);
    });
  });

  targets.forEach(function (el) { el.classList.add('reveal'); });

  document.querySelectorAll('.vision-main, .vision-quote-col').forEach(function (el, i) {
    el.style.setProperty('--reveal-delay', (i * 0.14) + 's');
  });

  if ('IntersectionObserver' in window && targets.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) { observer.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Homestay showcase reveal ---------- */
  var showcaseItems = document.querySelectorAll('[data-showcase-reveal]');
  if ('IntersectionObserver' in window && showcaseItems.length) {
    var showcaseObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          showcaseObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    showcaseItems.forEach(function (el) { showcaseObserver.observe(el); });
  } else {
    showcaseItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Homestay lightbox gallery ---------- */
  var galleryBase = 'just-cafe/';
  var galleryImages = [
    'unnamed (5).jpg',
    'unnamed (19).jpg',
    'unnamed.jpg',
    'unnamed (17).jpg',
    'unnamed (1).jpg',
    'unnamed (2).jpg',
    'unnamed (3).jpg',
    'unnamed (4).jpg',
    'unnamed (6).jpg',
    'unnamed (7).jpg',
    'unnamed (8).jpg',
    'unnamed (9).jpg',
    'unnamed (10).jpg',
    'unnamed (11).jpg',
    'unnamed (12).jpg',
    'unnamed (13).jpg',
    'unnamed (18).jpg',
    'unnamed (20).jpg',
    'unnamed (21).jpg',
    'WhatsApp Image 2026-07-06 at 16.16.27.jpeg',
    'WhatsApp Image 2026-07-06 at 16.16.30.jpeg',
    'WhatsApp Image 2026-07-06 at 16.16.47.jpeg',
    'WhatsApp Image 2026-07-06 at 16.16.48.jpeg',
    'WhatsApp Image 2026-07-06 at 16.20.52.jpeg',
    'WhatsApp Image 2026-07-06 at 16.20.53.jpeg',
    'WhatsApp Image 2026-07-06 at 16.20.54.jpeg',
    'WhatsApp Image 2026-07-06 at 16.20.54 (1).jpeg',
    'WhatsApp Image 2026-07-06 at 16.20.54 (2).jpeg'
  ];

  var lightbox = document.getElementById('homestay-lightbox');
  var openBtn = document.getElementById('open-homestay-gallery');
  var lightboxImg = lightbox && lightbox.querySelector('.lightbox-image');
  var lightboxCounter = lightbox && lightbox.querySelector('.lightbox-counter');
  var lightboxThumbs = lightbox && lightbox.querySelector('.lightbox-thumbs');
  var currentIndex = 0;
  var touchStartX = 0;

  function gallerySrc(filename) {
    return galleryBase + filename;
  }

  function buildThumbnails() {
    if (!lightboxThumbs) return;
    lightboxThumbs.innerHTML = '';
    galleryImages.forEach(function (file, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lightbox-thumb' + (i === 0 ? ' is-active' : '');
      btn.setAttribute('aria-label', 'View photo ' + (i + 1));
      btn.dataset.index = String(i);

      var thumb = document.createElement('img');
      thumb.src = gallerySrc(file);
      thumb.alt = '';
      thumb.loading = 'lazy';
      btn.appendChild(thumb);

      btn.addEventListener('click', function () {
        showSlide(parseInt(btn.dataset.index, 10));
      });

      lightboxThumbs.appendChild(btn);
    });
  }

  function updateThumbState() {
    if (!lightboxThumbs) return;
    lightboxThumbs.querySelectorAll('.lightbox-thumb').forEach(function (thumb, i) {
      thumb.classList.toggle('is-active', i === currentIndex);
      if (i === currentIndex) {
        thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
  }

  function showSlide(index) {
    if (!lightboxImg || !galleryImages.length) return;

    currentIndex = (index + galleryImages.length) % galleryImages.length;
    var file = galleryImages[currentIndex];

    lightboxImg.classList.remove('is-loaded');
    lightboxImg.onload = function () {
      lightboxImg.classList.add('is-loaded');
    };
    lightboxImg.src = gallerySrc(file);
    lightboxImg.alt = 'Homestay photo ' + (currentIndex + 1) + ' of ' + galleryImages.length;

    if (lightboxCounter) {
      lightboxCounter.textContent = (currentIndex + 1) + ' / ' + galleryImages.length;
    }

    updateThumbState();
  }

  function openLightbox(startIndex) {
    if (!lightbox) return;
    buildThumbnails();
    showSlide(typeof startIndex === 'number' ? startIndex : 0);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  }

  if (openBtn && lightbox) {
    openBtn.addEventListener('click', function () { openLightbox(0); });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    lightbox.querySelector('.lightbox-prev').addEventListener('click', function () {
      showSlide(currentIndex - 1);
    });

    lightbox.querySelector('.lightbox-next').addEventListener('click', function () {
      showSlide(currentIndex + 1);
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') showSlide(currentIndex + 1);
    });

    lightbox.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) < 50) return;
      if (diff > 0) showSlide(currentIndex - 1);
      else showSlide(currentIndex + 1);
    }, { passive: true });
  }

  /* ---------- Showcase image click opens gallery ---------- */
  document.querySelectorAll('.showcase-item').forEach(function (item, i) {
    var showcaseMap = [0, 1, 2, 3];
    item.style.cursor = 'pointer';
    item.addEventListener('click', function () {
      if (lightbox) openLightbox(showcaseMap[i] || 0);
    });
  });

  /* ---------- Guest scroll reveal ---------- */
  var guestScrollSection = document.querySelector('.guest-scroll-section');
  var guestScrollImage = document.querySelector('.guest-scroll-image[data-scroll-reveal]');

  if (guestScrollSection && guestScrollImage) {
    var scrollContainer = document.querySelector('.guest-scroll-container');
    var ticking = false;
    var currentTranslateX = 0;
    var targetTranslateX = 0;
    var lerpFactor = 0.04; // Very smooth, slow interpolation (lower = smoother/slower)

    function getImageWidth() {
      var vw = window.innerWidth;
      if (vw <= 600) return 1500;
      if (vw <= 900) return 2000;
      return 4000;
    }

    function easeInOutCubic(t) {
      return t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function lerp(start, end, factor) {
      return start + (end - start) * factor;
    }

    function updateScrollAnimation() {
      ticking = false;

      var viewportWidth = window.innerWidth;
      var imageWidth = getImageWidth();
      var scrollDistance = Math.max(0, imageWidth - viewportWidth);
      var sectionHeight = guestScrollSection.offsetHeight;
      var containerHeight = scrollContainer.offsetHeight;
      var scrollableHeight = Math.max(1, sectionHeight - containerHeight);

      var sectionTop = guestScrollSection.getBoundingClientRect().top;
      var scrollProgress = Math.max(0, Math.min(1, -sectionTop / scrollableHeight));
      var easedProgress = easeInOutCubic(scrollProgress);
      
      // Full reveal distance: banner width minus viewport width
      var translateX = easedProgress * scrollDistance;
      
      // Smooth lerp interpolation for cinematic feel
      currentTranslateX = lerp(currentTranslateX, translateX, lerpFactor);

      guestScrollImage.style.transform = 'translate3d(' + (-currentTranslateX) + 'px, 0, 0)';
      
      // Continue animation loop for smooth interpolation
      requestAnimationFrame(updateScrollAnimation);
    }

    function handleScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollAnimation);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateScrollAnimation, { passive: true });
    
    // Start animation loop
    requestAnimationFrame(updateScrollAnimation);
  }

  /* ---------- Tour card 3D tilt ---------- */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      var maxTilt = card.classList.contains('tour-card--upcoming') ? 4 : 7;

      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          'perspective(900px) rotateX(' + (-y * maxTilt) + 'deg) rotateY(' + (x * maxTilt) + 'deg) translateY(-8px)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Host photo parallax ---------- */
  var hostPhoto = document.querySelector('.host-grid .photo');
  if (hostPhoto && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var hostImg = hostPhoto.querySelector('.host-photo');
    if (hostImg) {
      window.addEventListener('scroll', function () {
        var rect = hostPhoto.getBoundingClientRect();
        var viewH = window.innerHeight;
        if (rect.top < viewH && rect.bottom > 0) {
          var progress = (viewH - rect.top) / (viewH + rect.height);
          var shift = (progress - 0.5) * 24;
          hostImg.style.transform = 'translateY(' + shift + 'px) scale(1.04)';
        }
      }, { passive: true });
    }
  }
});
