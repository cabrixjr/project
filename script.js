/* Project form: WhatsApp hand-off + EmailJS copy (REST, no SDK needed) */

document.addEventListener('DOMContentLoaded', function () {

  // Dynamic year
  const yearElem = document.getElementById('year');
  if (yearElem) yearElem.textContent = new Date().getFullYear();

  // Mobile navigation
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- 3D BUILD SHOWCASE ---------------- */
  const stage = document.getElementById('showcaseStage');
  const builds = stage ? Array.prototype.slice.call(stage.querySelectorAll('.build-card')) : [];
  const workDots = document.getElementById('workDots');
  const showPrev = document.getElementById('showPrev');
  const showNext = document.getElementById('showNext');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let activeBuild = 0;
  let buildTimer = null;

  function layoutBuilds() {
    if (!builds.length) return;
    const mobile = window.innerWidth < 760;
    const total = builds.length;
    let activeHeight = 0;

    builds.forEach(function (card, i) {
      let off = i - activeBuild;
      if (off > total / 2) off -= total;
      if (off < -total / 2) off += total;
      const abs = Math.abs(off);

      if (mobile) {
        card.style.transform = 'translateX(calc(-50% + ' + (off * 100) + '%))';
      } else {
        card.style.transform =
          'translateX(calc(-50% + ' + (off * 340) + 'px))' +
          ' translateZ(' + (-abs * 160) + 'px)' +
          ' rotateY(' + (off * -20) + 'deg)' +
          ' scale(' + (1 - abs * 0.12) + ')';
      }

      const show = mobile ? abs === 0 : abs <= 1;
      card.style.opacity = abs === 0 ? '1' : (show ? '0.85' : '0');
      card.style.zIndex = String(10 - abs);
      card.style.pointerEvents = show ? 'auto' : 'none';
      card.classList.toggle('is-active', abs === 0);

      if (abs === 0) activeHeight = card.offsetHeight;
    });

    if (stage) stage.style.height = (activeHeight || 460) + 'px';

    if (workDots) {
      Array.prototype.forEach.call(workDots.children, function (dot, idx) {
        dot.classList.toggle('active', idx === activeBuild);
      });
    }
  }

  function goToBuild(i) {
    if (!builds.length) return;
    activeBuild = (i + builds.length) % builds.length;
    layoutBuilds();
  }

  function stopBuilds() {
    if (buildTimer) {
      clearInterval(buildTimer);
      buildTimer = null;
    }
  }

  function startBuilds() {
    if (reduceMotion) return;
    stopBuilds();
    buildTimer = setInterval(function () { goToBuild(activeBuild + 1); }, 6000);
  }

  if (builds.length) {
    if (workDots) {
      builds.forEach(function (_, i) {
        const dot = document.createElement('button');
        dot.className = 'work-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Show build ' + (i + 1));
        dot.addEventListener('click', function () { goToBuild(i); });
        workDots.appendChild(dot);
      });
    }

    if (showPrev) showPrev.addEventListener('click', function () { goToBuild(activeBuild - 1); });
    if (showNext) showNext.addEventListener('click', function () { goToBuild(activeBuild + 1); });

    builds.forEach(function (card, i) {
      card.addEventListener('click', function () {
        if (i !== activeBuild) goToBuild(i);
      });
    });

    const showcaseWrap = document.querySelector('.showcase-wrap');
    if (showcaseWrap) {
      showcaseWrap.addEventListener('mouseenter', stopBuilds);
      showcaseWrap.addEventListener('mouseleave', startBuilds);
      showcaseWrap.addEventListener('focusin', stopBuilds);
      showcaseWrap.addEventListener('focusout', startBuilds);
    }

    if (finePointer && !reduceMotion) {
      builds.forEach(function (card) {
        const frame = card.querySelector('.build-frame');
        if (!frame) return;

        card.addEventListener('pointermove', function (e) {
          if (!card.classList.contains('is-active')) return;
          const rect = card.getBoundingClientRect();
          const dx = (e.clientX - rect.left) / rect.width - 0.5;
          const dy = (e.clientY - rect.top) / rect.height - 0.5;
          frame.style.setProperty('--tilt-y', (dx * 9).toFixed(2) + 'deg');
          frame.style.setProperty('--tilt-x', (-dy * 7).toFixed(2) + 'deg');
        });

        card.addEventListener('pointerleave', function () {
          frame.style.setProperty('--tilt-y', '0deg');
          frame.style.setProperty('--tilt-x', '0deg');
        });
      });
    }

    layoutBuilds();
    window.addEventListener('resize', layoutBuilds);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(layoutBuilds);
    }
    startBuilds();
  }

  /* ---------------- 3D TILT ON SERVICE & PRODUCT CARDS ---------------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.service-card, .product-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        const rect = card.getBoundingClientRect();
        const dx = (e.clientX - rect.left) / rect.width - 0.5;
        const dy = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--tilt-y', (dx * 5).toFixed(2) + 'deg');
        card.style.setProperty('--tilt-x', (-dy * 4).toFixed(2) + 'deg');
      });

      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--tilt-y', '0deg');
        card.style.setProperty('--tilt-x', '0deg');
      });
    });
  }

  /* ---------------- SCROLL REVEAL ---------------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('reveal-ready');
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll(
      '.section-head, .section-head-row, .about-copy, .about-panel, .why-card, .process-grid li, .plan-side, .order-form, .faq-list, .cta-inner'
    ).forEach(function (el) {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ---------------- SERVICES ---------------- */
  const services = [
    { id: 'ecommerce', name: 'E-commerce websites', tagline: 'Sell online with secure checkout and mobile money built in.', low: '850,000', high: '2,000,000' },
    { id: 'small-org', name: 'Small organisational websites', tagline: 'A clean, professional site to introduce your business online.', low: '250,000', high: '550,000' },
    { id: 'large-org', name: 'Large organisational websites', tagline: 'Full-scale site for organisations with multiple departments.', low: '700,000', high: '2,500,000' },
    { id: 'restaurant', name: 'Restaurant websites', tagline: 'Menus, gallery and online ordering that make mouths water.', low: '500,000', high: '1,500,000' },
    { id: 'portals', name: 'School & office portals', tagline: 'Manage students, staff and records in one dashboard.', low: '300,000', high: '1,000,000' },
    { id: 'booking', name: 'Booking systems', tagline: 'Let clients book appointments or services in a few taps.', low: '400,000', high: '1,500,000' },
    { id: 'apps', name: 'Mobile apps (Android & iOS)', tagline: 'Native-feeling apps built for your business, on both stores.', low: '1,000,000', high: '5,000,000' },
    { id: 'student', name: 'Student test projects', tagline: 'Academic project builds for university and college coursework.', low: '200,000', high: '500,000' },
    { id: 'maintenance', name: 'Website care & updates', tagline: 'Ongoing updates, fixes and improvements for an existing site.', low: '200,000', high: '800,000' },
    { id: 'software', name: 'Custom software', tagline: 'Business systems, integrations and data migrations.', low: '800,000', high: '4,000,000' },
    { id: 'marketing', name: 'Marketing & SEO', tagline: 'Search, local listings, content and digital campaigns.', low: '350,000', high: '1,500,000' },
    { id: 'ai', name: 'AI & automation', tagline: 'Practical assistants and workflows that cut repeat work.', low: '600,000', high: '3,000,000' },
    { id: 'branding', name: 'Branding & design', tagline: 'Logo, colours and templates for your digital presence.', low: '300,000', high: '1,200,000' },
    { id: 'consultancy', name: 'Digital consultancy', tagline: 'A clear plan for your next digital investment.', low: '250,000', high: '900,000' }
  ];

  const grid = document.getElementById('servicesGrid');
  const select = document.getElementById('service');

  if (grid) {
    services.forEach(function (s, i) {
      const card = document.createElement('a');
      card.className = 'service-card';
      card.href = 'service-' + s.id + '.html';
      card.setAttribute('aria-label', s.name + ' — details, price and what we need from you');
      card.innerHTML =
        '<span class="service-index">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<h3>' + s.name + '</h3>' +
        '<p class="tagline">' + s.tagline + '</p>' +
        '<div class="price-tag"><small>Starting from</small><strong>TSh ' + s.low + ' – ' + s.high + '</strong></div>' +
        '<span class="service-more">What it costs and why</span>';
      grid.appendChild(card);
    });
  }

  if (select) {
    services.forEach(function (s) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name;
      select.appendChild(opt);
    });
  }

  /* ---------------- DOMAIN & HOSTING BUTTONS ---------------- */
  const messageField = document.getElementById('message');
  document.querySelectorAll('.domain-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.dataset.domain || 'a domain';
      if (messageField && !messageField.value.trim()) {
        messageField.value = 'I would like to set up ' + item + '. My business name is …';
      }
      const orderSec = document.getElementById('order');
      if (orderSec) orderSec.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('name');
      if (nameInput) nameInput.focus({ preventScroll: true });
    });
  });

  /* ---------------- REVIEWS ---------------- */
  const reviews = [
    { name: 'Amina R.', role: 'Boutique owner, Kariakoo', quote: 'AJ Web Solutions built our shop site in two weeks and our online orders picked up almost right away.' },
    { name: 'Juma K.', role: 'Salon owner, Mikocheni', quote: 'The booking system runs so smooth — clients book their own slots and we barely get phone calls now.' },
    { name: 'Grace M.', role: 'Restaurant manager, Masaki', quote: 'Our menu page looks amazing and orders come straight through to our WhatsApp. Customers love it.' },
    { name: 'Baraka S.', role: 'Deputy head teacher', quote: 'The school portal made tracking student progress so much easier for our whole staff room.' },
    { name: 'Fatuma H.', role: 'Small business owner', quote: 'Fast delivery, fair price, and they still support us months after launch whenever we need changes.' },
    { name: 'Elias T.', role: 'NGO program officer', quote: 'Professional team that actually understood what our organisation needed, not just a generic template.' }
  ];

  const slidesWrap = document.getElementById('reviewSlides');
  const dotsWrap = document.getElementById('reviewDots');
  let currentReview = 0;

  if (slidesWrap && dotsWrap) {
    reviews.forEach(function (r, i) {
      const slide = document.createElement('div');
      slide.className = 'review-card';
      slide.innerHTML =
        '<div class="stars">★★★★★</div>' +
        '<p class="review-quote">“' + r.quote + '”</p>' +
        '<div class="review-name">' + r.name + '</div>' +
        '<div class="review-role">' + r.role + '</div>';
      slidesWrap.appendChild(slide);

      const dot = document.createElement('button');
      dot.setAttribute('aria-label', 'Review ' + (i + 1));
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', function () { goToReviewSlide(i); });
      dotsWrap.appendChild(dot);
    });

    function goToReviewSlide(i) {
      currentReview = (i + reviews.length) % reviews.length;
      slidesWrap.style.transform = 'translateX(-' + currentReview * 100 + '%)';
      Array.prototype.forEach.call(dotsWrap.children, function (d, idx) {
        d.classList.toggle('active', idx === currentReview);
      });
    }

    const reviewPrev = document.getElementById('reviewPrev');
    const reviewNext = document.getElementById('reviewNext');
    if (reviewPrev) reviewPrev.addEventListener('click', function () { goToReviewSlide(currentReview - 1); });
    if (reviewNext) reviewNext.addEventListener('click', function () { goToReviewSlide(currentReview + 1); });

    let autoReviewSlide = setInterval(function () { goToReviewSlide(currentReview + 1); }, 6000);
    const reviewWrap = document.querySelector('.reviews-slider');
    if (reviewWrap) {
      reviewWrap.addEventListener('mouseenter', function () { clearInterval(autoReviewSlide); });
      reviewWrap.addEventListener('mouseleave', function () {
        autoReviewSlide = setInterval(function () { goToReviewSlide(currentReview + 1); }, 6000);
      });
    }
  }

  /* ---------------- FAQ ---------------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', function () {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function (other) {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-q');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------- ORDER FORM ---------------- */
  const orderForm = document.getElementById('orderForm');
  const statusDiv = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  const WA_NUMBER = '255612442097';
  const MAIL_SERVICE = 'service_m2es8ke';
  const MAIL_KEY = 'bAUXeTgnzlvgLP4bN';
  const MAIL_TEMPLATES = ['template_79517jk', 'template_cv93g1l'];

  function mailPlan(templateId, params) {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 12000);
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: MAIL_SERVICE,
        template_id: templateId,
        user_id: MAIL_KEY,
        template_params: params
      }),
      signal: controller.signal
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error('Email response ' + res.status);
      return res.text();
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function readPlan() {
      const nameVal = document.getElementById('name').value.trim();
      const emailVal = document.getElementById('email').value.trim();
      const phoneField = document.getElementById('phone');
      const phoneVal = phoneField ? phoneField.value.trim() : '';
      const businessField = document.getElementById('business');
      const businessVal = businessField ? businessField.value.trim() : '';
      const timelineVal = document.getElementById('timeline').value;
      const selectedService = services.find(function (s) { return s.id === select.value; });
      const serviceVal = selectedService
        ? selectedService.name
        : select.options[select.selectedIndex].text;
      const audienceField = document.getElementById('audience');
      const audienceVal = audienceField ? audienceField.value.trim() : '';
      const goalVal = document.getElementById('message').value.trim();
      const contentField = document.getElementById('contentReady');
      const contentVal = contentField ? contentField.value : '';
      const featureVal = Array.prototype.map.call(
        document.querySelectorAll('input[name="features"]:checked'),
        function (box) { return box.value; }
      ).join(', ') || 'None selected';

      const messageVal = goalVal + (audienceVal ? '\n\nWho it should help: ' + audienceVal : '');

      const templateParams = {
        from_name: nameVal,
        from_email: emailVal,
        phone: phoneVal || 'Not given',
        business: businessVal || 'Not given',
        service: serviceVal,
        timeline: timelineVal,
        audience: audienceVal || 'Not given',
        goal: goalVal || 'Not given',
        features: featureVal,
        content: contentVal,
        message: messageVal
      };

    return {
      params: templateParams,
      text: [
        'New project plan — AJ Web Solutions',
        '',
        'Name: ' + nameVal,
        'Email: ' + emailVal,
        'Phone: ' + (phoneVal || 'Not given'),
        'Business: ' + (businessVal || 'Not given'),
        'Planning: ' + serviceVal,
        'Timeline: ' + timelineVal,
        'Who it should help: ' + (audienceVal || 'Not given'),
        'Goal: ' + (goalVal || 'Not given'),
        'Features: ' + featureVal,
        'Content: ' + contentVal
      ].join('\n')
    };
  }

  function waUrlFor(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  // Direct WhatsApp button: no email service involved, so it always works.
  const waBtn = document.getElementById('waBtn');
  if (waBtn && orderForm) {
    waBtn.addEventListener('click', function () {
      if (!orderForm.checkValidity()) {
        orderForm.reportValidity();
        return;
      }
      window.open(waUrlFor(readPlan().text), '_blank');
    });
  }

  if (orderForm) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const plan = readPlan();
      const waUrl = waUrlFor(plan.text);
      const waLink = '<a href="' + waUrl + '" target="_blank" rel="noopener">Open WhatsApp</a>';

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      statusDiv.className = 'submit-status';
      statusDiv.textContent = 'Sending your plan…';

      Promise.all(MAIL_TEMPLATES.map(function (id) { return mailPlan(id, plan.params); }))
        .then(function () {
          statusDiv.className = 'submit-status ok';
          statusDiv.innerHTML = 'Thank you. Your plan went to our team and a confirmation is on its way to you. You can also send it on WhatsApp: ' + waLink + '.';
          orderForm.reset();
        })
        .catch(function (error) {
          console.warn('Email copy failed:', error);
          statusDiv.className = 'submit-status err';
          statusDiv.innerHTML = 'The email did not go through. Your details are saved in this page — ' + waLink + ' and press send. Or call +255 612 442 097.';
        })
        .then(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send project plan';
        });
    });
  }

});
