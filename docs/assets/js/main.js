/* SMART CENTRE — інтерактивність сайту (без залежностей) */
(() => {
  'use strict';
  const d = document;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('js');

  /* ---------- analytics hook (працює, якщо підключені gtag / fbq) ---------- */
  const track = (event, params = {}) => {
    try {
      if (window.gtag) window.gtag('event', event, params);
      if (window.fbq && event === 'generate_lead') window.fbq('track', 'Lead', params);
      if (window.dataLayer) window.dataLayer.push({ event, ...params });
    } catch (e) { /* no-op */ }
  };
  d.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track="call"]');
    if (a) track('click_call', { location: d.body.className });
  });

  /* ---------- header ---------- */
  const hdr = $('[data-header]');
  const onScroll = () => { if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 10); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
  const burger = $('[data-burger]');
  const setNav = (open) => {
    d.body.classList.toggle('nav-open', open);
    burger && burger.setAttribute('aria-expanded', String(open));
    burger && burger.querySelector('.sr') && (burger.querySelector('.sr').textContent = open ? 'Закрити меню' : 'Меню');
  };
  burger && burger.addEventListener('click', () => setNav(!d.body.classList.contains('nav-open')));
  $$('#site-nav a').forEach((a) => a.addEventListener('click', () => setNav(false)));
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.body.classList.contains('nav-open')) { setNav(false); burger.focus(); } });
  window.matchMedia('(min-width: 1001px)').addEventListener('change', (m) => m.matches && setNav(false));

  /* ---------- reveal on scroll ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else revealEls.forEach((el) => el.classList.add('is-in'));

  /* ---------- phone mask ---------- */
  // Повертає національний номер у форматі 0XXXXXXXXX (до 10 цифр)
  const digitsOf = (v) => {
    v = String(v).trim();
    let x;
    if (v.startsWith('+38')) x = v.slice(3).replace(/\D/g, '');
    else {
      x = v.replace(/\D/g, '');
      if (x.startsWith('380')) x = x.slice(2);
      else if (x.startsWith('38') && x.length > 10) x = x.slice(2);
      else if (x.startsWith('80') && x.length === 11) x = x.slice(1);
    }
    if (x.startsWith('00')) x = x.slice(1);
    if (x.startsWith('0380')) x = x.slice(3); // користувач ввів код країни поверх маски
    if (x && x[0] !== '0') x = '0' + x;
    return x.slice(0, 10);
  };
  const formatPhone = (x) => {
    if (!x) return '';
    let out = '+38 (' + x.slice(0, 3);
    if (x.length >= 3) out += ') ';
    if (x.length > 3) out += x.slice(3, 6);
    if (x.length > 6) out += '-' + x.slice(6, 8);
    if (x.length > 8) out += '-' + x.slice(8, 10);
    return out;
  };
  $$('[data-phone]').forEach((inp) => {
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+38 (0'; });
    inp.addEventListener('blur', () => { if (digitsOf(inp.value).length <= 1) inp.value = ''; });
    inp.addEventListener('input', (e) => {
      if (e.inputType && e.inputType.startsWith('delete')) {
        const x = digitsOf(inp.value);
        inp.value = x.length ? formatPhone(x) : '';
        return;
      }
      inp.value = formatPhone(digitsOf(inp.value));
      clearError(inp);
    });
  });

  /* ---------- validation ---------- */
  const fieldOf = (inp) => inp.closest('.field');
  const setError = (inp, msg) => {
    const f = fieldOf(inp);
    if (!f) return;
    f.classList.add('is-invalid');
    inp.setAttribute('aria-invalid', 'true');
    let err = f.querySelector('.field__error');
    if (!err) { err = d.createElement('p'); err.className = 'field__error'; f.appendChild(err); }
    err.textContent = msg;
  };
  const clearError = (inp) => {
    const f = fieldOf(inp);
    if (!f) return;
    f.classList.remove('is-invalid');
    inp.removeAttribute('aria-invalid');
    const err = f.querySelector('.field__error');
    if (err) err.textContent = '';
  };
  const validate = (form) => {
    let firstBad = null;
    const name = form.elements.name;
    const phone = form.elements.phone;
    if (name) {
      if (name.value.trim().length < 2) { setError(name, "Вкажіть, будь ласка, ім'я"); firstBad = firstBad || name; } else clearError(name);
    }
    if (phone) {
      if (digitsOf(phone.value).length !== 10) { setError(phone, 'Введіть номер у форматі +38 (0XX) XXX-XX-XX'); firstBad = firstBad || phone; } else clearError(phone);
    }
    if (firstBad) firstBad.focus();
    return !firstBad;
  };
  $$('[data-lead-form] .field__input').forEach((inp) => inp.addEventListener('input', () => fieldOf(inp)?.classList.contains('is-invalid') && inp.name === 'name' && inp.value.trim().length >= 2 && clearError(inp)));

  /* ---------- lead submit ---------- */
  const endpoint = d.body.dataset.leadEndpoint || '';
  const email = d.body.dataset.email || '';
  const collect = (form) => {
    const fd = new FormData(form);
    const data = {};
    fd.forEach((v, k) => { if (String(v).trim()) data[k] = String(v).trim(); });
    data.page = d.title;
    data.url = location.href;
    return data;
  };
  const showDone = (form, mode) => {
    form.classList.add('is-done');
    const done = form.querySelector('.lead__done');
    if (!done) return;
    if (mode === 'mail') {
      done.querySelector('[data-done-title]').textContent = 'Майже готово!';
      done.querySelector('[data-done-text]').textContent = 'Ми відкрили лист із вашою заявкою — натисніть «Надіслати» у поштовому застосунку.';
    }
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
  };
  const labels = { name: "Ім'я", phone: 'Телефон', comment: 'Коментар', context: 'Звідки заявка', car: 'Авто', interest: 'Цікавить', budget: 'Бюджет', page: 'Сторінка', url: 'URL' };
  const submitLead = async (form) => {
    if (!validate(form)) return;
    const data = collect(form);
    form.classList.add('is-sending');
    const btn = form.querySelector('button[type="submit"] span');
    const label = btn && btn.textContent;
    if (btn) btn.textContent = 'Надсилаємо…';
    let mode = 'ok';
    try {
      if (endpoint) {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } else {
        throw new Error('no-endpoint');
      }
    } catch (err) {
      // Резервний канал: лист на пошту з уже заповненою заявкою
      const body = Object.entries(data).map(([k, v]) => `${labels[k] || k}: ${v}`).join('\n');
      const subject = `Заявка з сайту: ${data.context || 'SMART CENTRE'}`;
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      mode = 'mail';
    }
    form.classList.remove('is-sending');
    if (btn) btn.textContent = label;
    track('generate_lead', { form: data.context || '' });
    showDone(form, mode);
  };
  $$('[data-lead-form]').forEach((form) => {
    form.addEventListener('submit', (e) => { e.preventDefault(); submitLead(form); });
  });

  /* ---------- lead modal ---------- */
  const modal = $('#lead-modal');
  let opener = null;
  const resetForm = (form) => {
    form.reset();
    form.classList.remove('is-done', 'is-sending');
    const done = form.querySelector('.lead__done');
    if (done) done.hidden = true;
    $$('.field__input', form).forEach(clearError);
  };
  const openModal = (btn) => {
    if (!modal) return;
    opener = btn;
    const form = $('form', modal);
    resetForm(form);
    $('[data-modal-title]', modal).textContent = btn.dataset.leadTitle || 'Залишити заявку';
    form.elements.context.value = btn.dataset.leadContext || '';
    form.elements.car.value = btn.dataset.car || '';
    const carBox = $('[data-modal-car]', modal);
    const sub = $('[data-modal-sub]', modal);
    if (btn.dataset.car) {
      const img = $('.gal__slide img') || $('.card__media img');
      carBox.innerHTML = '';
      if (img && d.body.classList.contains('page-car')) {
        const i = d.createElement('img'); i.src = img.currentSrc || img.src; i.alt = ''; carBox.appendChild(i);
      }
      const t = d.createElement('div');
      const parts = btn.dataset.car.split(', ');
      t.innerHTML = '<strong></strong><span></span>';
      t.querySelector('strong').textContent = parts[0];
      t.querySelector('span').textContent = parts.slice(1, 2).join(', ');
      carBox.appendChild(t);
      carBox.hidden = false;
      sub.textContent = 'Залиште контакти — менеджер передзвонить, відповість на запитання та домовиться про огляд.';
    } else {
      carBox.hidden = true;
      sub.textContent = 'Залиште контакти — менеджер передзвонить, уточнить побажання та запропонує варіанти.';
    }
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    d.body.classList.add('modal-open');
    setNav(false);
    setTimeout(() => form.elements.name.focus(), 60);
    track('open_lead_form', { context: btn.dataset.leadContext || '' });
  };
  const closeModal = () => {
    if (!modal) return;
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  };
  if (modal) {
    modal.addEventListener('close', () => { d.body.classList.remove('modal-open'); opener && opener.focus && opener.focus(); });
    modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
  }
  d.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lead]');
    if (btn) { e.preventDefault(); openModal(btn); }
  });

  /* ---------- hero reel: пауза, коли стрічка поза екраном ---------- */
  const reel = $('[data-reel]');
  if (reel && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => reel.classList.toggle('is-off', !en.isIntersecting)).observe(reel);
  }

  /* ---------- spotlight за курсором (картки, плитки) ---------- */
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    d.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('[data-spot]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
    // друге фото авто при наведенні — підвантажується лише на першому hover
    d.addEventListener('pointerover', (e) => {
      const media = e.target.closest && e.target.closest('.card__media[data-alt]');
      if (!media || media.dataset.altLoaded) return;
      media.dataset.altLoaded = '1';
      const im = new Image();
      im.className = 'card__alt';
      im.alt = '';
      im.decoding = 'async';
      im.onload = () => requestAnimationFrame(() => im.classList.add('is-ready'));
      im.src = media.dataset.alt;
      media.insertBefore(im, media.querySelector('.card__badges'));
    });
  }

  /* ---------- лічильники ---------- */
  const counters = $$('[data-count-to]');
  if (counters.length && 'IntersectionObserver' in window && !reduced) {
    const fmtN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target;
      const to = +el.dataset.countTo;
      const pre = el.dataset.prefix || '';
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1400);
        el.textContent = pre + fmtN(Math.round(to * (1 - Math.pow(1 - k, 4))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    counters.forEach((el) => { el.textContent = (el.dataset.prefix || '') + '0'; cio.observe(el); });
  }

  /* ---------- quick search (головна) ---------- */
  const qs = $('[data-qs]');
  if (qs) {
    let index = [];
    try { index = JSON.parse($('[data-qs-index]', qs).textContent); } catch (e) { /* */ }
    const out = $('[data-qs-count]', qs);
    const upd = () => {
      const m = qs.elements.make.value, mx = +qs.elements.max.value || Infinity, f = qs.elements.fuel.value;
      const n = index.filter(([mk, p, fu]) => (!m || mk === m) && p <= mx && (!f || fu === f)).length;
      out.textContent = n;
    };
    qs.addEventListener('change', upd);
    qs.addEventListener('submit', () => {
      // не передавати порожні параметри
      $$('select', qs).forEach((s) => { if (!s.value) s.disabled = true; });
      setTimeout(() => $$('select', qs).forEach((s) => (s.disabled = false)), 0);
    });
  }

  /* ---------- quiz ---------- */
  const quiz = $('[data-quiz]');
  if (quiz) {
    const steps = $$('[data-step]', quiz);
    const next = $('[data-quiz-next]', quiz);
    const back = $('[data-quiz-back]', quiz);
    const bar = $('[data-quiz-bar]', quiz);
    const label = $('[data-quiz-n]', quiz);
    let s = 0;
    const go = (n) => {
      steps[s].classList.remove('is-active');
      s = n;
      steps[s].classList.add('is-active');
      bar.style.width = ((s + 1) / steps.length) * 100 + '%';
      label.textContent = `Крок ${s + 1} / ${steps.length}`;
      back.hidden = s === 0;
      quiz.classList.toggle('is-last', s === steps.length - 1);
      const focusEl = $('input', steps[s]);
      if (focusEl && s > 0) setTimeout(() => focusEl.focus({ preventScroll: true }), 50);
    };
    const answered = () => {
      const radios = $$('input[type="radio"]', steps[s]);
      return !radios.length || radios.some((r) => r.checked);
    };
    const warn = () => {
      let w = $('.quiz__err', steps[s]);
      if (!w) { w = d.createElement('p'); w.className = 'quiz__err'; w.setAttribute('role', 'alert'); steps[s].appendChild(w); }
      w.textContent = 'Оберіть один із варіантів';
    };
    next.addEventListener('click', () => { if (!answered()) return warn(); go(Math.min(s + 1, steps.length - 1)); });
    back.addEventListener('click', () => go(Math.max(s - 1, 0)));
    $$('input[type="radio"]', quiz).forEach((r) => r.addEventListener('change', () => {
      const w = $('.quiz__err', steps[s]); if (w) w.remove();
      if (s < steps.length - 1) setTimeout(() => go(s + 1), reduced ? 0 : 260);
    }));
    // Enter у радіо не повинен відправляти форму
    quiz.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.type === 'radio') { e.preventDefault(); next.click(); } });
  }

  /* ---------- catalog filters ---------- */
  const catalog = $('[data-catalog]');
  if (catalog) {
    const form = $('[data-filter-form]', catalog);
    const grid = $('[data-grid]', catalog);
    const cards = $$('[data-car-card]', grid);
    const counts = $$('[data-count]');
    const empty = $('[data-empty]', catalog);
    const sortSel = $('[data-sort]', catalog);
    const activeBox = $('[data-active-filters]', catalog);
    const badge = $('[data-active-count]', catalog);
    const panel = $('[data-filters]', catalog);
    const gcta = $('[data-grid-cta]', catalog);
    const overlay = d.createElement('div');
    overlay.className = 'filters-overlay';
    d.body.appendChild(overlay);
    const fmt = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

    const state = () => {
      const fd = new FormData(form);
      return {
        q: (fd.get('q') || '').toString().trim().toLowerCase(),
        make: fd.get('make') || '',
        min: +fd.get('min') || 0,
        max: +fd.get('max') || 0,
        year: +fd.get('year') || 0,
        fuel: fd.getAll('fuel'),
        trans: fd.getAll('trans'),
        drive: fd.getAll('drive'),
      };
    };
    const apply = (push = true) => {
      const st = state();
      let n = 0;
      cards.forEach((c) => {
        const ds = c.dataset;
        const ok = (!st.q || ds.q.includes(st.q))
          && (!st.make || ds.make === st.make)
          && (!st.min || +ds.price >= st.min)
          && (!st.max || +ds.price <= st.max)
          && (!st.year || +ds.year >= st.year)
          && (!st.fuel.length || st.fuel.includes(ds.fuel))
          && (!st.trans.length || st.trans.includes(ds.trans))
          && (!st.drive.length || st.drive.includes(ds.drive));
        c.classList.toggle('is-filtered', !ok);
        if (ok) n++;
      });
      counts.forEach((el) => (el.textContent = n));
      empty.hidden = n > 0;
      // CTA-картка після 6-го видимого авто (або в кінці)
      if (gcta) {
        const visible = cards.filter((c) => !c.classList.contains('is-filtered'));
        gcta.hidden = n === 0;
        const anchor = visible[Math.min(5, visible.length - 1)];
        if (anchor) anchor.after(gcta);
      }
      // активні фільтри
      const chips = [];
      if (st.q) chips.push(['q', null, `«${st.q}»`]);
      if (st.make) chips.push(['make', null, st.make]);
      if (st.min) chips.push(['min', null, `від ${fmt(st.min)}`]);
      if (st.max) chips.push(['max', null, `до ${fmt(st.max)}`]);
      if (st.year) chips.push(['year', null, `від ${st.year} р.`]);
      ['fuel', 'trans', 'drive'].forEach((k) => st[k].forEach((v) => chips.push([k, v, v])));
      activeBox.innerHTML = '';
      chips.forEach(([k, v, label]) => {
        const b = d.createElement('button');
        b.type = 'button'; b.className = 'af';
        b.innerHTML = '<span></span><svg class="ic" aria-hidden="true"><use href="#i-close"/></svg>';
        b.querySelector('span').textContent = label;
        b.setAttribute('aria-label', `Прибрати фільтр: ${label}`);
        b.addEventListener('click', () => {
          if (v === null) form.elements[k].value = '';
          else $$(`input[name="${k}"]`, form).forEach((i) => { if (i.value === v) i.checked = false; });
          apply();
        });
        activeBox.appendChild(b);
      });
      badge.hidden = !chips.length;
      badge.textContent = chips.length;
      if (push) {
        const p = new URLSearchParams();
        Object.entries(st).forEach(([k, v]) => {
          if (Array.isArray(v)) v.forEach((x) => p.append(k, x));
          else if (v) p.set(k, v);
        });
        if (sortSel.value !== 'new') p.set('sort', sortSel.value);
        const qstr = p.toString();
        history.replaceState(null, '', qstr ? `?${qstr}` : location.pathname);
      }
    };
    const sort = () => {
      const v = sortSel.value;
      const key = { new: (c) => -c.dataset.id, 'price-asc': (c) => +c.dataset.price, 'price-desc': (c) => -c.dataset.price, 'year-desc': (c) => -c.dataset.year, 'mileage-asc': (c) => +c.dataset.mileage }[v];
      cards.slice().sort((a, b) => key(a) - key(b)).forEach((c) => grid.appendChild(c));
    };
    // стан з URL (?make=Ford&max=20000)
    const params = new URLSearchParams(location.search);
    params.forEach((v, k) => {
      const el = form.elements[k];
      if (!el) return;
      if (el instanceof RadioNodeList || (el.length && el[0] && el[0].type === 'checkbox')) {
        $$(`input[name="${k}"]`, form).forEach((i) => { if (i.value === v) i.checked = true; });
      } else if (el.tagName === 'SELECT') {
        // для бюджету з головної: якщо значення немає в списку — додати
        if (![...el.options].some((o) => o.value === v)) { const o = d.createElement('option'); o.value = v; o.textContent = k === 'max' || k === 'min' ? fmt(+v) : v; el.appendChild(o); }
        el.value = v;
      } else el.value = v;
    });
    if (params.get('sort')) sortSel.value = params.get('sort');

    let t;
    form.addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(apply, e.target.type === 'search' ? 180 : 0); });
    form.addEventListener('change', () => apply());
    form.addEventListener('submit', (e) => e.preventDefault());
    $$('[data-filter-reset]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); form.reset(); $$('select', form).forEach((s) => (s.value = '')); apply(); }));
    sortSel.addEventListener('change', () => { sort(); apply(); });

    // мобільна панель фільтрів
    const openF = () => { panel.classList.add('is-open'); overlay.classList.add('is-open'); d.body.style.overflow = 'hidden'; setTimeout(() => $('.filters__x', panel).focus(), 50); };
    const closeF = () => { panel.classList.remove('is-open'); overlay.classList.remove('is-open'); d.body.style.overflow = ''; };
    $$('[data-filters-open]').forEach((b) => b.addEventListener('click', openF));
    $$('[data-filters-close]').forEach((b) => b.addEventListener('click', () => { closeF(); grid.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }));
    overlay.addEventListener('click', closeF);
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) closeF(); });

    sort();
    apply(false);
  }

  /* ---------- gallery ---------- */
  const gal = $('[data-gallery]');
  if (gal) {
    const track = $('[data-track]', gal);
    const slides = $$('.gal__slide', track);
    const thumbs = $$('[data-thumb]', gal);
    const cur = $('[data-cur]', gal);
    const prev = $('[data-prev]', gal);
    const next = $('[data-next]', gal);
    let idx = 0;
    const goTo = (n, smooth = true) => {
      n = Math.max(0, Math.min(slides.length - 1, n));
      track.scrollTo({ left: n * track.clientWidth, behavior: smooth && !reduced ? 'smooth' : 'auto' });
    };
    const sync = () => {
      const n = Math.round(track.scrollLeft / track.clientWidth);
      if (n === idx) return;
      idx = n;
      cur.textContent = idx + 1;
      thumbs.forEach((t, k) => t.classList.toggle('is-active', k === idx));
      const th = thumbs[idx];
      if (th) th.parentElement.scrollTo({ left: th.offsetLeft - th.parentElement.clientWidth / 2 + th.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
      prev.disabled = idx === 0;
      next.disabled = idx === slides.length - 1;
    };
    prev.disabled = true;
    let raf;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    prev.addEventListener('click', () => goTo(idx - 1));
    next.addEventListener('click', () => goTo(idx + 1));
    thumbs.forEach((t, k) => t.addEventListener('click', () => goTo(k)));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(idx + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(idx - 1); }
    });
    window.addEventListener('resize', () => goTo(idx, false));

    // lightbox
    const lb = $('[data-lightbox]');
    if (lb) {
      const lbTrack = $('[data-lb-track]', lb);
      const lbCur = $('[data-lb-cur]', lb);
      const lbSlides = $$('.lightbox__slide', lbTrack);
      let li = 0;
      const load = (n) => [n - 1, n, n + 1].forEach((k) => { const im = lbSlides[k] && $('img', lbSlides[k]); if (im && !im.src) im.src = im.dataset.src; });
      const lbGo = (n, smooth = true) => {
        n = Math.max(0, Math.min(lbSlides.length - 1, n));
        load(n);
        lbTrack.scrollTo({ left: n * lbTrack.clientWidth, behavior: smooth && !reduced ? 'smooth' : 'auto' });
      };
      lbTrack.addEventListener('scroll', () => {
        const n = Math.round(lbTrack.scrollLeft / lbTrack.clientWidth);
        if (n !== li) { li = n; lbCur.textContent = n + 1; load(n); }
      }, { passive: true });
      const openLb = () => {
        load(idx);
        lb.showModal();
        d.body.classList.add('modal-open');
        requestAnimationFrame(() => { lbGo(idx, false); li = idx; lbCur.textContent = idx + 1; });
      };
      lb.addEventListener('close', () => { d.body.classList.remove('modal-open'); goTo(li, false); });
      $('[data-zoom]', gal).addEventListener('click', openLb);
      slides.forEach((s) => s.addEventListener('click', openLb));
      $('[data-close]', lb).addEventListener('click', () => lb.close());
      $('[data-lb-prev]', lb).addEventListener('click', () => lbGo(li - 1));
      $('[data-lb-next]', lb).addEventListener('click', () => lbGo(li + 1));
      lb.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); lbGo(li + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); lbGo(li - 1); }
      });
    }
  }

  /* ---------- long description ---------- */
  const desc = $('[data-desc]');
  const more = $('[data-desc-more]');
  if (desc && more && desc.scrollHeight > 560) {
    desc.classList.add('is-clamped');
    more.hidden = false;
    more.addEventListener('click', () => {
      const open = desc.classList.toggle('is-clamped') === false;
      more.setAttribute('aria-expanded', String(open));
      more.firstChild.textContent = open ? 'Згорнути ' : 'Показати повністю ';
      if (!open) desc.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- lazy map ---------- */
  $$('[data-map]').forEach((map) => {
    const btn = $('[data-map-load]', map);
    btn && btn.addEventListener('click', () => {
      const f = d.createElement('iframe');
      f.src = map.dataset.src;
      f.title = 'SMART CENTRE на мапі';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      map.innerHTML = '';
      map.appendChild(f);
    });
  });
})();
