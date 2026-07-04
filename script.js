/* ==========================================================================
   BADAN GIZI NASIONAL — LAYANAN PUBLIK
   script.js — Vanilla JS interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------------------------------------------------------
     AOS init (scroll reveal)
  --------------------------------------------------------- */
  if (window.AOS) {
    AOS.init({
      duration: 800,
      once: true,
      offset: 80,
      easing: 'ease-out-cubic'
    });
  }

  /* ---------------------------------------------------------
     NAVBAR: shrink + solid background on scroll
  --------------------------------------------------------- */
  const navbar = document.getElementById('mainNavbar');
  function handleNavbarScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  handleNavbarScroll();
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });

  // Close mobile menu after clicking a link
  document.querySelectorAll('#navMenu .nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      const collapseEl = document.getElementById('navMenu');
      if (collapseEl.classList.contains('show') && window.bootstrap) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseEl);
        bsCollapse.hide();
      }
    });
  });

  /* ---------------------------------------------------------
     HERO VIDEO: fallback to background image if it fails
  --------------------------------------------------------- */
  const heroSection = document.querySelector('.hero-section');
  const heroVideo = document.getElementById('heroVideo');

  function activateFallback() {
    heroSection.classList.add('video-failed');
  }

  if (heroVideo) {
    heroVideo.addEventListener('error', activateFallback, true);
    // If video has no playable source or fails to start within 3s, fallback
    setTimeout(function () {
      if (heroVideo.readyState === 0) {
        activateFallback();
      }
    }, 3000);
    heroVideo.addEventListener('stalled', activateFallback);
  } else {
    activateFallback();
  }

  /* ---------------------------------------------------------
     COUNTER ANIMATION (Statistik)
  --------------------------------------------------------- */
  const statNumbers = document.querySelectorAll('.stat-number');
  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(function (el) { counterObserver.observe(el); });

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1800;
    const startTime = performance.now();

    function formatNumber(n) {
      return n.toLocaleString('id-ID');
    }

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = formatNumber(current) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatNumber(target) + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------
     MITRA: build partner logos + filter tabs + infinite scroll
  --------------------------------------------------------- */
  const partners = [
    { name: 'Kementerian Kesehatan', cat: 'kementerian', icon: 'fa-hospital' },
    { name: 'Kementerian Pendidikan', cat: 'kementerian', icon: 'fa-graduation-cap' },
    { name: 'Kementerian Sosial', cat: 'kementerian', icon: 'fa-hands-holding-child' },
    { name: 'Pemprov DKI Jakarta', cat: 'pemda', icon: 'fa-building-columns' },
    { name: 'Pemprov Jawa Barat', cat: 'pemda', icon: 'fa-building-columns' },
    { name: 'Pemprov Jawa Timur', cat: 'pemda', icon: 'fa-building-columns' },
    { name: 'Universitas Indonesia', cat: 'universitas', icon: 'fa-graduation-cap' },
    { name: 'Institut Pertanian Bogor', cat: 'universitas', icon: 'fa-seedling' },
    { name: 'Universitas Gadjah Mada', cat: 'universitas', icon: 'fa-graduation-cap' },
    { name: 'RSUP Dr. Cipto Mangunkusumo', cat: 'rumahsakit', icon: 'fa-house-medical' },
    { name: 'RS Anak & Bunda Harapan Kita', cat: 'rumahsakit', icon: 'fa-house-medical' },
    { name: 'RSUD Provinsi', cat: 'rumahsakit', icon: 'fa-house-medical' },
    { name: 'Yayasan Peduli Gizi', cat: 'ngo', icon: 'fa-heart' },
    { name: 'World Food Programme', cat: 'ngo', icon: 'fa-globe' },
    { name: 'UNICEF Indonesia', cat: 'ngo', icon: 'fa-child' },
    { name: 'PT Pangan Sehat Nusantara', cat: 'swasta', icon: 'fa-industry' },
    { name: 'PT Agro Gizi Indonesia', cat: 'swasta', icon: 'fa-industry' },
    { name: 'PT Distribusi Pangan Nasional', cat: 'swasta', icon: 'fa-truck-fast' }
  ];

  const partnerTrack = document.getElementById('partnerTrack');
  const mitraTabs = document.querySelectorAll('.mitra-tab');

  function renderPartners(filter) {
    partnerTrack.innerHTML = '';
    const filtered = filter === 'all' ? partners : partners.filter(function (p) { return p.cat === filter; });
    const list = filtered.length ? filtered : partners;
    // Duplicate list for seamless infinite scroll
    const doubled = list.concat(list);
    doubled.forEach(function (p) {
      const card = document.createElement('div');
      card.className = 'partner-logo';
      card.innerHTML = '<i class="fa-solid ' + p.icon + '" aria-hidden="true"></i><span>' + p.name + '</span>';
      partnerTrack.appendChild(card);
    });
  }

  renderPartners('all');

  mitraTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      mitraTabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      renderPartners(tab.getAttribute('data-filter'));
    });
  });

  /* ---------------------------------------------------------
     GALLERY LIGHTBOX
  --------------------------------------------------------- */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item img'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.querySelector('.lightbox-close');
  const lightboxPrev = document.querySelector('.lightbox-prev');
  const lightboxNext = document.querySelector('.lightbox-next');
  let currentGalleryIndex = 0;

  function openLightbox(index) {
    currentGalleryIndex = index;
    lightboxImg.src = galleryItems[index].src;
    lightboxImg.alt = galleryItems[index].alt;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  galleryItems.forEach(function (img, index) {
    img.parentElement.addEventListener('click', function () { openLightbox(index); });
    img.parentElement.setAttribute('tabindex', '0');
    img.parentElement.setAttribute('role', 'button');
    img.parentElement.setAttribute('aria-label', 'Perbesar gambar: ' + img.alt);
    img.parentElement.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(index); }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', function () {
    currentGalleryIndex = (currentGalleryIndex - 1 + galleryItems.length) % galleryItems.length;
    openLightbox(currentGalleryIndex);
  });
  if (lightboxNext) lightboxNext.addEventListener('click', function () {
    currentGalleryIndex = (currentGalleryIndex + 1) % galleryItems.length;
    openLightbox(currentGalleryIndex);
  });
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightboxPrev.click();
    if (e.key === 'ArrowRight') lightboxNext.click();
  });

  /* ---------------------------------------------------------
     VIDEO PROFIL MODAL
  --------------------------------------------------------- */
  const videoPlayBtn = document.getElementById('videoPlayBtn');
  const videoModal = document.getElementById('videoModal');
  const videoModalFrame = document.getElementById('videoModalFrame');
  const videoModalClose = document.querySelector('.video-modal-close');
  const VIDEO_EMBED_URL = 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0';

  if (videoPlayBtn) {
    videoPlayBtn.addEventListener('click', function () {
      videoModalFrame.src = VIDEO_EMBED_URL;
      videoModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  }
  function closeVideoModal() {
    videoModal.classList.remove('active');
    videoModalFrame.src = '';
    document.body.style.overflow = '';
  }
  if (videoModalClose) videoModalClose.addEventListener('click', closeVideoModal);
  if (videoModal) {
    videoModal.addEventListener('click', function (e) {
      if (e.target === videoModal) closeVideoModal();
    });
  }

  /* ---------------------------------------------------------
     FEEDBACK FORM VALIDATION + SUCCESS TOAST
  --------------------------------------------------------- */
  const feedbackForm = document.getElementById('feedbackForm');
  const toastNotif = document.getElementById('toastNotif');
  const toastClose = document.querySelector('.toast-close');
  let toastTimeout;

  function showToast() {
    toastNotif.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(hideToast, 6000);
  }
  function hideToast() {
    toastNotif.classList.remove('show');
  }
  if (toastClose) toastClose.addEventListener('click', hideToast);

  if (feedbackForm) {
    feedbackForm.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();

      if (!feedbackForm.checkValidity()) {
        feedbackForm.classList.add('was-validated');
        const firstInvalid = feedbackForm.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      feedbackForm.classList.add('was-validated');
      showToast();
      feedbackForm.reset();
      feedbackForm.classList.remove('was-validated');
    });
  }

  /* ---------------------------------------------------------
     BUTTON RIPPLE EFFECT
  --------------------------------------------------------- */
  document.querySelectorAll('.btn-hero-primary, .btn-hero-secondary, .btn-submit-form, .btn-cta-nav').forEach(function (btn) {
    btn.style.position = btn.style.position || 'relative';
    btn.style.overflow = 'hidden';
    btn.addEventListener('click', function (e) {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple-effect';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 650);
    });
  });

  /* ---------------------------------------------------------
     BACK TO TOP BUTTON
  --------------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }, { passive: true });

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------------------------------------------------
     SMOOTH SCROLL FOR ANCHOR LINKS (with navbar offset)
  --------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = anchor.getAttribute('href');
      if (href.length <= 1) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

});