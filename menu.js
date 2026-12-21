// Segundo cérebro: menu "⋯" (como o do Rumo e do TickTick).
(() => {
  'use strict';
  const q = s => document.querySelector(s), qq = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    mais: ic('<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>'),
    vis: ic('<rect x="4" y="4" width="16" height="5" rx="2"/><rect x="4" y="11" width="16" height="4" rx="2"/><rect x="4" y="17" width="16" height="3" rx="1.5"/>'),
    esp: ic('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
    nova: ic('<path d="M12 5v14M5 12h14"/>'),
    cap: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>'),
    busca: ic('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>'),
    atu: ic('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
    comp: ic('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
    copia: ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    rumo: ic('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12 2.5 2.5 5-5"/>'),
    arq: ic('<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/>'),
    cfg: ic('<circle cx="12" cy="12" r="3"/><path d="M12 2.5 20.2 7v10L12 21.5 3.8 17V7z"/>'),
    sai: ic('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>'),
    seta: ic('<path d="m9 6 6 6-6 6"/>'), volta: ic('<path d="m15 6-6 6 6 6"/>'), ok: ic('<path d="m5 12 4.5 4.5L19 7"/>'),
  };
  const VIS = [['mapa', 'Mapa'], ['hoje', 'Hoje'], ['fazer', 'A fazer'], ['projetos', 'Projetos'], ['agenda', 'Agenda'], ['notas', 'Todas as notas'], ['pessoas', 'Pessoas'], ['semana', 'Revisão da semana'], ['insights', 'Insights'], ['habitos', 'Hábitos'], ['financas', 'Finanças'], ['arquivos', 'Explorador de arquivos'], ['bases', 'Bases'], ['canvas', 'Canvas'], ['lixeira', 'Lixeira']];
  const css = document.createElement('style');
  css.textContent = `
  .cm-bt{width:42px;height:42px;border-radius:12px;border:0;background:none;color:var(--ink);display:grid;place-items:center;flex:none;cursor:pointer}
  .cm-bt:hover{background:var(--hov)}
  #cmFix{position:fixed;top:12px;right:16px;z-index:30;background:var(--bg);border:1px solid var(--line)}
  @media (max-width:820px){#cmFix{display:none}}
  #cmV{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.25)}
  #cm{position:fixed;z-index:91;top:calc(58px + env(safe-area-inset-top));right:12px;width:min(330px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.28);padding:8px 0}
  #cm .it{display:flex;align-items:center;gap:16px;width:100%;min-height:50px;padding:8px 20px;border:0;background:none;color:inherit;font:inherit;font-size:16px;text-align:left;cursor:pointer}
  #cm .it:hover{background:var(--hov)}
  #cm .it svg{flex:none;color:var(--soft)}
  #cm .it span{flex:1}
  #cm .it .chk{flex:none;width:22px;height:22px;display:grid;place-items:center}#cm .it .chk svg{color:var(--ink)}
  #cm .it .bol{flex:none;width:12px;height:12px;border-radius:50%}
  #cm hr{border:0;border-top:1px solid var(--line);margin:6px 20px}
  #cm .ti{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;font-weight:650;font-size:15px}
  #cm .ti button{width:40px;height:40px;border:0;background:none;color:inherit;border-radius:10px;display:grid;place-items:center;cursor:pointer}
  #cm .it.r{color:#c0392b}#cm .it.r svg{color:#c0392b}`;
  document.head.appendChild(css);

  const aviso = m => { const t = document.createElement('div'); t.textContent = m; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:95;background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;font-size:14px;max-width:90vw'; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };
  const rotaAtual = () => location.hash.slice(1) || 'mapa';
  const espacos = () => {
    const vistos = new Set();
    return qq('#nav a[href^="#e-"]').map(a => ({ h: a.getAttribute('href').slice(1), n: a.textContent.trim().replace(/\s*\d+$/, ''), c: a.querySelector('i,.bol,[style*="background"]')?.style?.background || '' }))
      .filter(x => !x.h.includes('-s-') && !x.h.includes('-c-') && !vistos.has(x.h) && vistos.add(x.h));
  };
  let painel = 'raiz';
  const fecha = () => { q('#cm')?.remove(); q('#cmV')?.remove(); painel = 'raiz'; };
  const item = (a, icone, nome, extra = '', cls = '') => `<button class="it ${cls}" data-cm="${a}">${icone}<span>${nome}</span>${extra}</button>`;
  const marca = on => `<span class="chk">${on ? IC.ok : ''}</span>`;
  const titulo = t => `<div class="ti"><button data-cm="raiz" aria-label="Voltar">${IC.volta}</button>${t}</div>`;
  function monta() {
    const m = q('#cm'); if (!m) return;
    const r = rotaAtual(), nota = r.startsWith('n-') || r.startsWith('k-');
    if (painel === 'raiz') {
      m.innerHTML = item('p-vis', IC.vis, 'Visualização', IC.seta)
        + item('p-esp', IC.esp, 'Espaços', IC.seta)
        + '<hr>'
        + item('nova', IC.nova, 'Nova nota')
        + item('captura', IC.cap, 'Anotar agora')
        + item('buscar', IC.busca, 'Buscar')
        + '<hr>'
        + item('atualiza', IC.atu, 'Atualizar agora')
        + item('comp', IC.comp, 'Compartilhar esta página')
        + (nota ? item('copia', IC.copia, 'Copiar o texto da nota') : '')
        + item('rumo', IC.rumo, 'Abrir o Rumo (tarefas)')
        + '<hr>'
        + item('arquivo', IC.arq, 'Arquivo')
        + item('ajustes', IC.cfg, 'Ajustes')
        + (window.SC?.sai ? item('sai', IC.sai, 'Sair da conta', '', 'r') : '');
    } else if (painel === 'p-vis') {
      m.innerHTML = titulo('Visualização') + VIS.map(([h, n]) => `<button class="it" data-cm="ir" data-h="${h}">${marca(r === h || (h === 'hoje' && r.startsWith('dia-')))}<span>${n}</span></button>`).join('');
    } else if (painel === 'p-esp') {
      const E = espacos();
      m.innerHTML = titulo('Espaços') + (E.length ? E.map(x => `<button class="it" data-cm="ir" data-h="${esc(x.h)}">${marca(r === x.h)}<span>${esc(x.n)}</span>${x.c ? `<i class="bol" style="background:${esc(x.c)}"></i>` : ''}</button>`).join('') : '<p style="padding:6px 20px;color:var(--soft)">Abra o menu ☰ uma vez para carregar os espaços.</p>');
    }
  }
  function abre() {
    fecha();
    const v = document.createElement('div'); v.id = 'cmV'; v.addEventListener('click', fecha);
    const m = document.createElement('div'); m.id = 'cm'; m.setAttribute('role', 'menu');
    document.body.append(v, m); monta();
    m.addEventListener('click', async e => {
      const b = e.target.closest('[data-cm]'); if (!b) return;
      const a = b.dataset.cm;
      if (a === 'raiz' || a.startsWith('p-')) { painel = a; monta(); return; }
      fecha();
      if (a === 'ir') { location.hash = b.dataset.h; return; }
      if (a === 'nova') { const n = q('[data-go="nova"]'); n ? n.click() : (location.hash = 'captura'); return; }
      if (a === 'captura' || a === 'buscar' || a === 'arquivo' || a === 'ajustes') { const g = a === 'buscar' && q('[data-go="buscar"]'); g ? g.click() : (location.hash = a); return; }
      if (a === 'atualiza') { try { await window.SC?.atualiza?.(); aviso('Atualizado.'); } catch (_) { aviso('Não deu para atualizar agora.'); } return; }
      if (a === 'rumo') { location.href = 'https://pauloceq.github.io/rumo/#hoje'; return; }
      if (a === 'comp') {
        const tit = (q('#main .tit')?.value || q('#main .tit')?.textContent || document.title).trim(), url = location.href;
        try { if (navigator.share) { await navigator.share({ title: tit, url }); return; } } catch (er) { if (er?.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(url); aviso('Link copiado.'); } catch (_) { aviso(url); }
        return;
      }
      if (a === 'copia') {
        const t = [q('#main .tit')?.value || q('#main .tit')?.textContent || '', ...qq('#main textarea:not(.tit)').map(x => x.value)].filter(Boolean).join('\n\n') || q('#main')?.innerText || '';
        try { await navigator.clipboard.writeText(t.trim()); aviso('Texto copiado.'); } catch (_) { aviso('Não deu para copiar.'); }
        return;
      }
      if (a === 'sai') { if (confirm('Sair da conta neste aparelho?')) window.SC.sai(); return; }
    });
  }
  function poe() {
    const mob = q('#mob');
    if (mob && !mob.querySelector('.cm-bt')) mob.insertAdjacentHTML('beforeend', `<button class="cm-bt" data-cmabre aria-label="Mais opções">${IC.mais}</button>`);
    if (!q('#cmFix')) document.body.insertAdjacentHTML('beforeend', `<button class="cm-bt" id="cmFix" data-cmabre aria-label="Mais opções">${IC.mais}</button>`);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-cmabre]')) { e.preventDefault(); e.stopPropagation(); abre(); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  poe();
})();
