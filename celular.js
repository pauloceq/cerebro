// Segundo cérebro no celular: título na barra ao rolar, textos de ajuda recolhidos,
// arrastar de lado para trocar o dia e puxar para atualizar. No PC nada muda.
(() => {
  'use strict';
  const mq = matchMedia('(max-width:820px)'), cel = () => mq.matches;
  const q = s => document.querySelector(s), qq = s => [...document.querySelectorAll(s)];
  const main = q('#main'), barra = q('#mob b');
  if (!main) return;
  const NOME = barra ? barra.textContent : 'Segundo cérebro';

  // ---------- título da página na barra quando ele sai da tela
  let obs = null;
  function titulo() {
    obs?.disconnect();
    const t = main.querySelector('.tit');
    if (!barra) return;
    barra.textContent = NOME;
    if (!t || !cel()) return;
    const txt = () => (t.value ?? t.textContent ?? '').trim() || NOME;
    obs = new IntersectionObserver(([e]) => { barra.textContent = e.isIntersecting ? NOME : txt(); }, { rootMargin: '-52px 0px 0px 0px' });
    obs.observe(t);
  }

  function ajusta() {
    if (!cel()) return;
    // texto de ajuda logo abaixo do título fica em 2 linhas
    qq('#main .bar + p.soft').forEach(p => {
      if (p.dataset.cel || p.textContent.length < 120) return;
      p.dataset.cel = '1'; p.classList.add('cel-cl'); p.title = 'Toque para ler tudo';
      p.addEventListener('click', e => { if (!e.target.closest('a')) p.classList.toggle('ab'); });
    });
    qq('#main [data-encerra]').forEach(b => {
      if (b.classList.contains('cel-ic')) return;
      b.classList.add('cel-ic'); b.textContent = 'Encerrar'; b.setAttribute('aria-label', 'Encerrar projeto');
    });
  }
  let pend = false;
  new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; ajusta(); titulo(); }); }).observe(main, { childList: true });
  ajusta(); titulo();

  // ---------- arrastar de lado no dia: troca de dia
  let sx = null, sy = 0;
  main.addEventListener('touchstart', e => {
    sx = cel() && main.querySelector('[data-dia]') && !e.target.closest('input,textarea,[contenteditable],#mapa,.recentes,.qd,table') ? e.touches[0].clientX : null;
    sy = e.touches[0].clientY;
  }, { passive: true });
  main.addEventListener('touchend', e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = Math.abs(e.changedTouches[0].clientY - sy); sx = null;
    if (Math.abs(dx) < 80 || dy > 50) return;
    const bs = qq('#main .bar [data-dia]');
    const alvo = dx < 0 ? bs.find(b => b.getAttribute('aria-label') === 'Próximo dia') : bs.find(b => b.getAttribute('aria-label') === 'Dia anterior');
    if (alvo) { try { navigator.vibrate?.(8); } catch (_) {} alvo.click(); }
  }, { passive: true });

  // ---------- puxar para atualizar
  const pl = document.createElement('div');
  pl.id = 'celPull'; pl.textContent = '↻'; pl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(pl);
  let y0 = null, d = 0;
  const noTopo = () => (document.scrollingElement?.scrollTop || 0) <= 0;
  addEventListener('touchstart', e => { y0 = cel() && noTopo() && !e.target.closest('#mapa,#side,dialog,textarea,input') ? e.touches[0].clientY : null; d = 0; }, { passive: true });
  addEventListener('touchmove', e => { if (y0 == null) return; d = Math.max(0, e.touches[0].clientY - y0); pl.style.transform = `translateY(${Math.min(d, 110) - 60}px)`; pl.style.rotate = d * 2 + 'deg'; }, { passive: true });
  addEventListener('touchend', async () => {
    if (y0 == null) return; y0 = null;
    if (d < 80) { pl.style.transform = ''; return; }
    pl.classList.add('gira');
    try { navigator.vibrate?.(10); } catch (_) {}
    try { await window.SC?.atualiza?.(); } catch (_) {}
    pl.classList.remove('gira'); pl.style.transform = ''; pl.style.rotate = '';
  });

  mq.addEventListener?.('change', () => { ajusta(); titulo(); });
})();
