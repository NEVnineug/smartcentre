// Генератор статичного сайту SmartCentre.
// Запуск: node build/build.mjs  → HTML-сторінки у docs/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, nav, advantages, phases, services, faq } from '../src/data/site.mjs';
import { sprite, ic } from './icons.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'docs');
const cars = JSON.parse(fs.readFileSync(path.join(root, 'src/data/cars.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const logoSvg = fs
  .readFileSync(path.join(out, 'assets/img/logo.svg'), 'utf8')
  .replace(/fill="white"/g, 'fill="currentColor"')
  .replace(/width="812" height="188"/, 'role="img" aria-label="SMART CENTRE" focusable="false"');
const year = new Date().getFullYear();
const V = pkg.version; // для скидання кешу CSS/JS

/* ---------- helpers ---------- */
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nb = ' ';
const fmtNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, nb);
const price = (n) => `$${fmtNum(n)}`;
const km = (n) => `${fmtNum(n)}${nb}тис.${nb}км`;
const plural = (n, [one, few, many]) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};
const carsWord = (n) => `${n}${nb}${plural(n, ['авто', 'авто', 'авто'])}`;
const photo = (pre, c, i, size = '') => `${pre}assets/photos/${c.id}/${String(i).padStart(2, '0')}${size ? '-' + size : ''}.webp`;
const carUrl = (pre, c) => `${pre}avto/${c.slug}/`;
const carName = (c) => c.title;
const minPrice = Math.min(...cars.map((c) => c.price));
const makes = [...new Set(cars.map((c) => c.make))].sort((a, b) => a.localeCompare(b));
const fuels = [...new Set(cars.map((c) => c.fuel))];
const N = cars.length;

function write(rel, html) {
  const file = path.join(out, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const descHtml = (h) => h.replace(/<p>([^<]{2,70}?):\s*<\/p>/g, '<p class="prose__h">$1</p>');

/* ---------- components ---------- */
const logo = (pre, cls = '') => `<a class="logo ${cls}" href="${pre}" aria-label="SMART CENTRE — на головну">${logoSvg}</a>`;

function header(pre, active) {
  const links = nav
    .map((n) => `<li><a href="${pre}${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${n.label}</a></li>`)
    .join('');
  return `
<a class="skip" href="#main">Перейти до змісту</a>
<header class="hdr" data-header>
  <div class="container"><div class="hdr__in">
    ${logo(pre, 'hdr__logo')}
    <nav class="hdr__nav" id="site-nav" aria-label="Головне меню">
      <ul class="hdr__links">${links}</ul>
      <div class="hdr__mobile-extra">
        <a class="hdr__mphone" href="${site.phoneHref}">${ic('phone')}${site.phone}</a>
        <p class="hdr__maddr">${ic('pin')}${site.city}, ${site.street}</p>
        <div class="socials">${socials()}</div>
      </div>
    </nav>
    <div class="hdr__actions">
      <a class="hdr__phone" href="${site.phoneHref}" data-track="call" aria-label="Зателефонувати ${site.phone}">${ic('phone')}<span>${site.phone}</span></a>
      <button class="btn btn--primary btn--sm hdr__cta" type="button" data-lead data-lead-title="Підібрати авто" data-lead-context="Шапка: підібрати авто">Підібрати авто</button>
      <button class="hdr__burger" type="button" aria-expanded="false" aria-controls="site-nav" data-burger><span class="sr">Меню</span>${ic('menu', 'i-open')}${ic('close', 'i-close')}</button>
    </div>
  </div></div>
</header>`;
}

const socials = () => `
  <a href="${site.telegram}" target="_blank" rel="noopener" aria-label="Telegram-канал SOLD OUT">${ic('telegram')}</a>
  <a href="${site.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ic('instagram')}</a>
  <a href="${site.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${ic('facebook')}</a>`;

const MARK = '<path pathLength="1" d="M378.2 7.6v86.4H209.4l-20.3 18.5-74.3 67.9H0V94h94.6l92.5-86.4z"/><path pathLength="1" d="M378.2 126.1v54.3H179.6l59.4-54.3z"/>';
const mark = (cls = '') => `<svg class="mark ${cls}" viewBox="-4 3 387 182" aria-hidden="true" focusable="false">${MARK}</svg>`;

function footer(pre) {
  return `
<footer class="ftr">
  <div class="container">
    <div class="ftr__cta">
      <p class="ftr__claim">Обирай. Купуй. <span>Керуй.</span></p>
      <div class="ftr__cta-actions">
        <a class="btn btn--primary btn--lg" href="${site.phoneHref}" data-track="call">${ic('phone')}${site.phone}</a>
        <button class="btn btn--ghost btn--lg" type="button" data-lead data-lead-title="Отримати консультацію" data-lead-context="Футер: консультація">Замовити дзвінок</button>
      </div>
    </div>
    <div class="ftr__grid">
      <div class="ftr__brand">
        ${logo(pre, 'ftr__logo')}
        <p>Пригін авто з США та Європи під ключ і перевірені авто в наявності в Києві.</p>
        <div class="socials">${socials()}</div>
      </div>
      <nav class="ftr__col" aria-label="Навігація у футері">
        <p class="ftr__h">Навігація</p>
        <ul>
          <li><a href="${pre}">Головна</a></li>
          ${nav.map((n) => `<li><a href="${pre}${n.href}">${n.label}</a></li>`).join('')}
        </ul>
      </nav>
      <div class="ftr__col">
        <p class="ftr__h">Послуги</p>
        <ul>
          <li><a href="${pre}pid-zamovlennya/">Авто з США та Європи</a></li>
          <li><a href="${pre}pid-zamovlennya/#services">Електромобілі з Норвегії</a></li>
          <li><a href="${pre}pid-zamovlennya/#services">Мото, човни й катери</a></li>
          <li><a href="${pre}pid-zamovlennya/#services">Автопідбір по Україні</a></li>
        </ul>
      </div>
      <address class="ftr__col ftr__contacts">
        <p class="ftr__h">Контакти</p>
        <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(site.mapsQuery)}" target="_blank" rel="noopener">${ic('pin')}<span>${site.city}, ${site.street}<small>${site.addressNote}</small></span></a>
        <a href="${site.phoneHref}" data-track="call">${ic('phone')}<span>${site.phone}</span></a>
        <a href="mailto:${site.email}">${ic('mail')}<span>${site.email}</span></a>
      </address>
    </div>
    <div class="ftr__bottom">
      <p>© ${year} SMART CENTRE. Легкові та комерційні автомобілі.</p>
      <a href="${pre}polityka-konfidentsiynosti/">Політика конфіденційності</a>
    </div>
    <svg class="ftr__word" viewBox="0 0 1000 104" aria-hidden="true" focusable="false"><text x="500" y="100" text-anchor="middle" textLength="996" lengthAdjust="spacingAndGlyphs" fill="url(#g-fade)">SMART CENTRE</text></svg>
  </div>
</footer>`;
}

function leadFields({ comment = false, commentLabel = 'Коментар', commentPh = 'Марка, модель, бюджет — що завгодно', button = 'Надіслати заявку', pre, dark = true } = {}) {
  return `
    <div class="field">
      <label class="field__label" for="{{id}}-name">Ваше ім'я</label>
      <input class="field__input" id="{{id}}-name" name="name" type="text" autocomplete="name" placeholder="Як до вас звертатися" required maxlength="80">
    </div>
    <div class="field">
      <label class="field__label" for="{{id}}-phone">Телефон</label>
      <input class="field__input" id="{{id}}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required data-phone>
      <p class="field__error" aria-live="polite"></p>
    </div>
    ${comment ? `<div class="field field--full">
      <label class="field__label" for="{{id}}-comment">${commentLabel} <span class="field__opt">необов'язково</span></label>
      <textarea class="field__input" id="{{id}}-comment" name="comment" rows="3" placeholder="${commentPh}" maxlength="1000"></textarea>
    </div>` : ''}
    <div class="field--full lead__submit">
      <button class="btn btn--primary btn--block" type="submit"><span>${button}</span>${ic('arrow')}</button>
      <p class="lead__legal">Натискаючи кнопку, ви погоджуєтесь з <a href="${pre}polityka-konfidentsiynosti/">політикою конфіденційності</a>.</p>
    </div>`;
}

let formSeq = 0;
function leadForm({ pre, context, comment = false, button, commentLabel, commentPh, cls = '', car = '' }) {
  const id = `f${++formSeq}`;
  return `<form class="lead ${cls}" data-lead-form novalidate>
    <input type="hidden" name="context" value="${esc(context)}">
    ${car ? `<input type="hidden" name="car" value="${esc(car)}">` : ''}
    <div class="lead__fields">${leadFields({ comment, button, pre, commentLabel, commentPh }).replace(/\{\{id\}\}/g, id)}</div>
    ${successBlock()}
  </form>`;
}

const successBlock = () => `<div class="lead__done" hidden tabindex="-1">
      <span class="lead__done-ic">${ic('check')}</span>
      <p class="lead__done-t" data-done-title>Дякуємо! Заявку отримано</p>
      <p class="lead__done-d" data-done-text>Менеджер SMART CENTRE зв'яжеться з вами найближчим часом.</p>
      <p class="lead__done-d">Терміново? Телефонуйте: <a href="${site.phoneHref}">${site.phone}</a></p>
    </div>`;

function leadModal(pre) {
  return `
<dialog class="modal" id="lead-modal" aria-labelledby="lead-modal-title">
  <div class="modal__box">
    <button class="modal__x" type="button" data-close aria-label="Закрити">${ic('close')}</button>
    <p class="kicker">SMART CENTRE</p>
    <h2 class="modal__title" id="lead-modal-title" data-modal-title>Підібрати авто</h2>
    <p class="modal__sub" data-modal-sub>Залиште контакти — менеджер передзвонить, уточнить побажання та запропонує варіанти.</p>
    <div class="modal__car" data-modal-car hidden></div>
    <form class="lead lead--modal" data-lead-form novalidate>
      <input type="hidden" name="context" value="">
      <input type="hidden" name="car" value="">
      <div class="lead__fields">${leadFields({ comment: true, pre, button: 'Надіслати заявку' }).replace(/\{\{id\}\}/g, 'm')}</div>
      ${successBlock()}
    </form>
    <p class="modal__alt">Або одразу: <a href="${site.phoneHref}" data-track="call">${ic('phone')}${site.phone}</a></p>
  </div>
</dialog>`;
}

function mobileBar(pre, car) {
  if (car) {
    return `<div class="mbar mbar--car" data-mbar>
  <div class="mbar__price"><small>${esc(car.title)}</small><strong>${price(car.price)}</strong></div>
  <a class="mbar__icon" href="${site.phoneHref}" aria-label="Зателефонувати" data-track="call">${ic('phone')}</a>
  <button class="btn btn--primary btn--sm" type="button" data-lead data-lead-title="Купити ${esc(car.title)}" data-lead-context="Авто: купити (моб. панель)" data-car="${esc(`${car.title} ${car.year}, ${price(car.price)}, VIN ${car.vin}`)}">Купити</button>
</div>`;
  }
  return `<div class="mbar" data-mbar>
  <a class="mbar__item" href="${site.phoneHref}" data-track="call">${ic('phone')}<span>Дзвінок</span></a>
  <a class="mbar__item" href="${site.telegram}" target="_blank" rel="noopener">${ic('telegram')}<span>Telegram</span></a>
  <button class="mbar__item mbar__item--accent" type="button" data-lead data-lead-title="Підібрати авто" data-lead-context="Мобільна панель: заявка">${ic('chat')}<span>Заявка</span></button>
</div>`;
}

function carCard(c, pre, { eager = false, h = 'h3' } = {}) {
  return `<article class="card" data-car-card data-spot data-id="${c.id}" data-make="${esc(c.make)}" data-price="${c.price}" data-year="${c.year}" data-mileage="${c.mileage}" data-fuel="${esc(c.fuel)}" data-trans="${esc(c.transmission)}" data-drive="${esc(c.drive)}" data-q="${esc((c.title + ' ' + c.year).toLowerCase())}">
  <a class="card__link" href="${carUrl(pre, c)}">
    <div class="card__media"${c.photos > 1 ? ` data-alt="${photo(pre, c, 1, 's')}"` : ''}>
      <img src="${photo(pre, c, 0, 's')}" alt="${esc(carName(c))} ${c.year} — фото" width="560" height="373" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      <div class="card__badges"><span class="card__year">${c.year}</span><span class="card__count">${ic('camera')}${c.photos}</span></div>
    </div>
    <div class="card__body">
      <${h} class="card__title">${esc(c.title)}</${h}>
      <p class="card__meta"><span>${c.year}</span><span>${km(c.mileage)}</span><span>${esc(c.fuel)}</span><span>${esc(c.transmission)}</span></p>
      <div class="card__foot">
        <p class="card__price">${price(c.price)}</p>
        <span class="card__more" aria-hidden="true">${ic('arrow')}</span>
      </div>
    </div>
  </a>
</article>`;
}

function telegramBlock(pre) {
  return `<section class="tg" aria-labelledby="tg-title">
  <div class="container">
    <div class="tg__in" data-reveal>
      <div class="tg__copy">
        <p class="kicker">Наш Telegram-канал</p>
        <h2 class="h2" id="tg-title">Найактуальніші оновлення — <em>першими</em></h2>
        <ul class="tg__tags"><li>Нові надходження</li><li>Авто в дорозі</li><li>Акції</li><li>Лот на годину</li></ul>
      </div>
      <a class="tg__btn" href="${site.telegram}" target="_blank" rel="noopener">${ic('telegram')}<span>SOLD OUT<small>t.me/smartsoldout</small></span>${ic('arrow')}</a>
    </div>
  </div>
</section>`;
}

function faqBlock(items, { title = 'Часті запитання', pre }) {
  return `<section class="sec sec--paper faq" aria-labelledby="faq-title">
  <div class="container faq__grid">
    <div class="faq__head" data-reveal>
      <p class="kicker kicker--dark">FAQ</p>
      <h2 class="h2" id="faq-title">${title}</h2>
      <p class="lead-p">Не знайшли відповідь? Зателефонуйте — розповімо про будь-яке авто та всі етапи покупки.</p>
      <a class="btn btn--dark btn--lg" href="${site.phoneHref}" data-track="call">${ic('phone')}${site.phone}</a>
    </div>
    <div class="faq__list" data-reveal>
      ${items.map((f) => `<details class="acc"><summary><span>${esc(f.q)}</span>${ic('plus')}</summary><div class="acc__body"><p>${esc(f.a)}</p></div></details>`).join('')}
    </div>
  </div>
</section>`;
}

const phaseImg = ['Евакуатори SMART CENTRE на майданчику', 'Автовоз з авто на доставку', 'Салон авто — сів і поїхав'];
function processBlock(pre, { id = 'process', cta = true } = {}) {
  let n = 0;
  return `<section class="sec sec--paper process" id="${id}" aria-labelledby="${id}-title">
  <div class="container">
    <div class="sec__head sec__head--row" data-reveal>
      <div>
        <p class="kicker kicker--dark">Під ключ · 9 етапів</p>
        <h2 class="h2" id="${id}-title">Від підбору до ключів <em>у ваших руках</em></h2>
      </div>
      <p class="lead-p">Ми відшліфували послуги до дрібниць і беремо на себе кожен етап. Вам лишається обрати авто — і сісти за кермо.</p>
    </div>
    <ol class="phases">
      ${phases
        .map(
          (p, pi) => `<li class="phase" data-reveal style="--d:${pi * 110}ms">
        <div class="phase__media">
          <img src="${pre}assets/img/phase-${pi + 1}.webp" alt="${phaseImg[pi]}" width="480" height="430" loading="lazy" decoding="async">
          <div class="phase__head"><span class="phase__word">${p.word}</span><span class="phase__title">${p.title}</span></div>
        </div>
        <ol class="phase__steps">
          ${p.steps.map((s) => `<li class="step"><span class="step__n">${String(++n).padStart(2, '0')}</span><div><p class="step__t">${s.t}</p><p class="step__d">${s.d}</p></div></li>`).join('')}
        </ol>
      </li>`
        )
        .join('')}
    </ol>
    ${cta ? `<div class="process__cta" data-reveal>
      <p>Розповімо, як це працює <b>саме для вашого авто та бюджету.</b></p>
      <button class="btn btn--primary" type="button" data-lead data-lead-title="Авто під ключ" data-lead-context="Процес: хочу авто під ключ">Хочу авто під ключ ${ic('arrow')}</button>
    </div>` : ''}
  </div>
</section>`;
}

function advantagesBlock(pre) {
  const [first, ...rest] = advantages;
  return `<section class="sec adv" aria-labelledby="adv-title">
  <div class="glow" aria-hidden="true"></div>
  <div class="container">
    <div class="sec__head sec__head--row" data-reveal>
      <div>
        <p class="kicker">Наші переваги</p>
        <h2 class="h2" id="adv-title">Чому SMART CENTRE обирають <em>за рекомендацією</em></h2>
      </div>
      <p class="lead-p">Великий вибір пригнаних авто з США та Європи з реальними пробігами та прозорою історією.</p>
    </div>
    <ul class="bento">
      <li class="tile tile--feature" data-spot data-reveal>
        <img src="${pre}assets/img/challenger.webp" alt="" width="956" height="512" loading="lazy" decoding="async">
        <span class="ring-ic">${ic(first.i)}</span>
        <h3 class="tile__t">${first.t}</h3>
        <p class="tile__d">${first.d}</p>
      </li>
      ${rest
        .map(
          (a, i) => `<li class="tile" data-spot data-reveal style="--d:${((i % 2) + 1) * 80}ms">
        <span class="tile__n">${String(i + 2).padStart(2, '0')}</span>
        <span class="ring-ic">${ic(a.i)}</span>
        <h3 class="tile__t">${a.t}</h3>
        <p class="tile__d">${a.d}</p>
      </li>`
        )
        .join('')}
      <li class="tile tile--cta" data-spot data-reveal style="--d:160ms">
        <h3 class="tile__t">Розповімо про будь-яке авто та всі етапи покупки</h3>
        <p class="tile__d">Залиште номер — менеджер передзвонить, уточнить побажання та запропонує варіанти.</p>
        <button class="btn btn--primary" type="button" data-lead data-lead-title="Отримати консультацію" data-lead-context="Переваги: консультація">Отримати консультацію ${ic('arrow')}</button>
      </li>
    </ul>
  </div>
</section>`;
}

function servicesBlock(pre, { id = 'services', withCta = true } = {}) {
  return `<section class="sec services" id="${id}" aria-labelledby="${id}-title">
  <div class="container">
    <div class="sec__head sec__head--row" data-reveal>
      <div>
        <p class="kicker">Що ми пропонуємо</p>
        <h2 class="h2" id="${id}-title">Повний спектр послуг для тих, хто шукає <em>ідеальний транспорт</em></h2>
      </div>
      ${withCta ? `<a class="link-arrow" href="${pre}pid-zamovlennya/">Детальніше про пригін ${ic('arrow')}</a>` : ''}
    </div>
    <ul class="svc-list">
      ${services
        .map(
          (s, i) => `<li class="svc" data-reveal style="--d:${i * 70}ms">
        <span class="svc__n">${String(i + 1).padStart(2, '0')}</span>
        <span class="ring-ic">${ic(s.i)}</span>
        <div class="svc__txt"><h3 class="svc__t">${s.t}</h3><p class="svc__d">${s.d}</p></div>
        <button class="svc__go" type="button" data-lead data-lead-title="${esc(s.t)}" data-lead-context="Послуги: ${esc(s.t)}" aria-label="Залишити заявку: ${esc(s.t)}">${ic('arrow')}</button>
      </li>`
        )
        .join('')}
    </ul>
  </div>
</section>`;
}

function contactsBlock(pre, { title = 'Приїжджайте на майданчик', h = 'h2', withForm = true, id = 'visit' } = {}) {
  const maps = `https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(site.mapsQuery)}`;
  return `<section class="sec visit" id="${id}" aria-labelledby="${id}-title">
  <div class="container visit__grid">
    <div class="visit__card" data-reveal>
      <img src="${pre}assets/img/lot.webp" alt="Майданчик SMART CENTRE у Києві з авто в наявності" width="720" height="480" loading="lazy" decoding="async">
      <div>
        <p class="kicker">Київ · Велика Кільцева</p>
        <${h} class="h2" id="${id}-title">${title}</${h}>
      </div>
      <ul class="visit__list">
        <li>${ic('pin')}<div><strong>${site.city}, ${site.street}</strong><span>${site.addressNote}</span></div></li>
        <li>${ic('phone')}<div><a href="${site.phoneHref}" data-track="call"><strong>${site.phone}</strong></a><span>${site.support}</span></div></li>
        <li>${ic('mail')}<div><a href="mailto:${site.email}"><strong>${site.email}</strong></a><span>Пишіть нам будь-коли</span></div></li>
      </ul>
      <div class="visit__bottom">
        <div class="socials">${socials()}</div>
        <a class="btn btn--ghost" href="${maps}" target="_blank" rel="noopener">${ic('route')}Прокласти маршрут</a>
      </div>
    </div>
    ${withForm ? `<div class="panel visit__form" data-reveal style="--d:100ms">
      <p class="kicker">Зворотний дзвінок</p>
      <h3 class="visit__ft">Є запитання?</h3>
      <p class="visit__fd">Залиште номер — передзвонимо та відповімо.</p>
      ${leadForm({ pre, context: 'Блок контактів: є запитання', comment: true, commentLabel: 'Повідомлення', commentPh: 'Ваше запитання' })}
    </div>` : ''}
  </div>
</section>`;
}

function breadcrumbs(pre, items) {
  return `<nav class="crumbs" aria-label="Хлібні крихти"><ol>
    <li><a href="${pre}">Головна</a></li>
    ${items.map((it, i) => (i === items.length - 1 ? `<li aria-current="page">${esc(it.label)}</li>` : `<li><a href="${pre}${it.href}">${esc(it.label)}</a></li>`)).join('')}
  </ol></nav>`;
}

const orgLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'AutoDealer',
  name: 'SMART CENTRE',
  url: site.url + '/',
  logo: site.url + '/assets/img/logo.svg',
  image: site.url + '/assets/img/lot.webp',
  telephone: '+380631355503',
  email: site.email,
  address: { '@type': 'PostalAddress', streetAddress: 'вул. Зодчих, 56', addressLocality: 'Київ', addressCountry: 'UA' },
  sameAs: [site.telegram, site.instagram, site.facebook],
});

/* ---------- layout ---------- */
function layout({ rel, title, description, body, active = '', ogImage, jsonld = [], car = null, bodyClass = '', pre: forcePre }) {
  const depth = rel.split('/').length - 1;
  const pre = forcePre ?? '../'.repeat(depth);
  const canonicalPath = rel.replace(/index\.html$/, '');
  const canonical = `${site.url}/${canonicalPath}`;
  const og = ogImage ? `${site.url}/${ogImage}` : `${site.url}/assets/img/lot.webp`;
  // On the 404 page asset URLs depend on a runtime <base>; writing them from script
  // keeps the browser's preload scanner from fetching them against the wrong path.
  const late = (html) =>
    rel === '404.html' ? `<script>document.write(${JSON.stringify(html).replace(/<\//g, '<\\/')});</script>` : html;
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${rel === '404.html' ? `<script>document.write('<base href="' + (/^\\/smartcentre(\\/|$)/.test(location.pathname) ? '/smartcentre/' : '${site.basePath}') + '">');</script>` : ''}
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#151515">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="SMART CENTRE">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
${late(`<link rel="icon" href="${pre}assets/img/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${pre}assets/img/favicon-32x32.png">
<link rel="apple-touch-icon" href="${pre}assets/img/apple-touch-icon.png">
<link rel="preload" href="${pre}assets/fonts/unbounded-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${pre}assets/fonts/roboto-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${pre}assets/css/main.min.css?v=${V}">`)}
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body class="${bodyClass}" data-lead-endpoint="${esc(site.leadEndpoint)}" data-email="${site.email}">
${sprite()}
${header(pre, active)}
<main id="main">
${body}
</main>
${footer(pre)}
${leadModal(pre)}
${mobileBar(pre, car)}
${late(`<script src="${pre}assets/js/main.js?v=${V}" defer></script>`)}
</body>
</html>`;
}

/* ---------- pages ---------- */
function home() {
  const pre = '';
  const featured = cars.slice(0, 8);
  // стрічка в hero: найяскравіші авто з наявності (за ціною), реальні фото
  const reelCars = cars.slice().sort((a, b) => b.price - a.price).slice(0, 12);
  const reelItem = (c, i, dup) => `<li><a class="reel__item" href="${carUrl(pre, c)}"${dup ? ' tabindex="-1"' : ''}>
        <img src="${photo(pre, c, 0, 's')}" srcset="${photo(pre, c, 0, 's')} 560w, ${photo(pre, c, 0)} 1000w" sizes="(min-width: 1000px) 26vw, 260px" alt="${dup ? '' : `${esc(c.title)} ${c.year}`}" width="560" height="373" ${!dup && i < 4 ? (i === 0 ? 'fetchpriority="high"' : '') : 'loading="lazy"'} decoding="async">
        <span class="reel__tag">В наявності</span>
        <span class="reel__info"><span class="reel__name"><b>${esc(c.title)}</b><small>${c.year} · ${km(c.mileage)}</small></span><span class="reel__price">${price(c.price)}</span></span>
      </a></li>`;
  const budgetOpts = [10000, 15000, 20000, 25000, 30000, 40000];
  const index = cars.map((c) => [c.make, c.price, c.fuel]);

  const body = `
<section class="hero" aria-labelledby="hero-title">
  ${mark('hero__mark mark--draw')}
  <div class="container hero__top">
    <div class="hero__copy">
      <p class="kicker hero__kicker" data-in>Обирай. Купуй. Керуй.</p>
      <h1 class="hero__title" id="hero-title" data-in style="--d:.08s"><span class="hero__h-main">Авто з США та Європи</span> <span class="hero__h-sub">з реальним пробігом і прозорою історією</span></h1>
    </div>
    <div class="hero__side" data-in style="--d:.2s">
      <p class="hero__lead">Привеземо під замовлення «під ключ» або оберіть серед <strong>${carsWord(N)} в наявності</strong> в Києві. Готове авто на українській реєстрації — сів і поїхав.</p>
      <div class="hero__actions">
        <button class="btn btn--primary btn--lg" type="button" data-lead data-lead-title="Підібрати авто під бюджет" data-lead-context="Hero: підібрати авто">Підібрати авто під бюджет ${ic('arrow')}</button>
        <a class="btn btn--ghost btn--lg" href="avto-v-nayavnosti/">Авто в наявності <span class="btn__badge">${N}</span></a>
      </div>
    </div>
  </div>
  <div class="container">
    <ul class="hero__trust" data-in style="--d:.3s">
      <li>${ic('shield')}Лише страхові та лізингові компанії</li>
      <li>${ic('search')}Історія за кількома платними сервісами</li>
      <li>${ic('key')}Під ключ — до української реєстрації</li>
    </ul>
  </div>
  <div class="reel" data-reel data-in style="--d:.4s" role="region" aria-label="Авто в наявності — стрічка">
    <div class="reel__track">
      <ul class="reel__list">${reelCars.map((c, i) => reelItem(c, i, false)).join('')}</ul>
      <ul class="reel__list" aria-hidden="true">${reelCars.map((c, i) => reelItem(c, i, true)).join('')}</ul>
    </div>
  </div>
  <div class="container qs-wrap">
    <form class="qs" action="avto-v-nayavnosti/" method="get" data-qs>
      <p class="qs__title">${ic('search')}Швидкий пошук</p>
      <label class="qs__field"><span>Марка</span>
        <select name="make"><option value="">Усі марки</option>${makes.map((m) => `<option>${esc(m)}</option>`).join('')}</select>
      </label>
      <label class="qs__field"><span>Бюджет до</span>
        <select name="max"><option value="">Будь-який</option>${budgetOpts.map((b) => `<option value="${b}">${price(b)}</option>`).join('')}</select>
      </label>
      <label class="qs__field"><span>Пальне</span>
        <select name="fuel"><option value="">Будь-яке</option>${fuels.map((f) => `<option>${esc(f)}</option>`).join('')}</select>
      </label>
      <button class="btn btn--primary qs__btn" type="submit"><span>Показати <b data-qs-count>${N}</b> авто</span></button>
      <script type="application/json" data-qs-index>${JSON.stringify(index)}</script>
    </form>
  </div>
</section>

<section class="stats" aria-label="SMART CENTRE у цифрах">
  <div class="container stats__grid">
    <div class="stat" data-reveal><p class="stat__n"><span data-count-to="${N}">${N}</span></p><p class="stat__l">авто в наявності на майданчику в Києві</p></div>
    <div class="stat" data-reveal style="--d:80ms"><p class="stat__n"><small>від</small><span data-count-to="${minPrice}" data-prefix="$">${price(minPrice)}</span></p><p class="stat__l">ціна перевіреного авто в наявності</p></div>
    <div class="stat" data-reveal style="--d:160ms"><p class="stat__n"><span data-count-to="${makes.length}">${makes.length}</span></p><p class="stat__l">марок у наявності — від ${esc(makes[0])} до ${esc(makes[makes.length - 1])}</p></div>
    <div class="stat" data-reveal style="--d:240ms"><p class="stat__n"><span data-count-to="9">9</span></p><p class="stat__l">етапів «під ключ» — від підбору до реєстрації</p></div>
  </div>
</section>

<section class="sec paths" aria-labelledby="paths-title">
  <div class="container">
    <div class="sec__head sec__head--row" data-reveal>
      <div>
        <p class="kicker">Два шляхи до вашого авто</p>
        <h2 class="h2" id="paths-title">Оберіть готове — або замовте <em>своє</em></h2>
      </div>
      <p class="lead-p">Перевірені авто на майданчику в Києві або пригін з США та Європи під ключ — у ваш бюджет.</p>
    </div>
    <div class="paths__grid">
      <a class="path" href="avto-v-nayavnosti/" data-reveal>
        <img src="assets/img/lot.webp" alt="Авто в наявності на майданчику SMART CENTRE" width="720" height="480" loading="lazy" decoding="async">
        <span class="path__top"><span class="path__chip">${ic('pin')}Київ, ${site.street}</span><span class="path__go">${ic('arrow-ur')}</span></span>
        <span class="path__body">
          <span class="path__n">${String(N).padStart(2, '0')}<small>авто зараз</small></span>
          <span class="path__t">Авто в наявності</span>
          <span class="path__d">Перевірені авто на майданчику в Києві від ${price(minPrice)}. Приїжджайте на огляд — або доставимо у ваше місто.</span>
          <span class="link-arrow">Дивитися каталог ${ic('arrow')}</span>
        </span>
      </a>
      <a class="path" href="pid-zamovlennya/" data-reveal style="--d:110ms">
        <img src="assets/img/logistics.webp" alt="Авто з США в морському порту перед доставкою" width="720" height="480" loading="lazy" decoding="async">
        <span class="path__top"><span class="path__chip">${ic('ship')}США → Клайпеда</span><span class="path__go">${ic('arrow-ur')}</span></span>
        <span class="path__body">
          <span class="path__n">US<small>+ Європа</small></span>
          <span class="path__t">Авто під замовлення</span>
          <span class="path__d">Підберемо, перевіримо та привеземо авто з США чи Європи у ваш бюджет — від пошуку до української реєстрації.</span>
          <span class="link-arrow">Як це працює ${ic('arrow')}</span>
        </span>
      </a>
    </div>
  </div>
</section>

<section class="sec stock" aria-labelledby="stock-title">
  <div class="container">
    <div class="sec__head sec__head--row" data-reveal>
      <div>
        <p class="kicker">Свіжі надходження</p>
        <h2 class="h2" id="stock-title">Готові до огляду <em>вже зараз</em></h2>
      </div>
      <a class="link-arrow" href="avto-v-nayavnosti/">Усі ${carsWord(N)} ${ic('arrow')}</a>
    </div>
    <div class="grid-cards grid-cards--rail">
      ${featured.map((c) => carCard(c, pre)).join('')}
    </div>
    <div class="stock__more" data-reveal>
      <a class="btn btn--ghost btn--lg" href="avto-v-nayavnosti/">Відкрити каталог · ще ${N - featured.length} авто ${ic('arrow')}</a>
    </div>
  </div>
</section>

${advantagesBlock(pre)}
${processBlock(pre)}
${servicesBlock(pre)}

<section class="sec quiz-sec" id="pidbir" aria-labelledby="quiz-title">
  <div class="glow" aria-hidden="true"></div>
  <div class="container quiz-sec__grid">
    <div class="quiz-sec__copy" data-reveal>
      <p class="kicker">Підбір за 3 кроки</p>
      <h2 class="h2" id="quiz-title">Підберемо авто <em>під ваш бюджет</em></h2>
      <p class="lead-p">Відповідайте на два запитання — менеджер підготує варіанти з наявності або під замовлення та передзвонить.</p>
      <ul class="checks">
        <li>${ic('check')}Повне дефектування й кошторис ремонту</li>
        <li>${ic('check')}Перевірка історії за кількома сервісами</li>
        <li>${ic('check')}Аналіз цін і підбір у ваш бюджет</li>
      </ul>
      <a class="person quiz-sec__call" href="${site.phoneHref}" data-track="call">
        <span class="person__ic">${ic('phone')}</span>
        <span><small>Швидше телефоном</small><em>${site.phone}</em></span>
      </a>
    </div>
    <form class="quiz" data-quiz data-lead-form novalidate data-reveal style="--d:100ms">
      <input type="hidden" name="context" value="Квіз: підбір авто">
      <div class="quiz__top"><p class="quiz__step-n" data-quiz-n>Крок 1 / 3</p></div>
      <div class="quiz__progress" aria-hidden="true"><span data-quiz-bar></span></div>
      <fieldset class="quiz__step is-active" data-step>
        <legend class="quiz__q">Що вас цікавить?</legend>
        <div class="opts">
          ${['Авто в наявності', 'Авто під замовлення з США', 'Авто з Європи', 'Електромобіль з Норвегії', 'Автопідбір по Україні', 'Мото, човен або катер']
            .map((o, i) => `<label class="opt"><input type="radio" name="interest" value="${o}"${i === 0 ? ' required' : ''}><span>${o}</span></label>`)
            .join('')}
        </div>
      </fieldset>
      <fieldset class="quiz__step" data-step>
        <legend class="quiz__q">Який бюджет розглядаєте?</legend>
        <div class="opts">
          ${['До $10 000', '$10 000 – 20 000', '$20 000 – 30 000', 'Понад $30 000', 'Ще не визначився']
            .map((o, i) => `<label class="opt"><input type="radio" name="budget" value="${o}"${i === 0 ? ' required' : ''}><span>${o}</span></label>`)
            .join('')}
        </div>
      </fieldset>
      <fieldset class="quiz__step" data-step>
        <legend class="quiz__q">Куди надіслати підбірку?</legend>
        <div class="lead__fields">${leadFields({ pre, button: 'Отримати підбірку' }).replace(/\{\{id\}\}/g, 'q')}</div>
      </fieldset>
      <div class="quiz__nav">
        <button class="btn btn--text" type="button" data-quiz-back hidden>${ic('arrow-left')}Назад</button>
        <button class="btn btn--primary" type="button" data-quiz-next>Далі ${ic('arrow')}</button>
      </div>
      ${successBlock()}
    </form>
  </div>
</section>

${telegramBlock(pre)}
${faqBlock(faq, { pre })}
${contactsBlock(pre)}
`;
  return layout({
    rel: 'index.html',
    title: 'SMART CENTRE — авто з США та Європи під ключ і в наявності в Києві',
    description: `Пригін авто з США та Європи під ключ і ${N} перевірених авто в наявності в Києві. Купуємо лише у страхових і лізингових компаній, перевіряємо історію, розмитнюємо та реєструємо. ☎ ${site.phone}`,
    body,
    jsonld: [orgLd(), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }],
    bodyClass: 'page-home',
  });
}

function catalog() {
  const rel = 'avto-v-nayavnosti/index.html';
  const pre = '../';
  const prices = cars.map((c) => c.price);
  const years = [...new Set(cars.map((c) => c.year))].sort((a, b) => b - a);
  const count = (key, val) => cars.filter((c) => c[key] === val).length;
  const chipGroup = (name, key, label) => {
    const vals = [...new Set(cars.map((c) => c[key]))];
    return `<fieldset class="f-group"><legend>${label}</legend><div class="chips">
      ${vals.map((v) => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(v)}"><span>${esc(v)} <small>${count(key, v)}</small></span></label>`).join('')}
    </div></fieldset>`;
  };
  const priceSteps = [5000, 10000, 15000, 20000, 25000, 30000, 40000, 50000];
  const body = `
<section class="phead">
  ${mark('mark--draw')}
  <div class="container">
    ${breadcrumbs(pre, [{ label: 'Авто в наявності' }])}
    <div class="phead__row">
      <div>
        <h1 class="h1">Авто <em>в наявності</em></h1>
        <p class="phead__sub">${carsWord(N)} на майданчику в Києві — приїжджайте на огляд або замовте доставку у ваше місто.</p>
      </div>
      <a class="phead__aside" href="${pre}pid-zamovlennya/">
        <span class="ring-ic">${ic('ship')}</span>
        <span><small>Немає потрібного авто?</small><strong>Привеземо під замовлення ${ic('arrow')}</strong></span>
      </a>
    </div>
  </div>
</section>

<section class="catalog" data-catalog>
  <div class="container catalog__grid">
    <aside class="filters" id="filters" data-filters aria-label="Фільтри">
      <div class="filters__head">
        <p class="filters__title">${ic('filter')}Фільтри</p>
        <button class="filters__x" type="button" data-filters-close aria-label="Закрити фільтри">${ic('close')}</button>
      </div>
      <form class="filters__form" data-filter-form>
        <div class="f-group">
          <label class="f-label" for="f-q">Пошук</label>
          <div class="f-search">${ic('search')}<input id="f-q" name="q" type="search" placeholder="Модель, напр. Santa Fe" autocomplete="off"></div>
        </div>
        <div class="f-group">
          <label class="f-label" for="f-make">Марка</label>
          <select id="f-make" name="make" class="f-select"><option value="">Усі марки</option>${makes.map((m) => `<option value="${esc(m)}">${esc(m)} (${count('make', m)})</option>`).join('')}</select>
        </div>
        <div class="f-group">
          <span class="f-label" id="f-price-l">Ціна, $</span>
          <div class="f-range" role="group" aria-labelledby="f-price-l">
            <select name="min" class="f-select" aria-label="Ціна від"><option value="">від</option>${priceSteps.map((p) => `<option value="${p}">${price(p)}</option>`).join('')}</select>
            <select name="max" class="f-select" aria-label="Ціна до"><option value="">до</option>${priceSteps.map((p) => `<option value="${p}">${price(p)}</option>`).join('')}</select>
          </div>
        </div>
        <div class="f-group">
          <label class="f-label" for="f-year">Рік випуску від</label>
          <select id="f-year" name="year" class="f-select"><option value="">Будь-який</option>${years.map((y) => `<option value="${y}">${y}</option>`).join('')}</select>
        </div>
        ${chipGroup('fuel', 'fuel', 'Пальне')}
        ${chipGroup('trans', 'transmission', 'Коробка')}
        ${chipGroup('drive', 'drive', 'Привід')}
        <div class="filters__actions">
          <button class="btn btn--text" type="reset" data-filter-reset>Скинути</button>
          <button class="btn btn--primary filters__apply" type="button" data-filters-close>Показати <span data-count>${N}</span></button>
        </div>
      </form>
    </aside>
    <div class="catalog__main">
      <div class="toolbar">
        <p class="toolbar__count" aria-live="polite">Знайдено: <strong data-count>${N}</strong> авто</p>
        <div class="toolbar__right">
          <button class="btn btn--ghost btn--sm toolbar__filters" type="button" data-filters-open aria-controls="filters">${ic('filter')}Фільтри<span class="toolbar__badge" data-active-count hidden></span></button>
          <label class="toolbar__sort"><span class="sr">Сортування</span>
            <select data-sort class="f-select">
              <option value="new">Нові надходження</option>
              <option value="price-asc">Спершу дешевші</option>
              <option value="price-desc">Спершу дорожчі</option>
              <option value="year-desc">Новіші за роком</option>
              <option value="mileage-asc">Менший пробіг</option>
            </select>
          </label>
        </div>
      </div>
      <div class="active-filters" data-active-filters></div>
      <div class="grid-cards grid-cards--catalog" data-grid>
        ${cars.map((c, i) => carCard(c, pre, { eager: i < 3, h: 'h2' })).join('')}
        <aside class="gcta" data-grid-cta>
          <p class="kicker">Під замовлення</p>
          <p class="gcta__t">Не бачите свого авто?</p>
          <p class="gcta__d">Привеземо з США чи Європи у ваш бюджет — під ключ, до української реєстрації.</p>
          <button class="btn btn--primary btn--block" type="button" data-lead data-lead-title="Привезти авто під замовлення" data-lead-context="Каталог: картка в сітці">Підібрати авто ${ic('arrow')}</button>
          <a class="gcta__phone" href="${site.phoneHref}" data-track="call">${ic('phone')}${site.phone}</a>
        </aside>
      </div>
      <div class="empty" data-empty hidden>
        <p class="empty__t">За цими фільтрами авто в наявності немає</p>
        <p class="empty__d">Але ми можемо привезти його під замовлення з США чи Європи — у ваш бюджет.</p>
        <div class="empty__a">
          <button class="btn btn--primary" type="button" data-lead data-lead-title="Привезти авто під замовлення" data-lead-context="Каталог: нічого не знайдено">Залишити заявку ${ic('arrow')}</button>
          <button class="btn btn--ghost" type="button" data-filter-reset>Скинути фільтри</button>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="sec cta-band" aria-labelledby="cta-order-title">
  <div class="glow" aria-hidden="true"></div>
  <div class="container cta-band__grid">
    <div data-reveal>
      <p class="kicker">Під замовлення</p>
      <h2 class="h2" id="cta-order-title">Не знайшли своє авто? Привеземо з США чи Європи</h2>
      <p class="lead-p">Підбір, перевірка історії, доставка, розмитнення, ремонт і реєстрація — повністю під ключ. Ви отримуєте готове авто: сів і поїхав.</p>
      <a class="link-arrow" href="${pre}pid-zamovlennya/">Як ми працюємо ${ic('arrow')}</a>
    </div>
    <div class="panel" data-reveal>
      <h3 class="panel__t">Розрахувати авто під замовлення</h3>
      ${leadForm({ pre, context: 'Каталог: авто під замовлення', comment: true, commentLabel: 'Яке авто шукаєте?', commentPh: 'Марка, модель, рік, бюджет', button: 'Отримати розрахунок' })}
    </div>
  </div>
</section>
${telegramBlock(pre)}`;
  return layout({
    rel,
    title: `Авто в наявності в Києві — ${N} авто з США та Європи | SMART CENTRE`,
    description: `Каталог авто в наявності SMART CENTRE: ${N} перевірених автомобілів від ${price(minPrice)}. Фото, VIN, характеристики. Київ, вул. Зодчих 56. Доставка у ваше місто.`,
    body,
    active: 'catalog',
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: cars.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.url}/avto/${c.slug}/`, name: `${c.title} ${c.year}` })),
      },
    ],
    bodyClass: 'page-catalog',
  });
}

function carPage(c) {
  const rel = `avto/${c.slug}/index.html`;
  const pre = '../../';
  const carStr = `${c.title} ${c.year}, ${price(c.price)}, VIN ${c.vin}`;
  const specs = [
    ['calendar', 'Рік', c.year],
    ['road', 'Пробіг', km(c.mileage)],
    ['fuel', 'Паливо', c.fuel],
    ['engine', 'Двигун', c.engine],
    ['power', 'Потужність', c.power],
    ['gearbox', 'Коробка', c.transmission],
    ['drive', 'Привід', c.drive],
    ['hash', 'VIN', c.vin],
  ].filter((s) => s[2]);
  const similar = cars
    .filter((x) => x.id !== c.id)
    .map((x) => ({ x, s: (x.make === c.make ? 0 : 1) + Math.abs(x.price - c.price) / Math.max(c.price, 1) }))
    .sort((a, b) => a.s - b.s)
    .slice(0, 4)
    .map((o) => o.x);
  const imgs = Array.from({ length: c.photos }, (_, i) => i);
  const body = `
<section class="car">
  <div class="container">
    ${breadcrumbs(pre, [{ label: 'Авто в наявності', href: 'avto-v-nayavnosti/' }, { label: `${c.title} ${c.year}` }])}
    <div class="car__grid">
      <div class="car__gallery">
        <div class="gal" data-gallery>
          <div class="gal__stage">
            <div class="gal__track" data-track tabindex="0" aria-label="Фото ${esc(c.title)}">
              ${imgs
                .map(
                  (i) => `<figure class="gal__slide"><img src="${photo(pre, c, i)}" srcset="${photo(pre, c, i, 's')} 560w, ${photo(pre, c, i)} 1000w" sizes="(min-width: 1100px) 60vw, 100vw" alt="${esc(c.title)} ${c.year} — фото ${i + 1}" width="1000" height="667" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></figure>`
                )
                .join('')}
            </div>
            <button class="gal__btn gal__btn--prev" type="button" data-prev aria-label="Попереднє фото">${ic('chevron-l')}</button>
            <button class="gal__btn gal__btn--next" type="button" data-next aria-label="Наступне фото">${ic('chevron-r')}</button>
            <span class="gal__count"><span data-cur>1</span> / ${c.photos}</span>
            <button class="gal__zoom" type="button" data-zoom aria-label="Відкрити фото на весь екран">${ic('expand')}</button>
          </div>
          <div class="gal__thumbs" data-thumbs>
            ${imgs.map((i) => `<button type="button" class="gal__thumb${i === 0 ? ' is-active' : ''}" data-thumb="${i}" aria-label="Фото ${i + 1}"><img src="${photo(pre, c, i, 's')}" alt="" width="140" height="93" loading="lazy" decoding="async"></button>`).join('')}
          </div>
        </div>
      </div>

      <aside class="car__panel">
        <div class="buy" data-buy>
          <p class="buy__badge">${ic('check')}В наявності · Київ</p>
          <h1 class="buy__title">${esc(c.title)}</h1>
          <p class="buy__meta"><span>${c.year}</span><span>${km(c.mileage)}</span><span>${esc(c.fuel)}</span><span>${esc(c.transmission)}</span></p>
          <p class="buy__price"><small>Ціна</small><strong>${price(c.price)}</strong></p>
          <div class="buy__actions">
            <button class="btn btn--primary btn--lg btn--block" type="button" data-lead data-lead-title="Купити ${esc(c.title)}" data-lead-context="Авто: купити" data-car="${esc(carStr)}">Купити це авто ${ic('arrow')}</button>
            <button class="btn btn--ghost btn--block" type="button" data-lead data-lead-title="Записатися на огляд" data-lead-context="Авто: огляд" data-car="${esc(carStr)}">${ic('calendar')}Записатися на огляд</button>
            <a class="btn btn--text btn--block" href="${site.credit}" target="_blank" rel="noopener">${ic('coins')}Порахувати в кредит ${ic('external', 'ic--sm')}</a>
          </div>
          <a class="buy__call" href="${site.phoneHref}" data-track="call">
            <span class="buy__call-ic">${ic('phone')}</span>
            <span><small>Запитати про це авто</small><strong>${site.phone}</strong></span>
          </a>
          <ul class="buy__notes">
            <li>${ic('pin')}${site.city}, ${site.street}, ${site.addressNote}</li>
            <li>${ic('route')}Доставимо авто у ваше місто</li>
          </ul>
        </div>
      </aside>

      <div class="car__info">
        <section class="specs" aria-labelledby="specs-title">
          <h2 class="h3" id="specs-title">Характеристики</h2>
          <dl class="specs__grid">
            ${specs.map(([i, k, v]) => `<div class="spec">${ic(i)}<dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
          </dl>
        </section>
        ${c.desc ? `<section class="desc" aria-labelledby="desc-title"><h2 class="h3" id="desc-title">Опис</h2><div class="desc__body prose" data-desc>${descHtml(c.desc)}</div><button class="btn btn--ghost btn--sm desc__more" type="button" data-desc-more hidden aria-expanded="false">Показати повністю ${ic('chevron')}</button></section>` : ''}
        <section class="car-why">
          <h2 class="h3">Купуючи в SMART CENTRE</h2>
          <ul class="checks checks--dark">
            <li>${ic('check')}Купуємо авто тільки у страхових та лізингових компаній</li>
            <li>${ic('check')}Кожне авто перевіряємо за кількома сервісами з повною історією</li>
            <li>${ic('check')}Доставимо авто у ваше місто</li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</section>

<section class="sec similar" aria-labelledby="sim-title">
  <div class="container">
    <div class="sec__head sec__head--row">
      <div><p class="kicker">Ще варіанти</p><h2 class="h2" id="sim-title">Схожі авто <em>в наявності</em></h2></div>
      <a class="link-arrow" href="${pre}avto-v-nayavnosti/">Весь каталог ${ic('arrow')}</a>
    </div>
    <div class="grid-cards grid-cards--rail">${similar.map((x) => carCard(x, pre)).join('')}</div>
  </div>
</section>
${telegramBlock(pre)}

<dialog class="lightbox" data-lightbox aria-label="Фото ${esc(c.title)}">
  <button class="lightbox__x" type="button" data-close aria-label="Закрити">${ic('close')}</button>
  <div class="lightbox__track" data-lb-track>
    ${imgs.map((i) => `<figure class="lightbox__slide"><img data-src="${photo(pre, c, i)}" alt="${esc(c.title)} — фото ${i + 1}" width="1000" height="667"></figure>`).join('')}
  </div>
  <button class="gal__btn gal__btn--prev" type="button" data-lb-prev aria-label="Попереднє фото">${ic('chevron-l')}</button>
  <button class="gal__btn gal__btn--next" type="button" data-lb-next aria-label="Наступне фото">${ic('chevron-r')}</button>
  <span class="gal__count"><span data-lb-cur>1</span> / ${c.photos}</span>
</dialog>`;
  const descText = `${c.title} ${c.year} в наявності в Києві за ${price(c.price)}: ${km(c.mileage)}, ${c.fuel.toLowerCase()}, ${c.engine}${c.power ? ' ' + c.power : ''}, ${c.transmission.toLowerCase()}, привід ${c.drive.toLowerCase()}. VIN ${c.vin}. SMART CENTRE.`;
  return layout({
    rel,
    title: `${c.title} ${c.year} — ${price(c.price)} | Авто в наявності SMART CENTRE`,
    description: descText,
    body,
    active: 'catalog',
    car: c,
    ogImage: `assets/photos/${c.id}/00.webp`,
    bodyClass: 'page-car',
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'Car',
        name: `${c.title} ${c.year}`,
        brand: { '@type': 'Brand', name: c.make },
        model: c.model,
        vehicleModelDate: String(c.year),
        vehicleIdentificationNumber: c.vin,
        mileageFromOdometer: { '@type': 'QuantitativeValue', value: c.mileage * 1000, unitCode: 'KMT' },
        fuelType: c.fuel,
        vehicleTransmission: c.transmission,
        driveWheelConfiguration: c.drive,
        image: imgs.slice(0, 5).map((i) => `${site.url}/assets/photos/${c.id}/${String(i).padStart(2, '0')}.webp`),
        offers: { '@type': 'Offer', price: c.price, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: `${site.url}/avto/${c.slug}/`, seller: { '@type': 'AutoDealer', name: 'SMART CENTRE' } },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Головна', item: `${site.url}/` },
          { '@type': 'ListItem', position: 2, name: 'Авто в наявності', item: `${site.url}/avto-v-nayavnosti/` },
          { '@type': 'ListItem', position: 3, name: `${c.title} ${c.year}` },
        ],
      },
    ],
  });
}

function orderPage() {
  const rel = 'pid-zamovlennya/index.html';
  const pre = '../';
  const orderFaq = faq.filter((_, i) => [0, 1, 2, 3, 5, 7].includes(i));
  const body = `
<section class="phero">
  ${mark('mark--draw')}
  <div class="container phero__grid">
    <div class="phero__copy">
      ${breadcrumbs(pre, [{ label: 'Під замовлення' }])}
      <p class="kicker">Авто під замовлення</p>
      <h1 class="h1">Авто з США та Європи <em>під ключ</em></h1>
      <p class="phero__lead">Підбір, покупка та доставка автомобілів, мототехніки, човнів і катерів з США та країн Європи — швидко, зручно та без зайвого клопоту. Ви отримуєте готове авто на українській реєстрації.</p>
      <div class="hero__actions">
        <a class="btn btn--primary btn--lg" href="#order-form">Розрахувати моє авто ${ic('arrow')}</a>
        <a class="btn btn--ghost btn--lg" href="${site.phoneHref}" data-track="call">${ic('phone')}${site.phone}</a>
      </div>
    </div>
    <figure class="phero__media">
      <img src="${pre}assets/img/logistics.webp" alt="Авто з США в порту перед відправкою морем" width="720" height="480" fetchpriority="high" decoding="async">
      <figcaption>${ic('ship')}<span>Доставка в порт США → морем у Клайпеду → розмитнення</span></figcaption>
    </figure>
  </div>
  <div class="container">
    <ul class="facts">
      <li><span class="ring-ic">${ic('shield')}</span><span><strong>Страхові та лізингові</strong>Купуємо тільки в них</span></li>
      <li><span class="ring-ic">${ic('search')}</span><span><strong>Кілька сервісів</strong>Перевірка повної історії</span></li>
      <li><span class="ring-ic">${ic('ship')}</span><span><strong>США → Клайпеда</strong>Трансатлантична логістика</span></li>
      <li><span class="ring-ic">${ic('key')}</span><span><strong>Українська реєстрація</strong>Сів і поїхав</span></li>
    </ul>
  </div>
</section>

${servicesBlock(pre, { withCta: false })}
${processBlock(pre, { id: 'etapy', cta: false })}
${advantagesBlock(pre)}

<section class="sec cta-band" id="order-form" aria-labelledby="order-form-title">
  <div class="glow" aria-hidden="true"></div>
  <div class="container cta-band__grid">
    <div data-reveal>
      <p class="kicker">Консультація</p>
      <h2 class="h2" id="order-form-title">Розкажіть, яке авто шукаєте — ми підберемо варіанти</h2>
      <p class="lead-p">Фахівці SMART CENTRE зроблять повне дефектування та кошторис, щоб обрати найкраще авто саме у ваш бюджет.</p>
      <ul class="checks">
        <li>${ic('check')}Авто, мототехніка, човни та катери</li>
        <li>${ic('check')}Електромобілі з Норвегії та Європи з відеооглядом</li>
        <li>${ic('check')}Автопідбір по Україні з перевіркою юридичної чистоти</li>
      </ul>
    </div>
    <div class="panel" data-reveal>
      <h3 class="panel__t">Отримати розрахунок</h3>
      ${leadForm({ pre, context: 'Під замовлення: розрахунок', comment: true, commentLabel: 'Яке авто шукаєте?', commentPh: 'Марка, модель, рік, бюджет', button: 'Отримати розрахунок' })}
    </div>
  </div>
</section>
${telegramBlock(pre)}
${faqBlock(orderFaq, { pre, title: 'Запитання про пригін авто' })}`;
  return layout({
    rel,
    title: 'Авто з США та Європи під замовлення під ключ | SMART CENTRE',
    description: `Пригін авто з США та Європи під ключ: підбір, перевірка історії, доставка морем у Клайпеду, розмитнення, ремонт, сертифікація та реєстрація. Також мото, човни, електромобілі з Норвегії. ☎ ${site.phone}`,
    body,
    active: 'order',
    ogImage: 'assets/img/logistics.webp',
    bodyClass: 'page-order',
    jsonld: [
      orgLd(),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: orderFaq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  });
}

function partnersPage() {
  const rel = 'partneram/index.html';
  const pre = '../';
  const p = site.partners;
  const support = [
    ['grad', 'Навчання', 'Як і де шукати клієнтів, як укладати угоди та інше.'],
    ['doc', 'Юридичний супровід', 'Повний юридичний супровід вашого філіалу.'],
    ['building', 'Підбір приміщення', 'Допоможемо знайти локацію під філіал.'],
    ['users', 'Підбір персоналу', 'Знайдемо команду для роботи.'],
    ['globe', 'Ваш сайт', 'Робота з вашим особистим сайтом.'],
    ['megaphone', 'Реклама онлайн та офлайн', 'Потужний централізований маркетинг і ведення рекламної кампанії.'],
  ];
  const formats = [
    ['Філіал SMART CENTRE', 'Відкриття і ведення прибуткового філіалу з пригону авто та іншої техніки з США та Норвегії — з нашою безпосередньою підтримкою.'],
    ['Без офісу та співробітників', 'Інші варіанти співпраці — коли ви не готові відкривати офіс і наймати команду.'],
    ['Посередництво', 'Станьте нашими посередниками та отримуйте свою винагороду.'],
    ['Для автодилерів', 'Для вже існуючих автодилерів — вигідні умови співпраці.'],
  ];
  const body = `
<section class="phero">
  ${mark('mark--draw')}
  <div class="container phero__grid">
    <div class="phero__copy">
      ${breadcrumbs(pre, [{ label: 'Партнерам' }])}
      <p class="kicker">Франшиза SMART CENTRE</p>
      <h1 class="h1">Авто-бізнес по франшизі <em>з мінімальними вкладеннями</em></h1>
      <p class="phero__lead">Франшиза з пригону авто з США та Європи — офіційно, на українській реєстрації, плюс комерційні авто в наявності. Ми робимо бізнес з якісним підходом до кожної дрібниці й готові ділитися досвідом.</p>
      <div class="hero__actions">
        <a class="btn btn--primary btn--lg" href="${p.phoneHref}" data-track="call">${ic('phone')}${p.phone}</a>
        <a class="btn btn--ghost btn--lg" href="#partner-form">Залишити заявку</a>
      </div>
    </div>
    <figure class="phero__media phero__media--clip">
      <img src="${pre}assets/img/partnering.webp" alt="Партнерство зі SMART CENTRE" width="1124" height="726" fetchpriority="high" decoding="async">
    </figure>
  </div>
</section>

<section class="sec" aria-labelledby="pp-title">
  <div class="container split">
    <div data-reveal>
      <p class="kicker">Ваш надійний партнер у світі автомобілів</p>
      <h2 class="h2" id="pp-title">Відкриття і ведення філіалів з потужним централізованим маркетингом</h2>
    </div>
    <div class="split__text" data-reveal>
      <p class="lead-p">Маємо великі переваги та вигоди порівняно з іншими франчайзерами на ринку — детальніше за телефоном або під час зустрічі.</p>
      <p>Ми надаємо безпосередню підтримку у вирішенні всіх питань і нюансів з відкриття та ведення прибуткових філіалів з пригону авто та іншої техніки з США та Норвегії — і супроводжуємо комплексно, до результату.</p>
    </div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="sup-title">
  <div class="container">
    <div class="sec__head" data-reveal>
      <p class="kicker kicker--dark">Що ви отримуєте</p>
      <h2 class="h2" id="sup-title">Підтримка на кожному кроці</h2>
    </div>
    <ul class="support">
      ${support.map(([i, t, d], k) => `<li class="support__item" data-reveal style="--d:${(k % 3) * 70}ms">${ic(i)}<h3>${t}</h3><p>${d}</p></li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec" aria-labelledby="fmt-title">
  <div class="container">
    <div class="sec__head" data-reveal>
      <p class="kicker">Формати співпраці</p>
      <h2 class="h2" id="fmt-title">Оберіть формат, який підходить саме вам</h2>
    </div>
    <ol class="formats">
      ${formats.map(([t, d], k) => `<li class="format" data-reveal style="--d:${k * 70}ms"><span class="format__n">${String(k + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}
    </ol>
    <p class="note" data-reveal>Інвестуйте в професіоналів своєї справи.</p>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="our-title">
  <div class="container split">
    <div data-reveal>
      <p class="kicker kicker--dark">Що ми вміємо</p>
      <h2 class="h2" id="our-title">Послуги, які ми відшліфували до дрібниць</h2>
      <p class="lead-p">Ваші клієнти отримають повний цикл — від підбору до передачі авто власнику.</p>
    </div>
    <ul class="ticks" data-reveal>
      ${phases.flatMap((ph) => ph.steps).map((s) => `<li>${ic('check')}${s.t}</li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec cta-band" id="partner-form" aria-labelledby="pf-title">
  <div class="glow" aria-hidden="true"></div>
  <div class="container cta-band__grid">
    <div data-reveal>
      <p class="kicker">Стати партнером</p>
      <h2 class="h2" id="pf-title">Поговорімо про ваш філіал</h2>
      <p class="lead-p">Шановні майбутні партнери, просимо телефонувати за вказаним номером — це пришвидшить відповідь.</p>
      <a class="person" href="${p.phoneHref}" data-track="call">
        <span class="person__ic">${ic('phone')}</span>
        <span><small>${p.role}</small><strong>${p.manager}</strong><em>${p.phone}</em></span>
      </a>
    </div>
    <div class="panel" data-reveal>
      <h3 class="panel__t">Заявка на партнерство</h3>
      ${leadForm({ pre, context: 'Партнерам: франшиза', comment: true, commentLabel: 'Ваше місто та формат', commentPh: 'Наприклад: Львів, філіал з офісом', button: 'Надіслати заявку' })}
    </div>
  </div>
</section>`;
  return layout({
    rel,
    title: 'Франшиза з пригону авто з США та Європи | Партнерам SMART CENTRE',
    description: 'Франшиза SMART CENTRE: авто-бізнес з мінімальними вкладеннями. Навчання, юридичний супровід, підбір приміщення та персоналу, централізований маркетинг. ☎ +38 (073) 121 92 21',
    body,
    active: 'partners',
    ogImage: 'assets/img/partnering.webp',
    bodyClass: 'page-partners',
  });
}

function contactsPage() {
  const rel = 'kontakty/index.html';
  const pre = '../';
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&amp;output=embed`;
  const body = `
<section class="phead">
  ${mark('mark--draw')}
  <div class="container">
    ${breadcrumbs(pre, [{ label: 'Контакти' }])}
    <h1 class="h1">Зв'яжіться <em>з нами</em></h1>
    <p class="phead__sub">${site.support}.</p>
  </div>
</section>
<section class="contacts">
  <div class="container contacts__grid">
    <div class="contacts__cards">
      <a class="ccard" href="${site.phoneHref}" data-track="call">${ic('phone')}<small>Телефон</small><strong>${site.phone}</strong><span>Дзвоніть — підтримка 24/7</span></a>
      <a class="ccard" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(site.mapsQuery)}" target="_blank" rel="noopener">${ic('pin')}<small>Адреса</small><strong>${site.city}, ${site.street}</strong><span>${site.addressNote}</span></a>
      <a class="ccard" href="mailto:${site.email}">${ic('mail')}<small>Email</small><strong>${site.email}</strong><span>Пишіть нам будь-коли</span></a>
      <a class="ccard" href="${site.telegram}" target="_blank" rel="noopener">${ic('telegram')}<small>Telegram-канал</small><strong>SOLD OUT</strong><span>Нові надходження та акції</span></a>
      <div class="ccard ccard--plain">${ic('handshake')}<small>Партнерам і франшиза</small><strong><a href="${site.partners.phoneHref}">${site.partners.phone}</a></strong><span>${site.partners.role} — ${site.partners.manager}</span></div>
      <div class="ccard ccard--plain">${ic('users')}<small>Соцмережі</small><div class="socials socials--lg">${socials()}</div></div>
    </div>
    <div class="panel contacts__form">
      <h2 class="panel__t">Напишіть нам</h2>
      <p class="panel__d">Залиште номер і повідомлення — передзвонимо найближчим часом.</p>
      ${leadForm({ pre, context: 'Сторінка контактів', comment: true, commentLabel: 'Повідомлення', commentPh: 'Ваше запитання', button: 'Надіслати повідомлення' })}
    </div>
  </div>
  <div class="container">
    <div class="map" data-map data-src="${mapSrc}">
      <img src="${pre}assets/img/lot.webp" alt="Майданчик SMART CENTRE у Києві" width="720" height="480" loading="lazy" decoding="async">
      <div class="map__cover">
        <p><strong>${site.city}, ${site.street}</strong>${site.addressNote}</p>
        <button class="btn btn--primary" type="button" data-map-load>${ic('pin')}Показати на мапі</button>
        <a class="btn btn--ghost" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(site.mapsQuery)}" target="_blank" rel="noopener">${ic('route')}Прокласти маршрут</a>
      </div>
    </div>
  </div>
</section>
${telegramBlock(pre)}`;
  return layout({
    rel,
    title: 'Контакти SMART CENTRE — Київ, вул. Зодчих 56 | ☎ +38 (063) 135-55-03',
    description: `Контакти SMART CENTRE: Київ, вул. Зодчих 56 (фасад Великої Кільцевої дороги). Телефон ${site.phone}, email ${site.email}. Підтримка клієнтів 24/7.`,
    body,
    active: 'contacts',
    jsonld: [orgLd()],
    bodyClass: 'page-contacts',
  });
}

function privacyPage() {
  const rel = 'polityka-konfidentsiynosti/index.html';
  const pre = '../';
  const body = `
<section class="phead">
  <div class="container">
    ${breadcrumbs(pre, [{ label: 'Політика конфіденційності' }])}
    <h1 class="h1">Політика конфіденційності</h1>
  </div>
</section>
<section class="sec sec--tight">
  <div class="container prose prose--page">
    <h2>1. Відповідальність</h2>
    <p>Згідно із Законом України від 01 червня 2010 року № 2297-VI «Про захист персональних даних» (надалі — «Закон») під персональними даними розуміють відомості чи сукупність відомостей про фізичну особу, яка ідентифікована або може бути конкретно ідентифікована. Згідно з Політикою конфіденційності в поняття «особистої інформації» входить інформація, або частина інформації, котра дозволяє Вас ідентифікувати. Як правило, сюди входить ім'я та прізвище, псевдонім (нік), адреса електронної пошти та номер телефону, може також входити така інформація, як IP-адреса. Такі відомості ми можемо отримати безпосередньо від Вас, наприклад, при реєстрації на сайті, наданні контактних даних, інформації, отриманої із банківської картки або платежів, а також іншу особисту інформацію, яку Ви добровільно надали нам.</p>
    <p>Компанія з великою повагою ставиться до конфіденційної (персональної) інформації всіх без винятку осіб, які відвідали сайт, а також тих, хто користується наданими сайтом послугами; у зв'язку з чим Компанія прагне захищати конфіденційність персональних даних, тим самим створивши і забезпечивши максимально комфортні умови використання сервісів Сайту кожному користувачеві.</p>
    <h2>2. Продукти, послуги та ціни</h2>
    <p>Особиста інформація Членів, зібрана під час реєстрації (або в будь-який інший час), переважно використовується для підготовки Продуктів або Послуг відповідно до Ваших потреб. Ваша інформація не буде передана або продана третім особам.</p>
    <h2>3. Ваша особиста інформація</h2>
    <p>Особиста інформація відвідувачів сайту, зібрана при реєстрації, використовується для надання послуг відповідно до Ваших потреб, у першу чергу для надання послуг або у договірних відносинах, а також для відповідей на Ваші запитання. Також ми можемо використовувати Вашу контактну інформацію в поштових відправленнях, а саме повідомляти Вас про нові можливості, акції та інші новини. Ми діємо відповідно до цієї Політики конфіденційності, на підставі Положення про обробку і захист персональних даних та на підставі чинного законодавства України.</p>
    <p>Ми маємо право зберігати Персональні дані стільки, скільки необхідно для реалізації мети, що зазначена у даній Політиці, або у строки, встановлені чинним законодавством України, або до моменту видалення Вами цих даних.</p>
    <h2>4. Контактна інформація</h2>
    <p>З питань щодо обробки персональних даних пишіть на <a href="mailto:${site.email}">${site.email}</a>.</p>
  </div>
</section>`;
  return layout({
    rel,
    title: 'Політика конфіденційності | SMART CENTRE',
    description: 'Політика конфіденційності сайту SMART CENTRE: які персональні дані ми збираємо, як використовуємо та зберігаємо.',
    body,
    bodyClass: 'page-privacy',
  });
}

function notFound() {
  // 404 віддається з будь-якої адреси, тому відносні шляхи рахуються від <base>,
  // який визначається на льоту: корінь домену або підпапка GitHub Pages.
  const pre = '';
  const body = `
<section class="nf">
  <div class="container nf__in">
    <p class="nf__code">404</p>
    <h1 class="h1">Сторінку не знайдено</h1>
    <p class="phead__sub">Можливо, авто вже продане або посилання застаріло. Перегляньте актуальну наявність або залиште заявку — підберемо схоже.</p>
    <div class="hero__actions">
      <a class="btn btn--primary btn--lg" href="${pre}avto-v-nayavnosti/">Авто в наявності ${ic('arrow')}</a>
      <a class="btn btn--ghost btn--lg" href="${pre}">На головну</a>
    </div>
  </div>
</section>`;
  return layout({ rel: '404.html', title: 'Сторінку не знайдено | SMART CENTRE', description: 'Сторінку не знайдено.', body, pre, bodyClass: 'page-404 page-noindex' });
}

/* ---------- run ---------- */
// Мініфікація CSS (без залежностей): main.css → main.min.css
{
  const css = fs.readFileSync(path.join(out, 'assets/css/main.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
  fs.writeFileSync(path.join(out, 'assets/css/main.min.css'), css);
}
// прибрати старі сторінки авто
fs.rmSync(path.join(out, 'avto'), { recursive: true, force: true });

write('index.html', home());
write('avto-v-nayavnosti/index.html', catalog());
cars.forEach((c) => write(`avto/${c.slug}/index.html`, carPage(c)));
write('pid-zamovlennya/index.html', orderPage());
write('partneram/index.html', partnersPage());
write('kontakty/index.html', contactsPage());
write('polityka-konfidentsiynosti/index.html', privacyPage());
write('404.html', notFound());

const urls = ['', 'avto-v-nayavnosti/', 'pid-zamovlennya/', 'partneram/', 'kontakty/', 'polityka-konfidentsiynosti/', ...cars.map((c) => `avto/${c.slug}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.url}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
write('.nojekyll', '');

// Редиректи зі старих адрес smartcentre.ua (для статичного хостингу).
// На власному сервері краще налаштувати 301 — див. README.
const redirect = (from, to) => {
  const depth = from.split('/').filter(Boolean).length;
  const rel = '../'.repeat(depth) + to;
  write(`${from}index.html`, `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>Переадресація…</title><meta name="robots" content="noindex"><link rel="canonical" href="${site.url}/${to}"><meta http-equiv="refresh" content="0; url=${rel}"></head><body><p><a href="${rel}">Перейти на нову сторінку</a></p></body></html>`);
};
redirect('category/legkovi-avtomobili-v-nayavnosti/', 'avto-v-nayavnosti/');
redirect('partners/about/', 'partneram/');
redirect('partners/', 'kontakty/');
fs.rmSync(path.join(out, 'car'), { recursive: true, force: true });
cars.forEach((c) => redirect(`car/${c.slug}/`, `avto/${c.slug}/`));
console.log(`Built ${urls.length} pages + 404 → docs/`);
