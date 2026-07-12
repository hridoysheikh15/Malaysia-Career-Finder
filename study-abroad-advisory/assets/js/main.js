/* ==========================================================================
   PATHWISE — MAIN JAVASCRIPT
   Modular, self-contained feature blocks. Uses jQuery + vanilla JS.
   ========================================================================== */

(function ($) {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ *
   * 1. AOS INIT
   * ------------------------------------------------------------------ */
  function initAOS() {
    if (typeof AOS === 'undefined') return;
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      disable: reduceMotion
    });
  }

  /* ------------------------------------------------------------------ *
   * 2. STICKY / SHRINKING NAVBAR
   * ------------------------------------------------------------------ */
  function initStickyHeader() {
    var $header = $('#siteHeader');
    function onScroll() {
      if ($(window).scrollTop() > 40) {
        $header.addClass('scrolled');
      } else {
        $header.removeClass('scrolled');
      }
    }
    $(window).on('scroll', onScroll);
    onScroll();
  }

  /* ------------------------------------------------------------------ *
   * 3. SCROLL PROGRESS BAR
   * ------------------------------------------------------------------ */
  function initScrollProgress() {
    var $bar = $('#scrollProgress');
    function update() {
      var scrollTop = $(window).scrollTop();
      var docHeight = $(document).height() - $(window).height();
      var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      $bar.css('width', pct + '%');
    }
    $(window).on('scroll resize', update);
    update();
  }

  /* ------------------------------------------------------------------ *
   * 4. SMOOTH SCROLL + ACTIVE NAV / SCROLLSPY
   * ------------------------------------------------------------------ */
  function initSmoothScrollAndSpy() {
    // Smooth scroll for in-page anchors
    $('a[href^="#"]').on('click', function (e) {
      var targetId = $(this).attr('href');
      if (targetId === '#' || targetId.length < 2) return;
      var $target = $(targetId);
      if ($target.length) {
        e.preventDefault();
        var offset = $target.offset().top - 84;
        $('html, body').animate({ scrollTop: offset }, 650);
      }
    });

    // Basic scrollspy: highlight nav link for section in view
    var sections = $('section[id]');
    var $navLinks = $('.main-nav .nav-link');

    function onScrollSpy() {
      var scrollPos = $(window).scrollTop() + 120;
      sections.each(function () {
        var top = $(this).offset().top;
        var bottom = top + $(this).outerHeight();
        var id = $(this).attr('id');
        if (scrollPos >= top && scrollPos < bottom) {
          $navLinks.removeClass('active');
          $navLinks.filter('[href="#' + id + '"]').addClass('active');
        }
      });
    }
    $(window).on('scroll', onScrollSpy);
    onScrollSpy();
  }

  /* ------------------------------------------------------------------ *
   * 5. TYPED.JS HERO TEXT
   * ------------------------------------------------------------------ */
  function initTyped() {
    if (typeof Typed === 'undefined' || reduceMotion) {
      $('#typedHero').text('fits who you are.');
      return;
    }
    new Typed('#typedHero', {
      strings: ['fits who you are.', 'uses your real skills.', 'the data backs up.', 'you won\'t want to leave.'],
      typeSpeed: 42,
      backSpeed: 22,
      backDelay: 1800,
      loop: true,
      smartBackspace: true
    });
  }

  /* ------------------------------------------------------------------ *
   * 6. VANILLA-TILT
   * ------------------------------------------------------------------ */
  function initTilt() {
    if (typeof VanillaTilt === 'undefined' || reduceMotion) return;
    var els = document.querySelectorAll('[data-tilt]');
    VanillaTilt.init(els, {
      max: 8,
      speed: 400,
      glare: true,
      'max-glare': 0.15,
      scale: 1.02
    });
  }

  /* ------------------------------------------------------------------ *
   * 7. HERO MATCH RING + MOUSE PARALLAX
   * ------------------------------------------------------------------ */
  function initHeroRingAndParallax() {
    var ring = document.getElementById('matchRing');
    if (ring) {
      // Circumference for r=34 is ~213.6; animate to 94% match
      var circumference = 213.6;
      var percent = 0.94;
      setTimeout(function () {
        ring.style.strokeDashoffset = (circumference - circumference * percent) + '';
      }, 500);
    }

    if (reduceMotion) return;
    var mockup = document.getElementById('heroMockup');
    if (!mockup) return;
    document.addEventListener('mousemove', function (e) {
      var cx = window.innerWidth / 2;
      var cy = window.innerHeight / 2;
      var dx = (e.clientX - cx) / cx;
      var dy = (e.clientY - cy) / cy;
      mockup.style.transform = 'translate(' + (dx * 10) + 'px, ' + (dy * 10) + 'px)';
    });
  }

  /* ------------------------------------------------------------------ *
   * 8. COUNTUP.JS STATISTICS
   * ------------------------------------------------------------------ */
  function initCounters() {
    if (typeof countUp === 'undefined' && typeof window.countUp === 'undefined' && typeof CountUp === 'undefined') return;
    var Ctor = window.CountUp ? window.CountUp.CountUp || window.CountUp : null;
    var counters = document.querySelectorAll('.counter');
    if (!counters.length || !Ctor) return;

    var started = new WeakSet();

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !started.has(entry.target)) {
          started.add(entry.target);
          var el = entry.target;
          var target = parseFloat(el.getAttribute('data-target'));
          var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
          var suffix = el.getAttribute('data-suffix') || '';
          var instance = new Ctor(el, target, {
            duration: 2.2,
            decimalPlaces: decimals,
            suffix: suffix
          });
          instance.start();
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------ *
   * 11. FAQ ACCORDION ICON ROTATION (handled mostly via CSS ::after,
   *     this just ensures only-one-open feel is smooth via Bootstrap)
   * ------------------------------------------------------------------ */
  function initFaqNiceties() {
    $('.faq-accordion .accordion-button').on('click', function () {
      // Let Bootstrap handle collapse; this is just a hook point
      // for potential analytics or extra animation classes.
    });
  }

  /* ------------------------------------------------------------------ *
   * 12. CONTACT FORM VALIDATION + SUCCESS STATE
   * ------------------------------------------------------------------ */
  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;
    var $success = $('#formSuccess');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
      }

      form.classList.add('was-validated');

      // Simulate a successful send (wire up to your backend / form service here)
      $success.addClass('is-visible animate__fadeInUp');
      form.reset();
      form.classList.remove('was-validated');

      setTimeout(function () {
        $success.removeClass('is-visible animate__fadeInUp');
      }, 6000);
    });
  }

  /* ------------------------------------------------------------------ *
   * 13. NEWSLETTER FORM (footer)
   * ------------------------------------------------------------------ */
  function initNewsletterForm() {
    var form = document.getElementById('newsletterForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('nl-email');
      if (input.checkValidity()) {
        input.value = '';
        input.placeholder = 'Subscribed! Thank you.';
        setTimeout(function () { input.placeholder = 'you@example.com'; }, 4000);
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 14. BACK TO TOP BUTTON
   * ------------------------------------------------------------------ */
  function initBackToTop() {
    var $btn = $('#backToTop');
    $(window).on('scroll', function () {
      if ($(window).scrollTop() > 500) {
        $btn.addClass('is-visible');
      } else {
        $btn.removeClass('is-visible');
      }
    });
    $btn.on('click', function () {
      $('html, body').animate({ scrollTop: 0 }, 600);
    });
  }

  /* ------------------------------------------------------------------ *
   * 15. BUTTON RIPPLE EFFECT
   * ------------------------------------------------------------------ */
  function initRipple() {
    $('.btn-ripple').on('click', function (e) {
      var $btn = $(this);
      var offset = $btn.offset();
      var x = e.pageX - offset.left;
      var y = e.pageY - offset.top;
      var $ripple = $('<span class="ripple"></span>').css({
        left: x, top: y, width: 10, height: 10
      });
      $btn.append($ripple);
      setTimeout(function () { $ripple.remove(); }, 650);
    });
  }

  /* ------------------------------------------------------------------ *
   * 16. LOGO MARQUEE — pause handled in CSS via :hover
   * ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ *
   * 17. FOOTER YEAR
   * ------------------------------------------------------------------ */
  function initFooterYear() {
    var el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------ *
   * INIT ALL ON DOM READY
   * ------------------------------------------------------------------ */
  $(function () {
    initAOS();
    initStickyHeader();
    initScrollProgress();
    initSmoothScrollAndSpy();
    initTyped();
    initTilt();
    initHeroRingAndParallax();
    initCounters();
    initFaqNiceties();
    initContactForm();
    initNewsletterForm();
    initBackToTop();
    initRipple();
    initFooterYear();
  });

})(jQuery);
