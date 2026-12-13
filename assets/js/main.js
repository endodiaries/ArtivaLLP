/* ARTIVA: small, dependency-free enhancements. The site works without this file. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  /* ---------- Scroll reveals and wave dividers ---------- */
  var revealables = document.querySelectorAll('.reveal, .soundline, .route');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Practice rows: a small photo floats beside the row ---------- */
  var peek = document.querySelector('.practice__peek');
  var list = document.querySelector('.practice__list');
  if (peek && list) {
    var peekImg = peek.querySelector('[data-peek-img]');
    var show = function (li) {
      if (peekImg && li.dataset.photo && peekImg.getAttribute('src') !== li.dataset.photo) { peekImg.src = li.dataset.photo; if (li.dataset.alt) peekImg.alt = li.dataset.alt; }
      peek.style.setProperty('--y', (li.offsetTop + li.offsetHeight / 2) + 'px');
      peek.classList.add('is-on');
    };
    var hide = function () { peek.classList.remove('is-on'); };
    list.querySelectorAll('li').forEach(function (li) {
      li.addEventListener('mouseenter', function () { show(li); });
      li.addEventListener('focusin', function () { show(li); });
    });
    list.addEventListener('mouseleave', hide);
    list.addEventListener('focusout', function (e) {
      if (!list.contains(e.relatedTarget)) hide();
    });
  }

  /* ---------- Enquiry form ---------- */
  var form = document.querySelector('form.form');
  if (form) {
    // Practice-area pages link to contact/?help=<area>; preselect it.
    try {
      var wanted = new URLSearchParams(window.location.search).get('help');
      var helpSelect = form.querySelector('#f-help');
      if (wanted && helpSelect) {
        Array.prototype.forEach.call(helpSelect.options, function (opt) {
          if (opt.text === wanted) helpSelect.value = opt.value || opt.text;
        });
      }
    } catch (err) { /* older browsers: leave the select alone */ }

    var status = form.querySelector('.form__status');
    var submit = form.querySelector('[type="submit"]');

    var clearError = function (field) {
      field.removeAttribute('aria-invalid');
      var err = document.getElementById(field.id + '-error');
      if (err) err.remove();
      var hint = field.id === 'f-message' ? 'f-message-hint' : '';
      if (hint) field.setAttribute('aria-describedby', hint); else field.removeAttribute('aria-describedby');
    };

    var showError = function (field, message) {
      field.setAttribute('aria-invalid', 'true');
      var err = document.createElement('p');
      err.className = 'field__error';
      err.id = field.id + '-error';
      err.textContent = message;
      field.insertAdjacentElement('afterend', err);
      var described = field.getAttribute('aria-describedby');
      field.setAttribute('aria-describedby', (described ? described + ' ' : '') + err.id);
    };

    var messages = {
      'f-name': 'Please tell us your name.',
      'f-email': 'Please enter an email address we can reply to, like name@example.com.',
      'f-role': 'Please choose what you do.',
      'f-help': 'Please choose what you need help with, or "Not sure yet".',
      'f-message': 'Please add a few lines about your project.'
    };

    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) clearError(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      form.querySelectorAll('[required]').forEach(function (field) {
        clearError(field);
        if (!field.checkValidity()) {
          showError(field, messages[field.id] || 'Please complete this field.');
          firstInvalid = firstInvalid || field;
        }
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      // Honeypot: bots fill hidden fields. Pretend success, send nothing.
      if (form.elements.company && form.elements.company.value) { done(); return; }

      submit.disabled = true;
      submit.firstChild.textContent = 'Sending… ';

      var data = new FormData(form);
      // Netlify strips data-netlify when it publishes the page, so detect Formspree instead:
      // a Formspree action gets JSON; everything else is sent to Netlify Forms, URL-encoded, with form-name.
      var isFormspree = /formspree\.io/.test(form.getAttribute('action') || '');
      if (!isFormspree && !data.has('form-name')) data.append('form-name', form.getAttribute('name') || 'enquiry');
      var request = isFormspree
        ? fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        : fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(data).toString()
          });

      request
        .then(function (res) { if (!res.ok) throw new Error(res.status); done(); })
        .catch(function () {
          status.innerHTML = '<strong>That didn’t send.</strong>Please try again in a moment, or email us directly.';
          submit.disabled = false;
          submit.firstChild.textContent = 'Send your enquiry ';
        });
    });

    function done() {
      form.classList.add('is-sent');
      status.innerHTML = '<strong>Thank you. Your enquiry is with us.</strong>We will reply by email to arrange a first conversation.';
      status.setAttribute('tabindex', '-1');
      status.focus();
    }
  }

  /* ---------- Footer year ---------- */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
