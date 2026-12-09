/* ===== EDITE AQUI: dados do cliente ===== */
const CONFIG = {
  whatsapp: '5522999999999',           // DDI + DDD + número, só dígitos
  instagram: 'https://instagram.com/', // perfil do cliente
  endereco: 'Araruama-RJ',             // ex.: 'Rua X, 123, Centro, Araruama-RJ'
  horario: '',                         // ex.: 'Qui a dom, das 18h às 2h'. Vazio = "chama no Whats"
};

const root = document.documentElement;
const fine = matchMedia('(hover: hover) and (pointer: fine)');

/* WhatsApp: every [data-wa] opens a chat with its own ready message. */
document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});
document.querySelectorAll('[data-ig]').forEach((a) => { a.href = CONFIG.instagram; });
document.querySelectorAll('[data-address]').forEach((el) => { el.textContent = CONFIG.endereco; });
if (CONFIG.horario) document.querySelectorAll('[data-hours]').forEach((el) => { el.textContent = `${CONFIG.horario}. Pra garantir mesa, chama no WhatsApp.`; });

/* 18+ gate, once per browser. */
const age = document.getElementById('age');
try {
  if (age && localStorage.getItem('wk18') !== '1' && age.showModal) {
    age.showModal();
    age.addEventListener('cancel', (e) => e.preventDefault());
    age.querySelector('[data-age]').addEventListener('click', () => { localStorage.setItem('wk18', '1'); age.close(); });
  }
} catch (e) { /* storage blocked: skip the gate rather than lock the page */ }

/* FAQ: one open at a time. */
const faq = [...document.querySelectorAll('.dw-faq__item')];
const setFaq = (item, open) => {
  item.classList.toggle('is-open', open);
  item.querySelector('.dw-faq__q').setAttribute('aria-expanded', String(open));
  item.querySelector('.dw-faq__panel').inert = !open;
};
faq.forEach((item) => item.querySelector('.dw-faq__q').addEventListener('click', () => {
  const open = !item.classList.contains('is-open');
  faq.forEach((o) => o !== item && setFaq(o, false));
  setFaq(item, open);
}));

/* Header hides on scroll down, returns on scroll up. */
const hdr = document.querySelector('.hdr');
let lastHdrY = scrollY;
addEventListener('scroll', () => {
  hdr.classList.toggle('is-hidden', scrollY > 200 && scrollY > lastHdrY);
  lastHdrY = scrollY;
}, { passive: true });

/* Night list: preview follows the pointer. */
document.addEventListener('pointermove', (e) => {
  if (!fine.matches || !e.target.closest) return;
  const list = e.target.closest('[data-dw-index-list]');
  if (!list) return;
  const r = list.getBoundingClientRect();
  list.style.setProperty('--x', `${e.clientX - r.left}px`);
  list.style.setProperty('--y', `${e.clientY - r.top}px`);
}, { passive: true });

/* ===== Motion layer (ported from dewleigh-journal.js) ===== */
if (root.classList.contains('dwj-pre')) {
  try {
    const span = (cls, text) => { const s = document.createElement('span'); s.className = cls; if (text) s.textContent = text; return s; };

    const split = (el, mode) => {
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      const wrap = span(`dwj-split dwj-split--${mode}`);
      const units = [];
      while (el.firstChild) wrap.appendChild(el.firstChild);
      const walk = (node) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.nodeType === Node.ELEMENT_NODE) { walk(n); return; }
          if (n.nodeType !== Node.TEXT_NODE) return;
          const frag = document.createDocumentFragment();
          n.textContent.split(/([ \t\n\r\f]+)/).forEach((part, i) => {
            if (i % 2) { frag.appendChild(document.createTextNode(' ')); return; }
            if (!part) return;
            if (mode === 'words') { const w = span('dwj-wd', part); units.push(w); frag.appendChild(w); return; }
            part.match(/[^-]+-?|-/g).forEach((piece) => {
              const w = span('dwj-w');
              Array.from(piece).forEach((ch) => { const c = span('dwj-c', ch); units.push(c); w.appendChild(c); });
              frag.appendChild(w);
            });
          });
          n.replaceWith(frag);
        });
      };
      walk(wrap);
      if (mode === 'chars') { wrap.setAttribute('aria-hidden', 'true'); el.appendChild(span('dwj-sr', text)); }
      el.appendChild(wrap);
      el.classList.add('dwj-ready');
      return { wrap, units };
    };

    const roll = (el) => {
      const node = Array.from(el.childNodes).find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      if (!node) return;
      const text = node.textContent.replace(/\s+/g, ' ').trim();
      const box = span('dwj-roll');
      box.setAttribute('aria-hidden', 'true');
      ['dwj-roll__row', 'dwj-roll__row dwj-roll__row--b'].forEach((cls) => {
        const row = span(cls);
        Array.from(text).forEach((ch, k) => { const c = span('dwj-c', ch); c.style.setProperty('--hd', `${k * 18}ms`); row.appendChild(c); });
        box.appendChild(row);
      });
      node.replaceWith(span('dwj-sr', text), box);
    };

    const jobs = new Map();
    const watch = (el, run) => {
      const target = el.closest('.dw-hero') || el;
      jobs.set(target, [...(jobs.get(target) || []), run]);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      io.unobserve(entry.target);
      jobs.get(entry.target).forEach((run) => run());
    }), { rootMargin: '0px 0px -12% 0px' });

    document.querySelectorAll('main .dw-heading, .dw-index__title').forEach((el) => {
      const { wrap, units } = split(el, 'chars');
      const base = el.closest('.dw-hero') ? 150 : 0;
      const step = Math.min(34, 950 / Math.max(units.length, 1));
      units.forEach((c, k) => { c.style.setProperty('--cd', `${Math.round(base + k * step)}ms`); c.style.setProperty('--hd', `${k * 28}ms`); });
      watch(el, () => { wrap.classList.add('is-in'); setTimeout(() => wrap.classList.add('is-done'), base + units.length * step + 1400); });
    });

    document.querySelectorAll('main .dw-lead').forEach((el) => {
      const { wrap, units } = split(el, 'words');
      const base = el.closest('.dw-hero') ? 480 : 240;
      const step = Math.min(26, 650 / Math.max(units.length, 1));
      units.forEach((w, k) => w.style.setProperty('--cd', `${Math.round(base + k * step)}ms`));
      watch(el, () => wrap.classList.add('is-in'));
    });

    [
      ['up', 1350, '.dw-hero__ctas, main .dw-link, .dw-shelf__grid > li, .dw-feature__copy > .dw-btn, .dw-step > *, .dw-index__link > :not(.dw-index__thumb):not(.dw-index__title), .dw-cta .dw-btn, .dw-faq__item'],
      ['wipe', 2000, '.dw-feature__main, .dw-feature__inset'],
      ['line', 1600, '.dw-index__row, .dw-step'],
    ].forEach(([kind, duration, selector]) => {
      document.querySelectorAll(selector).forEach((el) => {
        let d = Math.min(Array.from(el.parentElement.children).indexOf(el), 6) * 90;
        if (el.matches('.dw-hero__ctas')) d = 780;
        if (el.matches('.dw-btn')) d += 380;
        el.dataset.dwj = kind;
        el.style.setProperty('--d', `${d}ms`);
        el.classList.add('dwj-ready');
        watch(el, () => { el.classList.add('is-in'); setTimeout(() => el.removeAttribute('data-dwj'), d + duration + 100); });
      });
    });

    const hero = document.querySelector('.dw-hero');
    if (hero) watch(hero, () => hero.classList.add('is-in'));

    if (fine.matches) {
      document.querySelectorAll('.dw-btn, .dw-link').forEach(roll);
      document.querySelectorAll('.dw-hero .dw-btn, .dw-cta .dw-btn, .dw-feature__copy .dw-btn').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          btn.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1)}px`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
      });
      document.querySelectorAll('.dw-tilt').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${(-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2)}deg`);
          card.style.setProperty('--ty', '-6px');
        });
        card.addEventListener('pointerleave', () => ['--ry', '--rx', '--ty'].forEach((p) => card.style.removeProperty(p)));
      });
    }

    // The moving banner speeds up while the page scrolls, then eases back.
    const bands = [...document.querySelectorAll('.dw-marquee__track')].map((t) => t.getAnimations && t.getAnimations()[0]).filter((a) => a && a.updatePlaybackRate);
    if (bands.length) {
      let lastY = scrollY, boost = 0, rate = 1, ticking = false;
      const tick = () => {
        boost *= 0.92;
        rate += (1 + boost - rate) * 0.12;
        const settled = boost < 0.01 && Math.abs(rate - 1) < 0.01;
        if (settled) rate = 1;
        bands.forEach((a) => a.updatePlaybackRate(rate));
        ticking = !settled;
        if (ticking) requestAnimationFrame(tick);
      };
      addEventListener('scroll', () => {
        boost = Math.min(boost + Math.abs(scrollY - lastY) / 40, 4);
        lastY = scrollY;
        if (!ticking) { ticking = true; requestAnimationFrame(tick); }
      }, { passive: true });
    }

    const fontsReady = document.fonts && document.fonts.load
      ? Promise.all([document.fonts.load('condensed 800 100px Archivo', 'WHISKERIA'), document.fonts.load('400 16px Archivo', 'Whiskeria')]).catch(() => {})
      : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(() => jobs.forEach((runs, el) => io.observe(el)));
  } catch (err) {
    root.classList.remove('dwj-pre'); // never leave content hidden
  }

  /* Smoke drifting up through the hero. */
  const cv = document.querySelector('.smoke');
  const ctx = cv && cv.getContext('2d');
  if (ctx) {
    let w, h, on = true;
    const puffs = [];
    const size = () => { w = cv.width = cv.offsetWidth; h = cv.height = cv.offsetHeight; };
    size();
    addEventListener('resize', size);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(draw); }).observe(cv);
    const spawn = () => ({ x: w * (0.35 + Math.random() * 0.65), y: h + 60, r: 40 + Math.random() * 90, vx: (Math.random() - 0.5) * 0.4, vy: -(0.35 + Math.random() * 0.6), a: 0, life: 0 });
    for (let i = 0; i < 26; i++) { const p = spawn(); p.y = Math.random() * h; p.life = Math.random() * 400; puffs.push(p); }
    function draw() {
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      puffs.forEach((p, i) => {
        p.life++; p.x += p.vx + Math.sin(p.life / 60) * 0.3; p.y += p.vy; p.r += 0.18;
        p.a = Math.min(p.life / 120, 1) * Math.max(0, Math.min(1, p.y / (h * 0.7)));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(233,190,120,${0.07 * p.a})`);
        g.addColorStop(1, 'rgba(233,190,120,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        if (p.y < -p.r) puffs[i] = spawn();
      });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
}
