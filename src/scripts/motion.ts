/**
 * Movimento e interação do site.
 * Tudo respeita "reduzir movimento" do sistema: nesse caso o conteúdo aparece direto, sem animação.
 */

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;

/* ---------- velocidade da rolagem, usada pelo hero e pela faixa corrida ---------- */
let lastY = window.scrollY;
let velocity = 0; // px por frame, suavizado
let scrollDir = 1;

/* ---------- 1. Hero: colunas de fotos que nunca param e aceleram com a rolagem ---------- */
type Loop = { el: HTMLElement; axis: 'x' | 'y'; dir: number; base: number; pos: number; react: number };
const loops: Loop[] = [];

function registerReel() {
  const mobile = window.matchMedia('(max-width: 900px)').matches;
  const axis = mobile ? 'x' : 'y';
  // só recomeça do zero se trocar de layout (horizontal no celular, vertical no desktop);
  // assim o carrossel continua de onde estava quando a barra do navegador do celular aparece ou some
  if (loops.length && loops[0].axis === axis) return;
  loops.length = 0;
  document.querySelectorAll<HTMLElement>('.reel-track').forEach((el, i) => {
    el.style.transform = '';
    loops.push({ el, axis, dir: i % 2 ? 1 : -1, base: mobile ? 0.45 : 0.35, pos: 0, react: 0.6 });
  });
}

/* ---------- 2. Barra de progresso e cabeçalho que some ao descer ---------- */
const bar = document.querySelector<HTMLElement>('.progress');
const header = document.querySelector<HTMLElement>('.hd');

/* ---------- 3. Parallax leve em fotos marcadas ---------- */
const parallax = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];

/* ---------- 3b. Fotos que ganham cor uma por uma conforme a rolagem ---------- */
const colorRows = [...document.querySelectorAll<HTMLElement>('[data-colorize]')].map((row) => ({
  row,
  items: [...row.children] as HTMLElement[],
}));
const mobileCols = window.matchMedia('(max-width: 760px)');
function colorize() {
  const vh = window.innerHeight;
  if (mobileCols.matches) {
    // mobile (2 colunas): cada foto da esquerda colore quando aparece inteira na tela;
    // a da direita colore depois de mais um pedaço de scroll (12% da tela)
    for (const { items } of colorRows) {
      items.forEach((el, i) => {
        const b = el.getBoundingClientRect().bottom;
        el.classList.toggle('c', reduce ? true : b <= vh - (i % 2) * vh * 0.12);
      });
    }
    return;
  }
  for (const { row, items } of colorRows) {
    // desktop: nada colore até a fileira estar inteira na tela; a partir daí a 1ª colore
    // e cada pedaço de scroll (10% da altura da tela) colore a próxima, em ordem
    const r = row.getBoundingClientRect();
    const n = r.bottom <= vh ? 1 + Math.floor((vh - r.bottom) / (vh * 0.1)) : 0;
    items.forEach((el, i) => el.classList.toggle('c', reduce ? true : i < n));
  }
}

function frame() {
  const y = window.scrollY;
  const dy = y - lastY;
  lastY = y;
  if (dy !== 0) scrollDir = dy > 0 ? 1 : -1;
  velocity += (dy - velocity) * 0.12;

  if (!reduce) {
    for (const l of loops) {
      const size = l.axis === 'y' ? l.el.scrollHeight / 2 : l.el.scrollWidth / 2;
      if (!size) continue;
      l.pos += l.dir * (l.base + Math.min(Math.abs(velocity) * l.react, 14));
      l.pos = ((l.pos % size) + size) % size;
      l.el.style.transform = l.axis === 'y' ? `translate3d(0,${-l.pos}px,0)` : `translate3d(${-l.pos}px,0,0)`;
    }
    const vh = window.innerHeight;
    for (const el of parallax) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const k = Number(el.dataset.parallax) || 0.08;
      const mid = r.top + r.height / 2 - vh / 2;
      el.style.setProperty('--py', `${(-mid * k).toFixed(1)}px`);
    }
  }

  colorize();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  // o "elástico" do fim da página no celular mostra o fundo do html: escuro perto do rodapé, claro no resto
  root.classList.toggle('at-end', y > max * 0.5);
  if (header && !document.body.classList.contains('menu-open')) {
    // some ao descer, volta só quando a pessoa rola para cima (no topo da página fica sempre visível)
    if (y < 80) header.classList.remove('hd-hidden');
    else if (dy > 2) header.classList.add('hd-hidden');
    else if (dy < -2) header.classList.remove('hd-hidden');
  }
  requestAnimationFrame(frame);
}

/* ---------- 4. Texto em palavras/letras que sobem de dentro de uma máscara ---------- */
function split(el: HTMLElement, by: 'word' | 'char') {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  let i = 0;
  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent ?? '').split(by === 'word' ? /(\s+)/ : /(?=[\s\S])/u);
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(part); continue; }
          const mask = document.createElement('span');
          mask.className = 'sp-m';
          const inner = document.createElement('span');
          inner.className = 'sp-i';
          inner.style.setProperty('--i', String(i++));
          inner.textContent = part;
          mask.append(inner);
          frag.append(mask);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && (child as HTMLElement).tagName !== 'BR') {
        walk(child);
      }
    });
  };
  walk(el);
}
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => split(el, (el.dataset.split as 'word' | 'char') || 'word'));

/* ---------- 5. Revelar ao entrar na tela + números que contam ---------- */
const fmt = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!target || reduce) return;
  const t0 = performance.now();
  const dur = 1400;
  const step = (t: number) => {
    const p = Math.min((t - t0) / dur, 1);
    const e = 1 - Math.pow(1 - p, 4);
    el.textContent = fmt.format(Math.round(target * e));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const io = new IntersectionObserver(
  (entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target as HTMLElement;
      el.classList.add('is-in');
      el.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
      if (el.dataset.count) countUp(el);
      io.unobserve(el);
    }
  },
  { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
);
document.querySelectorAll<HTMLElement>('[data-reveal], [data-split], [data-count]').forEach((el) => io.observe(el));

/* ---------- 6. Cursor próprio com rótulo ("Ver", "Ouvir", "Abrir") ---------- */
function cursor() {
  const c = document.createElement('div');
  c.className = 'cursor';
  c.innerHTML = '<span class="cursor-l"></span>';
  document.body.append(c);
  const label = c.querySelector<HTMLElement>('.cursor-l')!;
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; c.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('on'));
  const loop = () => {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    c.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    requestAnimationFrame(loop);
  };
  loop();
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button');
    if (!t) { c.classList.remove('big', 'link'); return; }
    if (t.dataset.cursor) { label.textContent = t.dataset.cursor; c.classList.add('big'); c.classList.remove('link'); }
    else { c.classList.add('link'); c.classList.remove('big'); }
  });
  root.classList.add('has-cursor');
}

/* ---------- 7. Botões magnéticos ---------- */
function magnetic() {
  document.querySelectorAll<HTMLElement>('.btn:not([aria-disabled="true"])').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      b.style.transform = `translate(${dx * 10}px, ${dy * 8}px)`;
    });
    b.addEventListener('pointerleave', () => (b.style.transform = ''));
  });
}

/* ---------- 8. Vinil que gira e segue o mouse na lista de discos ---------- */
function vinylFollower() {
  const list = document.querySelector<HTMLElement>('.vn-list');
  const disc = document.querySelector<HTMLElement>('.vn-disc');
  const name = disc?.querySelector<HTMLElement>('.vn-disc-t');
  if (!list || !disc || !name) return;
  let x = 0, y = 0, cx = 0, cy = 0, on = false;
  list.addEventListener('pointerenter', () => { on = true; disc.classList.add('on'); });
  list.addEventListener('pointerleave', () => { on = false; disc.classList.remove('on'); });
  list.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  list.querySelectorAll<HTMLElement>('a').forEach((a, i) => {
    a.addEventListener('pointerenter', () => {
      name.textContent = a.dataset.title ?? '';
      disc.style.setProperty('--hue', String((i * 37) % 360));
    });
  });
  const loop = () => {
    if (on) { cx += (x - cx) * 0.14; cy += (y - cy) * 0.14; disc.style.transform = `translate3d(${cx}px,${cy}px,0)`; }
    else { cx = x; cy = y; }
    requestAnimationFrame(loop);
  };
  loop();
}

/* ---------- 9. Inclinação leve nos cards de vídeo ---------- */
function tilt() {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg)`;
    });
    el.addEventListener('pointerleave', () => (el.style.transform = ''));
  });
}

/* ---------- início ---------- */
root.classList.add('motion-ready');
registerReel();
let rT = 0;
let lastW = window.innerWidth;
addEventListener('resize', () => {
  // no celular, rolar faz a barra de endereço aparecer/sumir e dispara resize só na altura: ignora
  if (window.innerWidth === lastW) return;
  lastW = window.innerWidth;
  clearTimeout(rT);
  rT = window.setTimeout(registerReel, 200);
});
requestAnimationFrame(frame);
requestAnimationFrame(() => root.classList.add('loaded'));
if (!reduce && finePointer) { cursor(); magnetic(); vinylFollower(); tilt(); }
