/* ===========================================================
   Kroma · Gelo com sabor — o site é um camaleão
   Escolher um sabor (em qualquer secção) muda a cor do site todo.
   GSAP + ScrollTrigger (cdnjs). Sem GSAP, tudo continua a funcionar.
   =========================================================== */
{
  const IMG = 'assets/img/';
  // c = cor principal · deep = tom escuro · soft = fundo claro · on = texto por cima de c
  const SABORES = [
    { id: 'maracuja', nome: 'Maracujá',     c: '#F2892B', deep: '#8E1B5A', soft: '#FCE8D4', on: '#2A0F24', desc: 'Tropical e intenso, entre o doce e o ácido.' },
    { id: 'morango',  nome: 'Morango',      c: '#E0262F', deep: '#8C0F17', soft: '#FADEDF', on: '#FFF6F0', desc: 'Doce e fresco, com a cor mais viva da família.' },
    { id: 'limao',    nome: 'Limão',        c: '#EFD21F', deep: '#6F7E0E', soft: '#FBF5CF', on: '#2A2608', desc: 'Cítrico e refrescante, para qualquer hora do dia.' },
    { id: 'maca',     nome: 'Maçã',         c: '#74B83F', deep: '#2F6B1E', soft: '#E5F1D9', on: '#10240A', desc: 'Verde, fresca e leve.' },
    { id: 'coco',     nome: 'Água de coco', c: '#4FA6E3', deep: '#0F4C8A', soft: '#DFEFFA', on: '#071B30', desc: 'Suave e natural, para quem gosta de leveza.' },
  ];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const byId = id => SABORES.find(s => s.id === id);
  let current = 'maracuja';

  /* ---------- conteúdo gerado ---------- */
  const chip = (s, i) => `<button type="button" data-id="${s.id}" style="--sw:${s.c}" aria-pressed="${i === 0}"><i></i>${s.nome}<span class="t"></span></button>`;
  $('#heroPicker').innerHTML = SABORES.map(chip).join('');
  $$('[data-picker]').forEach(el => el.innerHTML = SABORES.map(chip).join(''));
  $('#famCham').innerHTML = SABORES.map((s, i) => `<img src="${IMG}camaleao-${s.id}.webp" alt="Camaleão Kroma com ${s.nome.toLowerCase()}" class="${i ? '' : 'on'}" data-id="${s.id}" loading="lazy">`).join('');

  /* ---------- fotos que acompanham o sabor ----------
     Cada <img data-src="tipo"> mostra assets/img/<tipo>-<sabor>.webp.
     Se a foto ainda não existir: barra e cubo ficam escondidos,
     cubos usa a imagem da fruta com o cubo. */
  const FALLBACK = { cubos: 'fruta' };
  function bindImg(img) {
    img.addEventListener('error', () => {
      const k = img.dataset.src, alt = FALLBACK[k];
      if (alt && !img.dataset.fb) { img.dataset.fb = 1; img.src = `${IMG}${alt}-${current}.webp`; return; }
      img.style.visibility = 'hidden';
      img.closest('.tile')?.classList.remove('has-hov');
    });
    img.addEventListener('load', () => {
      img.style.visibility = '';
      if (img.classList.contains('hov')) img.closest('.tile')?.classList.add('has-hov');
    });
  }
  $$('img[data-src]').forEach(bindImg);
  const swapImgs = id => $$('img[data-src]').forEach(img => { delete img.dataset.fb; img.src = `${IMG}${img.dataset.src}-${id}.webp`; });
  $('#famNames').innerHTML = SABORES.map((s, i) => `<button type="button" data-id="${s.id}" class="${i ? '' : 'on'}">${s.nome}</button>`).join('') +
    `<p class="fam-desc" id="famDesc">${SABORES[0].desc}</p>`;

  /* ---------- o camaleão: trocar o sabor muda o site inteiro ---------- */
  function setTheme(id) {
    if (!byId(id)) return;
    current = id;
    const s = byId(id);
    root.style.setProperty('--c', s.c);
    root.style.setProperty('--deep', s.deep);
    root.style.setProperty('--soft', s.soft);
    root.style.setProperty('--on', s.on);
    $('meta[name=theme-color]').setAttribute('content', s.c);
    $('#heroName').textContent = s.nome;
    $$('#famCham img').forEach(img => img.classList.toggle('on', img.dataset.id === id));
    $$('#famNames button').forEach(b => b.classList.toggle('on', b.dataset.id === id));
    $('#famDesc').textContent = s.desc;
    $('#famIdx').textContent = String(SABORES.indexOf(s) + 1).padStart(2, '0');
    $('#famBar').style.width = `${(SABORES.indexOf(s) + 1) * 20}%`;
    $$('#heroPicker button, [data-picker] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    swapImgs(id);
    $('#pourImg').alt = `Copo com gelo Kroma de ${s.nome.toLowerCase()}`;
    drawSim();
  }

  /* ---------- início: o camaleão vai mudando sozinho ---------- */
  const AUTO = 3800;
  let auto = null, userPicked = false;
  function startAuto() {
    if (auto || userPicked || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tick = () => {
      const i = (SABORES.findIndex(s => s.id === current) + 1) % SABORES.length;
      setTheme(SABORES[i].id); progress();
    };
    progress();
    auto = setInterval(tick, AUTO);
  }
  function stopAuto() { clearInterval(auto); auto = null; $$('#heroPicker .t').forEach(t => { t.style.transition = 'none'; t.style.width = 0; }); }
  function progress() {
    $$('#heroPicker .t').forEach(t => { t.style.transition = 'none'; t.style.width = 0; });
    const t = $(`#heroPicker button[data-id="${current}"] .t`);
    if (!t) return;
    t.offsetWidth; // reinicia a transição
    t.style.transition = `width ${AUTO}ms linear`; t.style.width = '100%';
  }
  new IntersectionObserver(([e]) => e.isIntersecting ? startAuto() : stopAuto(), { threshold: .4 }).observe($('#hero'));

  // qualquer botão de sabor (início, copo, simulador) muda o tema
  document.addEventListener('click', e => {
    const b = e.target.closest('#heroPicker button, [data-picker] button');
    if (!b) return;
    if (b.closest('#heroPicker')) { userPicked = true; stopAuto(); }
    setTheme(b.dataset.id);
  });

  /* ---------- navegação ---------- */
  const nav = $('#nav'), burger = $('#burger');
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  const colored = [$('#hero'), $('#sabores')];
  const under = el => { const r = el.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; };
  let lastY = 0;
  function onScroll() {
    const y = scrollY;
    const over = colored.some(under);
    nav.classList.toggle('solid', !over || nav.classList.contains('open'));
    nav.classList.toggle('dark', under($('#hero')) && !nav.classList.contains('open'));
    nav.classList.toggle('hide', y > lastY && y > 500 && !nav.classList.contains('open'));
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- o tempo no copo (simulador) ----------
     tempo-<sabor>-0.webp = mesma foto com o líquido ainda sem cor.
     Com fotos reais aos 0, 10 e 20 min (tempo-<sabor>-0/-10/-20.webp),
     muda FOTOS_REAIS para true. */
  const FOTOS_REAIS = false;
  const FRASES = [
    [0, 'Acabou de entrar no copo: a bebida ainda está quase transparente.'],
    [5, 'O gelo começa a soltar cor. O primeiro gole já sabe a fruta.'],
    [10, 'A meio caminho: mais cor, mais aroma, mais sabor.'],
    [15, 'O sabor está cada vez mais intenso.'],
    [20, 'Quase sem gelo, e no ponto mais intenso de sabor.'],
  ];
  const range = $('#simRange'), water = $('#simWater'), base = $('#simBase');
  let simT = 0;
  function drawSim() {
    const s = byId(current), t = simT;
    if (FOTOS_REAIS) {
      base.src = `${IMG}tempo-${s.id}-${t < 5 ? 0 : t < 15 ? 10 : 20}.webp`; water.style.opacity = 0;
    } else {
      base.src = `${IMG}copo-${s.id}.webp`;
      water.src = `${IMG}tempo-${s.id}-0.webp`;
      water.style.opacity = 1 - t / 20;
    }
    base.alt = `Copo com gelo Kroma de ${s.nome.toLowerCase()}, ${t} minutos depois`;
    $('#simMin').textContent = t;
    $('#simStatus').textContent = [...FRASES].reverse().find(([m]) => t >= m)[1];
    range.style.setProperty('--p', `${t / 20 * 100}%`);
    range.setAttribute('aria-valuetext', `${t} minutos`);
  }
  let timer = null;
  const stopPlay = () => { clearInterval(timer); timer = null; $('#simPlay').textContent = 'Ver derreter'; };
  range.addEventListener('input', () => { stopPlay(); simT = +range.value; drawSim(); });
  $('#simPlay').addEventListener('click', () => {
    if (timer) return stopPlay();
    if (simT >= 20) simT = 0;
    $('#simPlay').textContent = 'Pausar';
    timer = setInterval(() => { simT = Math.min(20, simT + 1); range.value = simT; drawSim(); if (simT >= 20) stopPlay(); }, 220);
  });
  drawSim();

  /* ---------- animações ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    const ease = 'power3.out';

    // início
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero-title .l>span', { yPercent: 110, duration: 1.4, stagger: .14 }, .1)
      .from('.hero-copy .eyebrow, .hero-sub, .hero-actions', { y: 24, opacity: 0, duration: 1.2, stagger: .08 }, .4)
      .from('.hero-mark', { clipPath: 'inset(0 100% 0 0)', duration: 2.2, ease: 'power2.inOut' }, .2)
      .from('.hero-name', { opacity: 0, scale: 1.2, duration: 2 }, .3)
      .from('#heroPicker button', { y: 20, opacity: 0, stagger: .06, duration: .8 }, .8);
    gsap.to('.hero-mark', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-name', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    // o camaleão segue o rato
    const cham = $('#heroMark');
    $('#hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      gsap.to(cham, { x: x * 30, y: y * 20, rotate: x * 4, duration: 1.2, ease: 'power3.out' });
    });

    // família: fixa no ecrã, cada parte do scroll é um sabor
    const famST = ScrollTrigger.create({
      trigger: '#famPin', start: 'top top', end: '+=400%', pin: true, anticipatePin: 1,
      onUpdate: st => {
        const i = Math.min(SABORES.length - 1, Math.floor(st.progress * SABORES.length));
        if (SABORES[i].id !== current) setTheme(SABORES[i].id);
      }
    });
    $('#famNames').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const i = SABORES.findIndex(s => s.id === b.dataset.id);
      scrollTo({ top: famST.start + (famST.end - famST.start) * (i + .5) / SABORES.length, behavior: 'smooth' });
    });

    // textos e imagens
    $$('section:not(.hero):not(.familia) .reveal, section:not(.hero):not(.familia) .eyebrow').forEach(el =>
      gsap.from(el, { y: 30, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: el, start: 'top 88%' } }));
    $$('.img-reveal').forEach(fig => {
      const img = fig.querySelector('img');
      gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 82%' } })
        .from(fig, { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.3, ease: 'expo.inOut' })
        .from(img, { scale: 1.25, duration: 1.8, ease: 'expo.out' }, .2);
      gsap.fromTo(img, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.sobre-mark .cham-line', { clipPath: 'inset(0 100% 0 0)', duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: '.sobre-mark', start: 'top 75%' } });

    // da embalagem ao copo
    const steps = $$('#steps li');
    const show = p => { const n = p < .25 ? 0 : p < .5 ? 1 : p < .72 ? 2 : 3; steps.forEach((li, i) => li.classList.toggle('on', i <= n)); };
    show(0);
    // a saqueta é apertada de cima para baixo, a abertura fácil de baixo abre e o gelo desce
    const squeeze = (y, d) => [
      { scaleX: .9, scaleY: 1.015, duration: d * .45, ease: 'power2.out' },
      { scaleX: 1, scaleY: 1, duration: d * .55, ease: 'power2.inOut' }];
    gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: '#pourPin', start: 'top top', end: '+=240%', scrub: 1, pin: true, anticipatePin: 1, onUpdate: st => show(st.progress) }
    })
      .from('#sachet', { yPercent: -40, opacity: 0, duration: 1.2, ease: 'power3.out' })
      // 1 · apertar: a pressão desce ao longo da saqueta
      .fromTo('#press', { top: '0%', opacity: 0 }, { top: '70%', opacity: 1, duration: 2.2, ease: 'none' }, 1.2)
      .to('#sachet', { keyframes: [...squeeze(0, .7), ...squeeze(0, .7), ...squeeze(0, .8)] }, 1.2)
      .to('#press', { opacity: 0, duration: .4 }, 3.2)
      // 2 · a abertura de baixo abre-se sozinha
      .to('.s-bot', { rotate: 28, yPercent: 2, xPercent: -6, duration: .8, ease: 'back.out(2)' }, 3.3)
      .to('.s-bot', { opacity: 0, yPercent: 14, duration: .8 }, 4.2)
      // 3 · o gelo desliza para fora, por baixo
      .to('#pourBar', { top: '62%', duration: 2, ease: 'power2.in' }, 3.6)
      .to('#sachet', { yPercent: -60, opacity: 0, duration: 1.4 }, 5)
      .to('#pourBar', { opacity: 0, duration: .6 }, 5.4)
      // 4 · pronto a servir
      .fromTo('#pourPhoto', { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 5.1)
      .to({}, { duration: .8 });

    // composição
    $$('.num[data-to]').forEach(n => {
      const o = { v: 0 };
      gsap.to(o, { v: +n.dataset.to, duration: 1.8, ease: 'power2.out', onUpdate: () => n.textContent = Math.round(o.v), scrollTrigger: { trigger: n, start: 'top 88%' } });
    });
    gsap.from('.c', { y: 60, opacity: 0, duration: 1, stagger: .1, ease, scrollTrigger: { trigger: '.comp-grid', start: 'top 85%' } });
    gsap.from('.faq details', { y: 20, opacity: 0, duration: .9, stagger: .07, ease, scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } });
    gsap.from('.ct', { y: 30, opacity: 0, duration: 1, stagger: .08, ease, scrollTrigger: { trigger: '.ct-grid', start: 'top 88%' } });
    gsap.from('.footer > *', { y: 30, opacity: 0, duration: 1.1, stagger: .1, ease, scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

    addEventListener('load', () => ScrollTrigger.refresh());
  } else {
    $$('#steps li').forEach(li => li.classList.add('on'));
    $('#pourPhoto').style.opacity = 1;
    $('#sachet').style.display = 'none';
    $('#pourBar').style.display = 'none';
    // sem animações, a família é escolhida pelos nomes
    $('#famNames').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTheme(b.dataset.id); });
  }
}
