(function () {
  'use strict';

  /* Loader */
  window.addEventListener('load', function () {
    setTimeout(function () {
      document.getElementById('loader').classList.add('hide');
    }, 700);
  });

  /* Sticky nav + mobile menu */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.textContent = open ? '×' : '☰';
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      menu.classList.remove('open');
      burger.textContent = '☰';
      document.body.style.overflow = '';
    });
  });

  /* Active link highlight */
  var links = menu.querySelectorAll('a');
  var sections = ['home', 'story', 'details', 'schedule', 'gallery', 'rsvp']
    .map(function (id) { return document.getElementById(id); });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (l) {
          l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(function (s) { if (s) spy.observe(s); });

  /* Hero slideshow */
  var slides = document.querySelectorAll('.slide');
  var counter = document.getElementById('counter');
  var idx = 0;
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function show(i) {
    slides[idx].classList.remove('active');
    idx = (i + slides.length) % slides.length;
    slides[idx].classList.add('active');
    counter.textContent = pad(idx + 1) + ' / ' + pad(slides.length);
  }
  counter.textContent = '01 / ' + pad(slides.length);
  setInterval(function () { show(idx + 1); }, 6000);

  /* Scroll reveal */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        var siblings = e.target.parentElement.querySelectorAll('.reveal');
        var i = Array.prototype.indexOf.call(siblings, e.target);
        e.target.style.transitionDelay = (i % 4) * 0.12 + 's';
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(function (el) { io.observe(el); });

  /* Countdown: 16 January 2027, 10:00 AM (Ghana = UTC) */
  var target = new Date('2027-01-16T10:00:00Z').getTime();
  var ids = { d: 'd', h: 'h', m: 'm', s: 's' };
  function tick() {
    var diff = Math.max(0, target - Date.now());
    var v = {
      d: Math.floor(diff / 864e5),
      h: Math.floor(diff / 36e5) % 24,
      m: Math.floor(diff / 6e4) % 60,
      s: Math.floor(diff / 1e3) % 60
    };
    for (var k in ids) { document.getElementById(ids[k]).textContent = pad(v[k]); }
  }
  tick();
  setInterval(tick, 1000);

  /* Lightbox */
  var imgs = Array.prototype.slice.call(document.querySelectorAll('#gallery-grid img'));
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var cur = 0;
  function openLb(i) {
    cur = (i + imgs.length) % imgs.length;
    lbImg.style.opacity = 0;
    setTimeout(function () { lbImg.src = imgs[cur].src; lbImg.style.opacity = 1; }, 150);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  imgs.forEach(function (im, i) { im.parentElement.addEventListener('click', function () { openLb(i); }); });
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function (e) { e.stopPropagation(); openLb(cur - 1); });
  document.getElementById('lbNext').addEventListener('click', function (e) { e.stopPropagation(); openLb(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') openLb(cur - 1);
    if (e.key === 'ArrowRight') openLb(cur + 1);
  });
  var tx = 0;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) openLb(cur + (dx < 0 ? 1 : -1));
  });

  /* RSVP: sends the response to WhatsApp +233531695014 */
  var form = document.getElementById('rsvpForm');
  var err = document.getElementById('formError');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('name').value.trim();
    var phone = document.getElementById('phone').value.trim();
    var guests = document.getElementById('guests').value;
    var attend = document.getElementById('attend').value;
    var message = document.getElementById('message').value.trim();
    if (!name || !phone || !guests || !attend) {
      err.textContent = 'Please fill in your name, phone, guests and attendance.';
      return;
    }
    err.textContent = '';
    var text = 'RSVP: Akwasi Emmanuel & Anita Amokuma Wedding\n' +
      'Name: ' + name + '\nPhone: ' + phone + '\nGuests: ' + guests +
      '\nAttending: ' + attend + (message ? '\nMessage: ' + message : '');
    window.open('https://wa.me/233531695014?text=' + encodeURIComponent(text), '_blank');
    form.reset();
  });

  /* Share */
  var toast = document.getElementById('toast');
  document.getElementById('shareBtn').addEventListener('click', function () {
    var data = {
      title: 'Akwasi & Anita | Wedding',
      text: 'You are invited to the wedding of Akwasi Emmanuel & Anita Amokuma, Saturday 16 January 2027.',
      url: location.href
    };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(function () {
        toast.classList.add('show');
        setTimeout(function () { toast.classList.remove('show'); }, 2200);
      });
    }
  });
})();
