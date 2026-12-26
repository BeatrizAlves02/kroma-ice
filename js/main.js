/* ===========================================================
   Kroma · Gelo com sabor — interações e animações
   GSAP + ScrollTrigger (cdnjs). Sem GSAP, o site mostra tudo
   no estado final (as animações usam gsap.from).
   =========================================================== */
{
  const IMG = 'assets/img/';

  // Sabores: cor do gelo, cor do cartão e cor do texto por cima
  const SABORES = [
    { id: 'maracuja', nome: 'Maracujá',     gelo: '#F7931E', cor: '#F5841F', ink: '#4A1D4F' },
    { id: 'morango',  nome: 'Morango',      gelo: '#E5262E', cor: '#E4222E', ink: '#FFF4E6' },
    { id: 'limao',    nome: 'Limão',        gelo: '#F9D423', cor: '#F6D20F', ink: '#4A1D4F' },
    { id: 'maca',     nome: 'Maçã',         gelo: '#7DC242', cor: '#7CC242', ink: '#4A1D4F' },
    { id: 'coco',     nome: 'Água de coco', gelo: '#EAF3FA', cor: '#8CCBF0', ink: '#4A1D4F' },
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- cubo de gelo em SVG (cor por sabor) ---------- */
  const mix = (hex, f) => {
    const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255];
    return '#' + ch.map(v => {
      const x = f > 1 ? v + (255 - v) * (f - 1) : v * f;
      return Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0');
    }).join('');
  };
  let cubeN = 0;
  function cube(hex) {
    const i = cubeN++, edge = hex === '#EAF3FA' ? '#9FB4C8' : mix(hex, 0.6);
    return `<svg viewBox="0 0 140 150" aria-hidden="true"><defs>
      <linearGradient id="ct${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="${mix(hex, 1.35)}"/><stop offset="1" stop-color="${mix(hex, 1.2)}"/></linearGradient>
      <linearGradient id="cl${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(hex, .95)}"/><stop offset="1" stop-color="${mix(hex, .8)}"/></linearGradient>
      <linearGradient id="cr${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(hex, .74)}"/><stop offset="1" stop-color="${mix(hex, .6)}"/></linearGradient></defs>
      <path d="M70 8q4-2 8 0l50 26q4 3 0 6L76 66q-6 3-12 0L12 40q-4-3 0-6Z" fill="url(#ct${i})" stroke="${edge}" stroke-opacity=".45"/>
      <path d="M10 42q-2-2 2 0l52 26q4 2 4 7v65q0 5-5 2L13 116q-4-2-4-7Z" fill="url(#cl${i})" stroke="${edge}" stroke-opacity=".45"/>
      <path d="M130 42q2-2-2 0L76 68q-4 2-4 7v65q0 5 5 2l50-26q4-2 4-7Z" fill="url(#cr${i})" stroke="${edge}" stroke-opacity=".45"/>
      <path d="M22 52v46" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
      <path d="M44 30l22-10" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="100" cy="90" rx="5" ry="7" fill="#fff" fill-opacity=".45"/></svg>`;
  }

  /* ---------- conteúdo gerado ---------- */
  $('#famGrid').innerHTML = SABORES.map(s => `
    <a class="fam-card" href="#copo" data-id="${s.id}" style="--c:${s.cor};--ink:${s.ink}">
      <div class="fam-photo"><img src="${IMG}copo-${s.id}.webp" alt="Copo com gelo Kroma de ${s.nome.toLowerCase()}" loading="lazy"></div>
      <div class="txt"><h3>${s.nome.toUpperCase()}</h3><p>Cubos · Gelo grande</p></div>
    </a>`).join('');

  const strip = SABORES.map(s => `<span>${s.nome.toUpperCase()} <i style="--c:${s.cor}"></i></span>`).join('');
  $('#marquee').innerHTML = strip + strip + strip + strip;

  $('#chips').innerHTML = SABORES.map((s, i) =>
    `<button class="chip" type="button" data-id="${s.id}" style="--c:${s.cor}" aria-pressed="${i === 0}">${s.nome}</button>`).join('');

  $('#lineup').innerHTML = SABORES.map(s => `
    <div class="lu" style="--c:${s.cor}"><img src="${IMG}saqueta-${s.id}.webp" alt="Saqueta Kroma de ${s.nome.toLowerCase()}" loading="lazy"><span>${s.nome.toUpperCase()}</span></div>`).join('');

  // cubos do formato 2 (posição em % e rotação)
  const POS = [[16, 44, -10], [38, 50, 6], [60, 42, -4], [27, 16, 12], [50, 12, -14]];
  $('#cubes').innerHTML = SABORES.map((s, i) =>
    `<div class="cube" style="left:${POS[i][0]}%;top:${POS[i][1]}%;rotate:${POS[i][2]}deg">${cube(s.gelo)}</div>`).join('');
  $$('#cubes .cube svg').forEach((el, i) => el.style.animationDelay = `${-i * 0.9}s`);

  // cubos a flutuar nos benefícios
  const FL = [[4, 12, 0], [88, 8, 2], [92, 62, 1], [2, 70, 3], [48, 84, 4]];
  $('#floatCubes').innerHTML = FL.map(([x, y, k]) =>
    `<div class="cube" style="left:${x}%;top:${y}%">${cube(SABORES[k].gelo)}</div>`).join('');

  /* ---------- divisórias derretidas ---------- */
  function rand(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  $$('.drip').forEach(el => {
    const r = rand(+el.dataset.seed * 997 + 1), c = el.dataset.c, W = 1440;
    let x = 0, drops = '';
    let base = `M0 0H${W}V26`;
    const pts = [];
    while (x < W) { pts.push([x, 22 + r() * 14]); x += 60 + r() * 50; }
    pts.reverse().forEach(([px, py]) => base += ` Q${px + 30} ${py + 12} ${px} ${py}`);
    base += 'Z';
    x = 30 + r() * 40;
    while (x < W - 30) {
      const w = 26 + r() * 40, len = 40 + r() * 100;
      drops += `<g class="d" style="transform-origin:${x + w / 2}px 0"><path d="M${x} 20 V${len} a${w / 2} ${w / 2} 0 0 0 ${w} 0 V20 Z" fill="${c}"/>` +
        (r() > .55 ? `<circle class="dd" cx="${x + w / 2}" cy="${len + w / 2 + 16 + r() * 14}" r="${w / 4}" fill="${c}"/>` : '') + '</g>';
      x += w + 40 + r() * 120;
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} 170" preserveAspectRatio="xMidYMin slice"><path d="${base}" fill="${c}"/>${drops}</svg>`;
  });

  /* ---------- navegação ---------- */
  const nav = $('#nav'), burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('hide', y > lastY && y > 300 && !nav.classList.contains('open'));
    lastY = y;
  }, { passive: true });

  /* ---------- troca de sabor (secção do copo) ---------- */
  const pour = $('#copo');
  function setFlavor(id) {
    const s = SABORES.find(f => f.id === id);
    pour.style.setProperty('--ice', s.gelo);
    $$('#sachet img').forEach(img => img.src = `${IMG}saqueta-${s.id}.webp`);
    $$('#chips .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  }
  $('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setFlavor(b.dataset.id); });
  // clicar num cartão da família escolhe esse sabor na animação
  $('#famGrid').addEventListener('click', e => { const a = e.target.closest('.fam-card'); if (a) setFlavor(a.dataset.id); });

  // família: o fundo ganha um toque da cor do sabor
  const fam = $('.familia');
  $$('.fam-card').forEach(card => {
    const s = SABORES.find(f => f.id === card.dataset.id);
    card.addEventListener('mouseenter', () => fam.style.backgroundColor = `color-mix(in srgb, ${s.cor} 30%, #4A1D4F)`);
    card.addEventListener('mouseleave', () => fam.style.backgroundColor = '');
  });

  /* ---------- animações ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);

    // hero: título sobe palavra a palavra, foto aproxima
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero-photo img', { scale: 1.18, duration: 2.2 })
      .from('.hero-title span', { yPercent: 120, rotate: 6, opacity: 0, stagger: .12, duration: 1.2 }, .2)
      .from('.hero-text .script', { y: 20, opacity: 0, duration: 1 }, .5)
      .from('.hero-actions .btn', { y: 30, opacity: 0, stagger: .1, duration: 1 }, .7);
    gsap.to('.hero-photo img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-text', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true } });
    const heroImg = $('.hero-photo');
    $('.hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      gsap.to(heroImg, { x: x * -24, y: y * -16, duration: 1.2, ease: 'power3.out' });
    });

    // títulos das secções
    $$('.head, .sobre-copy, .neg-copy').forEach(h => {
      gsap.from(h.children, { y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 82%' } });
    });

    // gotas a escorrer
    $$('.drip').forEach(d => {
      gsap.from($$('.d', d), { scaleY: .15, ease: 'none', stagger: { each: .02, from: 'random' },
        scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'top 30%', scrub: 1 } });
    });

    // formato 1: a saqueta entra e a barra sai dela
    gsap.timeline({ scrollTrigger: { trigger: '#fmt-grande', start: 'top 75%' } })
      .from('.fmt-sachet', { xPercent: -140, rotate: -30, duration: 1.1, ease: 'back.out(1.4)' })
      .from('.fmt-bar', { left: '28%', top: '20%', rotate: -8, opacity: 0, duration: 1, ease: 'power3.out' }, '-=.3');

    // formato 2: os cubos caem um a um
    gsap.from('#cubes .cube', { y: -420, rotate: () => gsap.utils.random(-90, 90), opacity: 0, duration: 1.1, ease: 'bounce.out',
      stagger: .14, scrollTrigger: { trigger: '#fmt-cubos', start: 'top 75%' } });

    // família: cartões sobem em cascata
    gsap.from('.fam-card', { y: 120, opacity: 0, rotate: 4, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#famGrid', start: 'top 85%' } });

    // faixa: acelera com o scroll
    gsap.to('.marquee', { x: -120, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true } });

    // da embalagem ao copo (fixa no ecrã enquanto se faz scroll)
    const steps = $$('#steps li');
    const showStep = p => {
      const n = p < .3 ? 0 : p < .55 ? 1 : p < .72 ? 2 : 3;
      steps.forEach((li, i) => li.classList.toggle('on', i <= n));
    };
    showStep(0);
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: '#pourPin', start: 'top top', end: '+=260%', scrub: 1, pin: true, anticipatePin: 1,
        onUpdate: st => showStep(st.progress) }
    });
    tl.set('#pourBar', { autoAlpha: 0 })
      .from('#sachet', { left: '-75%', top: '12%', rotate: -30, duration: 2, ease: 'power3.out' })
      .to('.s-top', { yPercent: -14, xPercent: 30, rotate: 38, autoAlpha: 0, duration: 1.2 }, 2)
      .to('#sachet', { rotate: 180, duration: 1.4 }, 3.2)
      .set('#pourBar', { autoAlpha: 1 }, 4.6)
      .to('#pourBar', { top: '46%', duration: 2.4, ease: 'power2.in' }, 4.6)
      .to('#pourBar', { keyframes: [{ top: '43%', rotate: -3, duration: .3 }, { top: '46%', rotate: 0, duration: .4, ease: 'bounce.out' }] }, 7)
      .fromTo('#splash i', { x: 0, y: 0, scale: .4, autoAlpha: 1 },
        { x: i => [-70, -40, -14, 18, 46, 74][i], y: i => [-60, -96, -120, -110, -90, -54][i], scale: 1, autoAlpha: 0, duration: .9, ease: 'power2.out' }, 7)
      .to('#sachet', { top: '-45%', autoAlpha: 0, duration: 1.4 }, 7.2)
      .to('#liquid', { attr: { y: 96 }, duration: 1.6, ease: 'power1.out' }, 7.4)
      .to('.glass-front, .glass-back, #pourBar', { scale: 1.04, duration: .4, yoyo: true, repeat: 1, transformOrigin: '50% 100%' }, 8.6)
      .to({}, { duration: .6 });

    // os 5 sabores sobem em fila
    gsap.from('.lu', { y: 140, opacity: 0, rotate: i => (i - 2) * 6, stagger: .1, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#lineup', start: 'top 85%' } });

    // benefícios: números a contar
    $$('.num[data-to]').forEach(n => {
      const o = { v: 0 };
      gsap.to(o, { v: +n.dataset.to, duration: 1.6, ease: 'power2.out', onUpdate: () => n.textContent = Math.round(o.v),
        scrollTrigger: { trigger: n, start: 'top 85%' } });
    });
    gsap.from('.stat', { y: 80, opacity: 0, scale: .9, stagger: .1, duration: .9, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });
    $$('#floatCubes .cube').forEach((c, i) => {
      gsap.to(c, { y: (i % 2 ? -1 : 1) * 160, rotate: (i % 2 ? 1 : -1) * 70, ease: 'none',
        scrollTrigger: { trigger: '.beneficios', start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // sobre nós: o camaleão "desenha-se" e a fruta salta
    gsap.from('.sobre-art .cham-line', { clipPath: 'inset(0 100% 0 0)', duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.sobre-art', start: 'top 75%' } });
    gsap.from('.sobre-fruit', { y: 120, scale: .6, opacity: 0, rotate: i => i ? 25 : -25, stagger: .2, duration: 1.1, ease: 'back.out(1.8)', delay: .6, scrollTrigger: { trigger: '.sobre-art', start: 'top 75%' } });
    gsap.from('.badge', { scale: .6, rotate: -14, opacity: 0, duration: .9, ease: 'back.out(2)', scrollTrigger: { trigger: '.badge', start: 'top 90%' } });

    // negócio
    gsap.from('.neg-art img', { rotate: 14, y: 100, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.neg-art', start: 'top 80%' } });
    gsap.from('.checks li', { x: -40, opacity: 0, stagger: .12, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.checks', start: 'top 88%' } });

    // FAQ e contactos
    gsap.from('.faq details', { y: 40, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } });
    gsap.from('.ct', { y: 60, opacity: 0, rotate: i => (i % 2 ? 3 : -3), stagger: .1, duration: .8, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.ct-grid', start: 'top 88%' } });
    gsap.from('.foot-top > *', { y: 30, opacity: 0, stagger: .12, duration: .8, scrollTrigger: { trigger: '.footer', start: 'top 80%' } });

    addEventListener('load', () => ScrollTrigger.refresh());
  } else {
    // sem animações: copo já cheio e todos os passos visíveis
    $$('#steps li').forEach(li => li.classList.add('on'));
    const liq = $('#liquid'); if (liq) liq.setAttribute('y', 96);
    const top = $('.s-top'); if (top) top.style.display = 'none';
    const sachet = $('#sachet'); if (sachet) sachet.style.opacity = 0;
    const bar = $('#pourBar'); if (bar) bar.style.top = '46%';
  }
}
