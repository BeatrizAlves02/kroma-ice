/* ===========================================================
   Kroma · Gelo com sabor — interações e animações (minimalista)
   GSAP + ScrollTrigger (cdnjs). Sem GSAP, tudo fica visível.
   =========================================================== */
{
  const IMG = 'assets/img/';
  const SABORES = [
    { id: 'maracuja', nome: 'Maracujá' },
    { id: 'morango',  nome: 'Morango' },
    { id: 'limao',    nome: 'Limão' },
    { id: 'maca',     nome: 'Maçã' },
    { id: 'coco',     nome: 'Água de coco' },
  ];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- cartões dos sabores ---------- */
  const track = $('#track');
  track.innerHTML = SABORES.map(s => `
    <a class="card" href="#copo" data-id="${s.id}">
      <div class="card-img">
        <img src="${IMG}copo-${s.id}.webp" alt="Copo com gelo Kroma de ${s.nome.toLowerCase()}" loading="lazy">
        <div class="alt"><img src="${IMG}saqueta-${s.id}.webp" alt="" loading="lazy"></div>
      </div>
      <h3>${s.nome}</h3>
      <p>Gelo grande · Cubos</p>
    </a>`).join('');

  // setas, teclado e barra de progresso
  const step = () => track.querySelector('.card').offsetWidth + 24;
  $('#prev').addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('#next').addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') track.scrollBy({ left: step(), behavior: 'smooth' });
    if (e.key === 'ArrowLeft') track.scrollBy({ left: -step(), behavior: 'smooth' });
  });
  const bar = $('#progress');
  const updateBar = () => {
    const max = track.scrollWidth - track.clientWidth;
    const vis = track.clientWidth / track.scrollWidth;
    bar.style.width = `${Math.max(vis, max ? vis + (1 - vis) * track.scrollLeft / max : 1) * 100}%`;
  };
  track.addEventListener('scroll', updateBar, { passive: true });
  addEventListener('resize', updateBar);
  updateBar();

  // arrastar com o rato
  let down = false, sx = 0, sl = 0, moved = false;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.style.scrollSnapType = 'none'; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; track.style.scrollSnapType = ''; });
  track.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; return; }
    const c = e.target.closest('.card'); if (c) setFlavor(c.dataset.id); });

  /* ---------- navegação ---------- */
  const nav = $('#nav'), burger = $('#burger');
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 20);
    nav.classList.toggle('hide', y > lastY && y > 400 && !nav.classList.contains('open'));
    lastY = y;
  }, { passive: true });

  /* ---------- sabor da secção "da embalagem ao copo" ---------- */
  $('#flavours').innerHTML = SABORES.map((s, i) =>
    `<button type="button" data-id="${s.id}" aria-pressed="${i === 0}">${s.nome}</button>`).join('');
  function setFlavor(id) {
    const s = SABORES.find(f => f.id === id);
    $$('#sachet img').forEach(img => img.src = `${IMG}saqueta-${s.id}.webp`);
    $('#pourImg').src = `${IMG}copo-${s.id}.webp`;
    $('#pourImg').alt = `Copo com gelo Kroma de ${s.nome.toLowerCase()}`;
    $$('#flavours button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  }
  $('#flavours').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setFlavor(b.dataset.id); });

  /* ---------- o tempo no copo (simulador) ----------
     Por agora: tempo-<sabor>-0.webp é a mesma foto com o líquido sem cor;
     o slider faz a transição até à foto original (20 min).
     Quando houver fotos reais aos 0, 10 e 20 min, basta pô-las em
     assets/img/tempo-<sabor>-0.webp / -10 / -20 e mudar FOTOS_REAIS para true. */
  const FOTOS_REAIS = false;
  const FRASES = [
    [0, 'Acabou de entrar no copo: a bebida ainda está quase transparente.'],
    [5, 'O gelo começa a soltar cor. O primeiro gole já sabe a fruta.'],
    [10, 'A meio caminho: mais cor, mais aroma, mais sabor.'],
    [15, 'O sabor está cada vez mais intenso.'],
    [20, 'Quase sem gelo, e no ponto mais intenso de sabor.'],
  ];
  const sim = { id: 'maracuja', t: 0 };
  const range = $('#simRange'), water = $('#simWater'), base = $('#simBase');
  $('#simFlavours').innerHTML = SABORES.map((s, i) =>
    `<button type="button" data-id="${s.id}" aria-pressed="${i === 0}">${s.nome}</button>`).join('');
  function drawSim() {
    const s = SABORES.find(f => f.id === sim.id), t = sim.t;
    if (FOTOS_REAIS) {
      const f = t < 5 ? 0 : t < 15 ? 10 : 20;
      base.src = `${IMG}tempo-${s.id}-${f}.webp`; water.style.opacity = 0;
    } else {
      base.src = `${IMG}copo-${s.id}.webp`;
      water.src = `${IMG}tempo-${s.id}-0.webp`;   // mesma foto, com o líquido ainda sem cor
      water.style.opacity = 1 - t / 20;
    }
    base.alt = `Copo com gelo Kroma de ${s.nome.toLowerCase()}, ${t} minutos depois`;
    $('#simMin').textContent = t;
    $('#simStatus').textContent = [...FRASES].reverse().find(([m]) => t >= m)[1];
    range.setAttribute('aria-valuetext', `${t} minutos`);
    $$('#simFlavours button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === s.id));
  }
  range.addEventListener('input', () => { stopPlay(); sim.t = +range.value; drawSim(); });
  $('#simFlavours').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sim.id = b.dataset.id; drawSim(); } });
  let timer = null;
  function stopPlay() { clearInterval(timer); timer = null; $('#simPlay').textContent = 'Ver derreter'; }
  $('#simPlay').addEventListener('click', () => {
    if (timer) return stopPlay();
    if (sim.t >= 20) sim.t = 0;
    $('#simPlay').textContent = 'Pausar';
    timer = setInterval(() => {
      sim.t = Math.min(20, sim.t + 1); range.value = sim.t; drawSim();
      if (sim.t >= 20) stopPlay();
    }, 220);
  });
  drawSim();

  /* ---------- animações ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    const ease = 'power3.out';

    // início
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero-frame', { clipPath: 'inset(6% 6% 6% 6%)', duration: 1.6 })
      .from('.hero-title .line span', { yPercent: 110, duration: 1.4, stagger: .12 }, .2)
      .from('.hero-copy .reveal, .hero-foot', { y: 20, opacity: 0, duration: 1.2, stagger: .08 }, .6)
      .from('.hero-sachet', { y: 80, rotate: -14, opacity: 0, duration: 1.8 }, .4)
      .from('.hero-shadow', { scale: .4, opacity: 0, duration: 1.8 }, .4);
    gsap.to('.hero-sachet', { y: -14, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });
    gsap.to('.hero-visual', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { yPercent: 18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // textos que aparecem com o scroll
    $$('section:not(.hero) .reveal, section:not(.hero) .eyebrow').forEach(el => {
      gsap.from(el, { y: 30, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    // imagens: abrem de baixo para cima e a foto assenta
    $$('.img-reveal').forEach(fig => {
      const img = fig.querySelector('img, .cham-line');
      gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 80%' } })
        .from(fig, { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut' })
        .from(img, { scale: 1.25, duration: 1.8, ease: 'expo.out' }, .2);
      if (img.tagName === 'IMG') gsap.fromTo(img, { yPercent: -10 }, { yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // sabores: cartões entram em cascata
    gsap.from('.card', { y: 60, opacity: 0, duration: 1.2, stagger: .08, ease, scrollTrigger: { trigger: track, start: 'top 85%' } });

    // da embalagem ao copo (secção fixa enquanto se faz scroll)
    const steps = $$('#steps li');
    const show = p => { const n = p < .25 ? 0 : p < .5 ? 1 : p < .72 ? 2 : 3; steps.forEach((li, i) => li.classList.toggle('on', i <= n)); };
    show(0);
    gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: '#pourPin', start: 'top top', end: '+=220%', scrub: 1, pin: true, anticipatePin: 1, onUpdate: st => show(st.progress) }
    })
      .from('#sachet', { yPercent: 40, opacity: 0, rotate: -8, duration: 1.5, ease: 'power3.out' })
      .to('.s-top', { yPercent: -10, xPercent: 24, rotate: 24, opacity: 0, duration: 1.2 }, 1.6)
      .to('#sachet', { rotate: 150, left: '40%', top: '2%', duration: 1.6 }, 2.8)
      .to('#sachet', { opacity: 0, yPercent: -30, duration: 1.2 }, 4.6)
      .fromTo('#pourPhoto', { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 4.4)
      .to({}, { duration: .8 });

    // composição: números a contar
    $$('.num[data-to]').forEach(n => {
      const o = { v: 0 };
      gsap.to(o, { v: +n.dataset.to, duration: 1.8, ease: 'power2.out', onUpdate: () => n.textContent = Math.round(o.v),
        scrollTrigger: { trigger: n, start: 'top 88%' } });
    });
    gsap.from('.c', { opacity: 0, y: 30, duration: 1, stagger: .1, ease, scrollTrigger: { trigger: '.comp-grid', start: 'top 85%' } });
    gsap.from('.faq details', { opacity: 0, y: 20, duration: .9, stagger: .07, ease, scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } });
    gsap.from('.ct', { opacity: 0, y: 30, duration: 1, stagger: .08, ease, scrollTrigger: { trigger: '.ct-grid', start: 'top 88%' } });
    gsap.from('.footer .wordmark', { yPercent: 40, opacity: 0, duration: 1.4, ease, scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

    addEventListener('load', () => ScrollTrigger.refresh());
  } else {
    $$('#steps li').forEach(li => li.classList.add('on'));
    $('#pourPhoto').style.opacity = 1;
    $('#sachet').style.display = 'none';
  }
}
