// Segundo cérebro: o que veio do Notion e do Obsidian.
// Subpáginas, menu da página, ícone/capa/fonte, lixeira, explorador de arquivos, bases e canvas.
(() => {
  'use strict';
  const X = window.SCX; if (!X) return;
  const E = X.E, q = s => document.querySelector(s), qq = s => [...document.querySelectorAll(s)];
  const agoraISO = () => new Date().toISOString();
  const nota = () => X.acha(X.rota()[1]);
  const vivas = () => X.R.filter(r => !r.lixeira);

  // ---------- capas ----------
  const CAPAS = {
    azul: 'linear-gradient(135deg,#3b6fd8,#7fb2ff)', roxo: 'linear-gradient(135deg,#6d4bd1,#c08cff)', verde: 'linear-gradient(135deg,#2f8f6a,#9be0b0)',
    laranja: 'linear-gradient(135deg,#e2662c,#ffc069)', rosa: 'linear-gradient(135deg,#c2457a,#ffa3c4)', cinza: 'linear-gradient(135deg,#4a5160,#9aa3b2)',
    noite: 'linear-gradient(160deg,#0f1630,#3a2d6e 60%,#8a4fbf)', areia: 'linear-gradient(135deg,#b88a4e,#efd9a8)', mar: 'linear-gradient(135deg,#126b8a,#5fd0d8)',
  };
  const fundo = r => r.capa && CAPAS[r.capa] ? CAPAS[r.capa] : /^https:\/\//.test(r.capa || '') ? `center/cover url("${encodeURI(r.capa)}")` : '';
  X.capa = r => {
    const f = fundo(r);
    return f ? `<div class="capa sx-capa" style="background:${E(f)};height:150px"><button class="sx-capa-bt" data-go="visual">Trocar capa</button></div>`
      : `<div class="capa" style="--c:${X.CORES[r.area] || '#7b88a8'};height:56px"></div>`;
  };
  X.fundoCapa = r => { const f = fundo(r); return 'background:' + E(f || (X.CORES[r.area] || '#7b88a8')); };

  // ---------- trilha e subpáginas ----------
  const maes = r => { const L = [], vis = new Set([r.id]); let p = r.pai && X.acha(r.pai); while (p && !vis.has(p.id) && L.length < 8) { L.unshift(p); vis.add(p.id); p = p.pai && X.acha(p.pai); } return L; };
  X.trilha = r => maes(r).map(p => ` / <a href="#n-${E(p.id)}">${p.icone ? E(p.icone) + ' ' : ''}${E(p.titulo || 'Sem título')}</a>`).join('');
  X.subs = r => {
    const f = X.filhas(r.id);
    return `<div class="sx-subs">${f.length ? `<h2 class="sec">Subpáginas (${f.length})</h2>${f.map(x => `<a class="sx-sub" href="#n-${E(x.id)}"><span>${x.icone ? E(x.icone) : '📄'}</span><span>${E(x.titulo || 'Sem título')}</span>${X.filhas(x.id).length ? `<small>${X.filhas(x.id).length}</small>` : ''}</a>`).join('')}` : ''}<button class="bt sm sx-nsub" data-go="subpagina">＋ Nova subpágina</button></div>`;
  };
  const descende = (id, alvo) => { let p = X.acha(alvo), n = 0; while (p && n++ < 20) { if (p.id === id) return true; p = p.pai && X.acha(p.pai); } return false; };

  // ---------- folha de opções (como a do Notion no celular) ----------
  const folha = (titulo, corpo) => {
    fecha();
    folha.volta = document.activeElement;
    document.body.insertAdjacentHTML('beforeend', `<div id="sxV"></div><div id="sxF" role="dialog" aria-modal="true" tabindex="-1" aria-label="${E(titulo.replace(/<[^>]+>/g, ''))}"><div class="sx-alca"></div><div class="sx-ft">${titulo}</div><div class="sx-fc">${corpo}</div></div>`);
    q('#sxV').onclick = fecha;
    setTimeout(() => { const f = q('#sxF'); if (f && !f.contains(document.activeElement)) (f.querySelector('input,button') || f).focus(); }, 30);
    return q('#sxF');
  };
  const fecha = () => { const tinha = !!q('#sxF'); q('#sxV')?.remove(); q('#sxF')?.remove(); if (tinha && folha.volta?.isConnected) try { folha.volta.focus(); } catch (_) {} };
  // Tab fica dentro da folha aberta
  addEventListener('keydown', e => { const f = q('#sxF'); if (!f || e.key !== 'Tab') return; const L = [...f.querySelectorAll('button,input,select,textarea,a[href]')].filter(x => !x.disabled && x.offsetParent); if (!L.length) return; const a = L[0], z = L[L.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && q('#sxF')) fecha(); });
  const it = (go, ic, t, cls = '') => `<button class="sx-it ${cls}" data-sx="${go}"><span>${ic}</span><span>${t}</span></button>`;

  // ---------- ações de página ----------
  const A = {
    subpagina(id) {
      const p = X.acha(id); if (!p) return;
      const r = X.cria({ titulo: '', tipo: 'Nota', area: p.area || '', servico: p.servico || '', empresa: p.empresa || '', pai: p.id }, false);
      X.aberto[p.id] = true; X.pref('aberto', X.aberto);
      fecha(); X.vai('n-' + r.id);
    },
    duplicar(id) {
      const p = X.acha(id); if (!p) return;
      const { id: _, fav, versoes, outlook, ...resto } = p;
      const r = X.cria({ ...JSON.parse(JSON.stringify(resto)), titulo: (p.titulo || 'Sem título') + ' (cópia)', criadoEm: agoraISO() });
      fecha(); X.vai('n-' + r.id); X.aviso('Página duplicada.');
    },
    async copiaLink(id) {
      const u = location.origin + location.pathname + '#n-' + id;
      try { await navigator.clipboard.writeText(u); X.aviso('Link copiado.'); } catch { X.aviso(u); }
      fecha();
    },
    async copiaTexto(id) {
      const p = X.acha(id); if (!p) return;
      const t = (p.titulo ? '# ' + p.titulo + '\n\n' : '') + (p.texto || '');
      try { await navigator.clipboard.writeText(t); X.aviso('Conteúdo copiado.'); } catch { X.aviso('Não foi possível copiar.'); }
      fecha();
    },
    fav(id) { const p = X.acha(id); if (!p) return; X.grava(p.id, { fav: !p.fav }); fecha(); X.desenha(); X.aviso(p.fav ? 'Nos favoritos.' : 'Fora dos favoritos.'); },
    lixeira(id) {
      const p = X.acha(id); if (!p) return;
      const quando = agoraISO(), junto = [];
      const desce = x => { for (const f of X.R.filter(y => y.pai === x.id && !y.lixeira)) { junto.push(f); desce(f); } };
      desce(p);
      X.grava(p.id, { lixeira: quando });
      for (const f of junto) X.grava(f.id, { lixeira: quando, lixJunto: p.id });
      fecha();
      const volta = p.pai && X.acha(p.pai) && !X.acha(p.pai).lixeira ? 'n-' + p.pai : 'hoje';
      if (X.rota()[1] === p.id || junto.some(f => f.id === X.rota()[1])) location.hash = volta; else X.desenha();
      X.aviso(`“${p.titulo || 'Sem título'}” foi para a lixeira${junto.length ? ` com ${junto.length} ${junto.length === 1 ? 'subpágina' : 'subpáginas'}` : ''}.`, () => restaura(p.id));
    },
    mover(id) {
      const p = X.acha(id); if (!p) return;
      const F = folha('Mover “' + E(p.titulo || 'Sem título') + '” para', `<input class="sx-busca" placeholder="Buscar página ou espaço" aria-label="Buscar destino"><div class="sx-lista"></div>`);
      const pinta = () => {
        const k = X.norm(F.querySelector('.sx-busca').value);
        const esp = X.plana().filter(n => !k || X.norm(n.n).includes(k)).slice(0, 40).map(n => ({ t: (n.s || n.e ? '📁 ' : '🗂️ ') + n.n, d: [n.a, n.s].filter(x => x && x !== n.n).join(' / ') || 'Espaço', v: 'e|' + n.a + '|' + (n.s || '') + '|' + (n.e || '') }));
        const pg = X.notas().filter(r => r.id !== p.id && !descende(p.id, r.id) && (!k || X.norm(r.titulo).includes(k))).sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '')).slice(0, k ? 40 : 12)
          .map(r => ({ t: (r.icone || '📄') + ' ' + (r.titulo || 'Sem título'), d: 'Página' + (r.area ? ' em ' + r.area : ''), v: 'p|' + r.id }));
        F.querySelector('.sx-lista').innerHTML = `${p.pai ? `<button class="sx-it" data-dest="solta"><span>⬆️</span><span>Tirar de dentro de “${E(X.acha(p.pai)?.titulo || 'página')}”<small>Fica direto no espaço</small></span></button>` : ''}<div class="sx-gr">Páginas</div>${pg.map(o => `<button class="sx-it" data-dest="${E(o.v)}"><span></span><span>${E(o.t)}<small>${E(o.d)}</small></span></button>`).join('') || '<p class="soft sm">Nenhuma página.</p>'}<div class="sx-gr">Espaços</div>${esp.map(o => `<button class="sx-it" data-dest="${E(o.v)}"><span></span><span>${E(o.t)}<small>${E(o.d)}</small></span></button>`).join('')}`;
      };
      F.querySelector('.sx-busca').oninput = pinta; pinta();
      F.onclick = e => {
        const b = e.target.closest('[data-dest]'); if (!b) return;
        const v = b.dataset.dest;
        let mud;
        if (v === 'solta') mud = { pai: '' };
        else if (v.startsWith('p|')) { const m = X.acha(v.slice(2)); mud = { pai: m.id, area: m.area || '', servico: m.servico || '', empresa: m.empresa || '' }; X.aberto[m.id] = true; X.pref('aberto', X.aberto); }
        else { const [, a, s, e2] = v.split('|'); mud = { pai: '', area: a, servico: s, empresa: e2 }; }
        const antes = { pai: p.pai || '', area: p.area || '', servico: p.servico || '', empresa: p.empresa || '' };
        X.grava(p.id, mud);
        // as subpáginas vão junto para o mesmo espaço
        const desce = x => { for (const f of X.R.filter(y => y.pai === x.id && !y.lixeira)) { X.grava(f.id, { area: mud.area ?? f.area, servico: mud.servico ?? f.servico, empresa: mud.empresa ?? f.empresa }); desce(f); } };
        if ('area' in mud) desce(p);
        fecha(); X.desenha(); X.aviso('Página movida.', () => { X.grava(p.id, antes); X.desenha(); });
      };
      setTimeout(() => F.querySelector('.sx-busca').focus(), 50);
    },
    visual(id) {
      const p = X.acha(id); if (!p) return;
      const EMO = ['📄', '📝', '💡', '📌', '📚', '🎯', '🏗️', '📐', '🧱', '🏫', '☕', '🧀', '🎸', '💰', '🏠', '🌱', '✈️', '❤️', '⭐', '🔥', '✅', '📊', '🗓️', '🧠'];
      const F = folha('Ícone, capa e fonte', `
        <div class="sx-gr">Ícone</div><div class="sx-emo">${EMO.map(e => `<button data-emo="${e}" class="${p.icone === e ? 'on' : ''}">${e}</button>`).join('')}<input maxlength="8" placeholder="Outro" value="${E(EMO.includes(p.icone) ? '' : p.icone || '')}" aria-label="Outro ícone"><button data-emo="" title="Sem ícone">✕</button></div>
        <div class="sx-gr">Capa</div><div class="sx-capas">${Object.entries(CAPAS).map(([k, g]) => `<button data-capa="${k}" class="${p.capa === k ? 'on' : ''}" style="background:${g}" aria-label="Capa ${k}"></button>`).join('')}<button data-capa="" class="sx-semcapa ${!p.capa ? 'on' : ''}">Sem capa</button></div>
        <input class="sx-capaurl" placeholder="Ou cole o link de uma imagem (https://…)" value="${E(/^https:/.test(p.capa || '') ? p.capa : '')}" aria-label="Link da imagem de capa">
        <div class="sx-gr">Fonte</div><div class="sx-fontes">${[['', 'Padrão', 'inherit'], ['serif', 'Serifada', 'Georgia,serif'], ['mono', 'Mono', 'ui-monospace,monospace']].map(([k, n, f]) => `<button data-fonte="${k}" class="${(p.fonte || '') === k ? 'on' : ''}"><b style="font-family:${f}">Ag</b><span>${n}</span></button>`).join('')}</div>`);
      const salva = mud => { X.grava(p.id, mud); X.desenha(); A.visual(p.id); };
      F.onclick = e => {
        const b = e.target.closest('[data-emo],[data-capa],[data-fonte]'); if (!b) return;
        if ('emo' in b.dataset) salva({ icone: b.dataset.emo });
        else if ('capa' in b.dataset) salva({ capa: b.dataset.capa });
        else salva({ fonte: b.dataset.fonte });
      };
      F.querySelector('.sx-emo input').onchange = e => salva({ icone: e.target.value.trim() });
      F.querySelector('.sx-capaurl').onchange = e => { const v = e.target.value.trim(); if (!v || /^https:\/\//.test(v)) salva({ capa: v }); else X.aviso('O link precisa começar com https://'); };
    },
    async paraRumo(id) {
      const p = X.acha(id); if (!p) return;
      if (p.rumo) { window.open('https://pauloceq.github.io/rumo/#hoje', '_blank', 'noopener'); return; }
      if (!window.SC?.paraRumo) return X.aviso('O Rumo não está disponível aqui.');
      try {
        const link = location.origin + location.pathname + '#n-' + p.id;
        const tid = await SC.paraRumo({ titulo: (p.icone ? p.icone + ' ' : '') + (p.titulo || 'Sem título'), d: p.prazo || '', link, pri: +p.pri || 0 });
        X.grava(p.id, { rumo: tid, status: p.status || 'aberta' }); fecha(); X.desenha();
        X.aviso('Tarefa criada no Rumo, com link para esta nota.');
      } catch (er) { console.warn(er); X.aviso('Não deu para criar no Rumo agora. Tente de novo.'); }
    },
    menu(id) {
      const p = X.acha(id); if (!p) return;
      const F = folha(`${p.icone ? E(p.icone) + ' ' : ''}${E(p.titulo || 'Sem título')}<small>${E([p.area, p.servico, p.empresa].filter(Boolean).join(' / ') || 'Caixa de entrada')}</small>`,
        `<div class="sx-bloco">${it('copiaLink', '🔗', 'Copiar link')}${it('paraRumo', '✅', p.rumo ? 'Já está no Rumo' : 'Criar tarefa no Rumo')}</div><div class="sx-bloco">${it('subpagina', '＋', 'Nova subpágina')}${it('fav', p.fav ? '★' : '☆', p.fav ? 'Tirar dos favoritos' : 'Adicionar aos favoritos')}${it('duplicar', '⧉', 'Duplicar')}${it('mover', '↪', 'Mover para')}${it('visual', '🎨', 'Ícone, capa e fonte')}${it('copiaTexto', '📋', 'Copiar conteúdo')}${it('lixeira', '🗑', 'Mover para a lixeira', 'sx-perigo')}</div>`);
      F.onclick = e => { const b = e.target.closest('[data-sx]'); if (b) A[b.dataset.sx](p.id); };
    },
  };
  const restaura = id => {
    const p = X.acha(id); if (!p) return;
    X.grava(p.id, { lixeira: '' });
    for (const f of X.R.filter(y => y.lixJunto === p.id)) X.grava(f.id, { lixeira: '', lixJunto: '' });
    X.desenha(); X.aviso('Página restaurada.');
  };
  // botões do menu "Mais" da nota
  X.ACT.mapaCheio = () => { document.body.classList.toggle('mapa-cheio'); if (document.body.classList.contains('mapa-cheio') && !q('#mapaSai')) document.body.insertAdjacentHTML('beforeend', '<button id="mapaSai" data-go="mapaCheio" aria-label="Sair da tela cheia">✕ Fechar mapa</button>'); else q('#mapaSai')?.remove(); X.desenha(); };
  addEventListener('hashchange', () => { if (document.body.classList.contains('mapa-cheio') && X.rota()[0] !== 'mapa') { document.body.classList.remove('mapa-cheio'); q('#mapaSai')?.remove(); } });
  for (const k of ['subpagina', 'duplicar', 'mover', 'copiaLink', 'copiaTexto', 'visual', 'lixeira', 'paraRumo']) X.ACT[k] = () => { const r = nota(); if (r) { const m = q('#men'); if (m) m.open = false; A[k](r.id); } };
  // ⋯ e + na lateral
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-sxm]'), p = e.target.closest('[data-sxp]');
    if (!m && !p) return;
    e.preventDefault(); e.stopPropagation();
    if (m) A.menu(m.dataset.sxm); else A.subpagina(p.dataset.sxp);
  }, true);

  // lembra as notas abertas para a troca rápida
  const vNota = X.V.nota;
  X.V.nota = id => { try { const r = X.acha(id); if (r && r.area) { const ab = X.aberto; ab[X.esp(r.area).slice(2)] = true; if (r.servico) ab[X.esp(r.area, r.servico).slice(2)] = true; if (r.empresa) ab[X.esp(r.area, r.servico, r.empresa).slice(2)] = true; for (const m of maes(r)) ab[m.id] = true; setTimeout(() => { try { X.lado(); q(`nav a[href="#n-${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest' }); } catch (_) {} }, 0); } } catch (_) {} try { const v = (X.pref('vistas') || []).filter(x => x !== id); v.unshift(id); X.pref('vistas', v.slice(0, 40)); } catch (_) {} return vNota(id); };

  // ---------- Lixeira ----------
  X.V.lixeira = () => {
    const L = X.R.filter(r => r.lixeira && !r.lixJunto).sort((a, b) => b.lixeira.localeCompare(a.lixeira));
    return `<div class="bar"><h1 class="tit">Lixeira</h1>${L.length ? '<button class="bt" data-sxl="tudo">Esvaziar lixeira</button>' : ''}</div><p class="soft sm">O que vai para a lixeira some das listas, mas pode voltar. Apagar daqui é para sempre.</p>
      ${L.map(r => { const n = X.R.filter(y => y.lixJunto === r.id).length; return `<div class="li sx-lx"><span>${r.icone ? E(r.icone) : '📄'}</span><div><b>${E(r.titulo || 'Sem título')}</b><small>${E([r.area, r.servico].filter(Boolean).join(' / ') || 'Caixa de entrada')} · ${E(new Date(r.lixeira).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))}${n ? ` · com ${n} ${n === 1 ? 'subpágina' : 'subpáginas'}` : ''}</small></div><span class="sx-lxb"><button class="bt sm" data-sxl="volta" data-id="${E(r.id)}">Restaurar</button><button class="bt sm sx-perigo" data-sxl="apaga" data-id="${E(r.id)}">Apagar de vez</button></span></div>`; }).join('') || '<p class="vz">A lixeira está vazia.</p>'}`;
  };
  let confirma = '';
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-sxl]'); if (!b) return;
    const a = b.dataset.sxl, id = b.dataset.id;
    if (a === 'volta') return restaura(id);
    if (confirma !== a + id) { confirma = a + id; b.textContent = a === 'tudo' ? 'Toque de novo para esvaziar' : 'Toque de novo para apagar'; setTimeout(() => { if (confirma === a + id) { confirma = ''; X.desenha(); } }, 4000); return; }
    confirma = '';
    const alvo = a === 'tudo' ? X.R.filter(r => r.lixeira) : X.R.filter(r => r.id === id || r.lixJunto === id);
    for (const r of alvo) { try { await X.apaga(r); } catch (_) {} }
    X.desenha();
  });

  // ---------- Explorador de arquivos ----------
  const ex = { ab: X.pref('expl') || {}, sel: X.pref('explSel') || '', ord: X.pref('explOrd') || 'nome', nova: false };
  const salvaEx = () => { X.pref('expl', ex.ab); X.pref('explSel', ex.sel); X.pref('explOrd', ex.ord); };
  const ordena = L => [...L].sort(ex.ord === 'mod' ? (a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '') : ex.ord === 'cri' ? (a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || '') : (a, b) => (a.titulo || '').localeCompare(b.titulo || '', 'pt'));
  const notasDe = n => X.notas().filter(r => r.area === n.a && (r.servico || '') === (n.s || '') && (r.empresa || '') === (n.e || '') && !(r.pai && X.acha(r.pai) && !X.acha(r.pai).lixeira));
  const conta = n => X.notas().filter(r => r.area === n.a && (!n.s || r.servico === n.s) && (!n.e || r.empresa === n.e)).length;
  const linhaNota = (r, d) => {
    const f = X.filhas(r.id), k = 'n' + r.id;
    return `<div class="ex-l" style="--d:${d}">${f.length ? `<button class="ex-s" data-exab="${E(k)}" aria-expanded="${!!ex.ab[k]}" aria-label="Abrir ${E(r.titulo || '')}">›</button>` : '<span class="ex-s"></span>'}<a href="#n-${E(r.id)}" class="ex-n"><span>${r.icone ? E(r.icone) : '📄'}</span><span>${E(r.titulo || 'Sem título')}</span></a><button class="ex-m" data-sxm="${E(r.id)}" aria-label="Opções">⋯</button></div>${f.length && ex.ab[k] ? ordena(f).map(x => linhaNota(x, d + 1)).join('') : ''}`;
  };
  const linhaPasta = (n, d) => {
    const k = n.h, ab = !!ex.ab[k], sel = ex.sel === k;
    return `<div class="ex-l ex-p ${sel ? 'on' : ''}" style="--d:${d}"><button class="ex-s" data-exab="${E(k)}" aria-expanded="${ab}" aria-label="Abrir ${E(n.n)}">›</button><button class="ex-n" data-exsel="${E(k)}"><span>${ab ? '📂' : '📁'}</span><span>${E(n.n)}</span><small>${conta(n)}</small></button></div>${ab ? n.f.map(x => linhaPasta(x, d + 1)).join('') + ordena(notasDe(n)).map(r => linhaNota(r, d + 1)).join('') : ''}`;
  };
  const selN = () => X.plana().find(n => n.h === ex.sel);
  X.V.arquivos = () => {
    const s = selN();
    return `<div class="bar"><h1 class="tit">Explorador de arquivos</h1></div>
    <div class="ex-bar"><button class="bt" data-exa="nota" title="Nova nota">✎ Nova nota</button><button class="bt" data-exa="pasta" title="Nova pasta">＋📁 Nova pasta</button>
    <label class="bt ex-ord">⇅ <select data-exa="ord" aria-label="Ordenar">${[['nome', 'Nome (A–Z)'], ['mod', 'Modificadas'], ['cri', 'Criadas']].map(([k, n]) => `<option value="${k}" ${ex.ord === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <button class="bt" data-exa="recolhe" title="Recolher tudo">⇕ Recolher tudo</button></div>
    <p class="soft sm">${s ? `Pasta selecionada: <b>${E([s.a, s.s, s.e].filter(Boolean).join(' / '))}</b>. Nova nota e nova pasta entram aqui.` : 'Escolha uma pasta: a nova nota ou pasta entra nela.'}</p>
    ${ex.nova ? `<form class="ex-form" data-exf="1"><input name="n" placeholder="Nome da pasta" required aria-label="Nome da pasta"><button class="go">Criar</button><button type="button" class="bt" data-exa="cancela">Cancelar</button></form>` : ''}
    <div class="ex-arv">${X.arvore().map(n => linhaPasta(n, 0)).join('')}</div>`;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-exab],[data-exsel],[data-exa]'); if (!b || b.tagName === 'SELECT') return;
    const d = b.dataset;
    if (d.exab) { ex.ab[d.exab] = !ex.ab[d.exab]; salvaEx(); X.desenha(); return; }
    if (d.exsel) { ex.sel = ex.sel === d.exsel ? '' : d.exsel; ex.ab[d.exsel] = true; salvaEx(); X.desenha(); return; }
    const s = selN();
    if (d.exa === 'recolhe') { ex.ab = {}; salvaEx(); X.desenha(); }
    else if (d.exa === 'cancela') { ex.nova = false; X.desenha(); }
    else if (d.exa === 'nota') { const r = X.cria({ titulo: '', tipo: 'Nota', area: s?.a || '', servico: s?.s || '', empresa: s?.e || '' }, false); X.vai('n-' + r.id); }
    else if (d.exa === 'pasta') {
      if (!s) return X.aviso('Escolha antes uma pasta (um espaço como SENAI ou Pessoal).');
      if (s.e) return X.aviso('Aqui já é o 3º nível. Escolha um espaço ou serviço para criar a pasta dentro.');
      ex.nova = true; X.desenha(); setTimeout(() => q('.ex-form input')?.focus(), 30);
    }
  });
  document.addEventListener('change', e => { if (e.target.matches('select[data-exa="ord"]')) { ex.ord = e.target.value; salvaEx(); X.desenha(); } });
  document.addEventListener('submit', e => {
    if (!e.target.matches('[data-exf]')) return; e.preventDefault();
    const nome = e.target.n.value.trim(), s = selN(); if (!nome || !s) return;
    const r = s.s ? { area: s.a, servico: s.s, empresa: nome } : { area: s.a, servico: nome, empresa: '' };
    X.cria({ tipo: 'Pasta', titulo: nome, ...r });
    ex.nova = false; const nova = X.esp(r.area, r.servico, r.empresa); ex.ab[s.h] = true; ex.sel = nova; salvaEx(); X.desenha(); X.aviso('Pasta criada.');
  });

  // ---------- Bases ----------
  const COLS = [['tipo', 'Tipo'], ['espaco', 'Espaço'], ['data', 'Data'], ['status', 'Situação'], ['prazo', 'Prazo'], ['tags', 'Etiquetas'], ['pessoas', 'Pessoas'], ['atual', 'Atualizada']];
  const SITN = { aberta: 'Aberta', andamento: 'Em andamento', feita: 'Feita', esperando: 'Esperando' };
  const valor = (r, c) => c === 'tipo' ? r.tipo || '' : c === 'espaco' ? [r.area, r.servico, r.empresa].filter(Boolean).join(' / ') : c === 'data' ? r.data || '' : c === 'status' ? r.status || '' : c === 'prazo' ? r.prazo || '' : c === 'tags' ? X.tagsDe(r).map(t => '#' + t).join(' ') : c === 'pessoas' ? (r.pessoas || []).join(', ') : c === 'atual' ? (r.atualizadoEm || '').slice(0, 10) : '';
  const mostra = (r, c) => { const v = valor(r, c); return (c === 'data' || c === 'prazo' || c === 'atual') && v ? X.curta(v) : c === 'status' ? SITN[v] || v : v; };
  const filtra = b => { const f = b.filtro || {}; return X.notas().filter(r => (!f.area || r.area === f.area) && (!f.servico || X.norm(r.servico) === X.norm(f.servico)) && (!f.tipo || r.tipo === f.tipo) && (!f.tag || X.tagsDe(r).includes(f.tag.replace(/^#/, '').toLowerCase()))); };
  X.V.bases = () => {
    const L = X.R.filter(r => r.tipo === 'Base' && !r.lixeira).sort((a, b) => (a.titulo || '').localeCompare(b.titulo || '', 'pt'));
    return `<div class="bar"><h1 class="tit">Bases</h1><button class="go" data-bs="nova">＋ Nova base</button></div><p class="soft sm">Uma base junta notas por espaço, serviço, tipo ou etiqueta numa tabela, com as colunas que você escolher.</p>
      ${L.map(b => `<a class="sx-sub" href="#b-${E(b.id)}"><span>${b.icone ? E(b.icone) : '🗃️'}</span><span>${E(b.titulo || 'Sem título')}</span><small>${filtra(b).length}</small></a>`).join('') || '<p class="vz">Nenhuma base ainda.</p>'}`;
  };
  X.V.base = id => {
    const b = X.acha(id); if (!b || b.tipo !== 'Base') return '<p class="vz">Base não encontrada.</p>';
    document.body.classList.add('larga');
    const f = b.filtro || {}, cols = b.cols || ['tipo', 'espaco', 'atual'], o = b.ord || { c: 'titulo', d: 1 };
    const tags = [...new Set(X.notas().flatMap(X.tagsDe))].sort();
    let L = filtra(b);
    L.sort((x, y) => { const a = o.c === 'titulo' ? (x.titulo || '') : valor(x, o.c), c = o.c === 'titulo' ? (y.titulo || '') : valor(y, o.c); return String(a).localeCompare(String(c), 'pt') * o.d; });
    const th = (c, n) => `<th><button data-bs="ord" data-c="${c}">${n}${o.c === c ? (o.d > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
    return `<p class="cam"><a href="#bases">Bases</a></p><div class="bar"><input class="tit bs-tit" data-bs="titulo" value="${E(b.titulo || '')}" placeholder="Sem título" aria-label="Nome da base"></div>
    <div class="bs-fil"><label>Espaço<select data-bf="area"><option value="">Todos</option>${X.AR.map(a => `<option ${f.area === a ? 'selected' : ''}>${E(a)}</option>`).join('')}</select></label>
    <label>Serviço<input data-bf="servico" value="${E(f.servico || '')}" placeholder="Todos"></label>
    <label>Tipo<select data-bf="tipo"><option value="">Todos</option>${X.TIPOS.map(t => `<option ${f.tipo === t ? 'selected' : ''}>${E(t)}</option>`).join('')}</select></label>
    <label>Etiqueta<select data-bf="tag"><option value="">Todas</option>${tags.map(t => `<option value="${E(t)}" ${f.tag === t ? 'selected' : ''}>#${E(t)}</option>`).join('')}</select></label></div>
    <details class="bs-cols"><summary>Colunas (${cols.length})</summary>${COLS.map(([k, n]) => `<label><input type="checkbox" data-bc="${k}" ${cols.includes(k) ? 'checked' : ''}> ${n}</label>`).join('')}</details>
    <p class="soft sm">${L.length} ${L.length === 1 ? 'nota' : 'notas'}</p>
    <div class="bs-tab"><table><thead><tr>${th('titulo', 'Nome')}${cols.map(c => th(c, COLS.find(x => x[0] === c)[1])).join('')}</tr></thead><tbody>${L.slice(0, 500).map(r => `<tr><td><a href="#n-${E(r.id)}">${r.icone ? E(r.icone) + ' ' : ''}${E(r.titulo || 'Sem título')}</a></td>${cols.map(c => `<td data-l="${E(COLS.find(x => x[0] === c)[1])}">${E(mostra(r, c)) || '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p style="margin-top:18px"><button class="bt sm sx-perigo" data-bs="apaga">Mover base para a lixeira</button></p>`;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-bs]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.bs, id = X.rota()[1];
    if (a === 'nova') { const r = X.cria({ tipo: 'Base', titulo: 'Nova base', cols: ['tipo', 'espaco', 'atual'], filtro: {} }); X.vai('b-' + r.id); }
    else if (a === 'ord') { const r = X.acha(id), o = r.ord || { c: 'titulo', d: 1 }; X.grava(id, { ord: { c: b.dataset.c, d: o.c === b.dataset.c ? -o.d : 1 } }); X.desenha(); }
    else if (a === 'apaga') { X.grava(id, { lixeira: agoraISO() }); location.hash = 'bases'; X.aviso('Base na lixeira.', () => restaura(id)); }
  });
  document.addEventListener('change', e => {
    const t = e.target, id = X.rota()[1], r = X.acha(id); if (!r || r.tipo !== 'Base') return;
    if (t.dataset.bf) { X.grava(id, { filtro: { ...(r.filtro || {}), [t.dataset.bf]: t.value.trim() } }); X.desenha(); }
    else if (t.dataset.bc) { const c = new Set(r.cols || []); t.checked ? c.add(t.dataset.bc) : c.delete(t.dataset.bc); X.grava(id, { cols: COLS.map(x => x[0]).filter(k => c.has(k)) }); X.desenha(); setTimeout(() => { const d = q('.bs-cols'); if (d) d.open = true; }); }
    else if (t.dataset.bs === 'titulo') X.grava(id, { titulo: t.value.trim() || 'Sem título' });
  });

  // ---------- Canvas ----------
  const CV = { modo: '', de: '', sel: '', zoom: 1, t: 0 };
  X.V.canvas = id => {
    if (!id) {
      const L = X.R.filter(r => r.tipo === 'Canvas' && !r.lixeira).sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
      return `<div class="bar"><h1 class="tit">Canvas</h1><button class="go" data-cva="novo">＋ Novo canvas</button></div><p class="soft sm">Um quadro livre para arrastar notas e cartões de texto e ligar uns aos outros com setas.</p>
        ${L.map(c => `<a class="sx-sub" href="#cv-${E(c.id)}"><span>🧩</span><span>${E(c.titulo || 'Sem título')}</span><small>${(c.cartoes || []).length}</small></a>`).join('') || '<p class="vz">Nenhum canvas ainda.</p>'}`;
    }
    const c = X.acha(id); if (!c || c.tipo !== 'Canvas') return '<p class="vz">Canvas não encontrado.</p>';
    document.body.classList.add('larga');
    setTimeout(pintaSetas, 0);
    return `<p class="cam"><a href="#canvas">Canvas</a></p><div class="bar"><input class="tit bs-tit" data-cvt="1" value="${E(c.titulo || '')}" placeholder="Sem título" aria-label="Nome do canvas"></div>
    <div class="cv-bar"><button class="bt" data-cva="texto">＋ Cartão</button><button class="bt" data-cva="nota">＋ Nota</button><button class="bt ${CV.modo === 'liga' ? 'on' : ''}" data-cva="liga">↗ ${CV.modo === 'liga' ? (CV.de ? 'Toque no destino' : 'Toque na origem') : 'Ligar'}</button><button class="bt" data-cva="apaga" ${CV.sel ? '' : 'disabled'}>🗑 Apagar</button><span class="cv-z"><button class="bt" data-cva="caber" aria-label="Mostrar tudo" title="Mostrar tudo">⤢</button><button class="bt" data-cva="menos" aria-label="Diminuir">−</button><button class="bt" data-cva="mais" aria-label="Aumentar">＋</button></span></div>
    <div class="cv-area" id="cvA"><div class="cv-palco" id="cvP" style="transform:scale(${CV.zoom})"><svg class="cv-svg" id="cvS" width="4000" height="3000"></svg>${(c.cartoes || []).map(k => cartao(k)).join('')}</div></div>
    <p class="soft sm">Arraste pela barra de cima de cada cartão. Em “Ligar”, toque num cartão e depois em outro. Toque numa seta para apagá-la.</p>`;
  };
  const cartao = k => {
    const n = k.nota && X.acha(k.nota);
    const corpo = k.nota ? (n ? `<a href="#n-${E(n.id)}" class="cv-nt">${n.icone ? E(n.icone) + ' ' : '📄 '}${E(n.titulo || 'Sem título')}</a><div class="cv-tx">${E((n.texto || '').replace(/\[\[(.+?)\]\]/g, '$1').replace(/^#{1,6}\s+/gm, '').replace(/^\s*[-*]\s+\[( |x)\]\s*/gim, (m, x) => x.trim() ? '☑ ' : '☐ ').replace(/^\s*[-*]\s+/gm, '• ').replace(/[*_`>]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 160))}</div>` : '<div class="cv-tx soft">Nota apagada</div>') : `<textarea data-cvk="${E(k.id)}" placeholder="Escreva aqui">${E(k.texto || '')}</textarea>`;
    return `<div class="cv-card ${CV.sel === k.id ? 'on' : ''} ${CV.de === k.id ? 'de' : ''}" data-cv="${E(k.id)}" style="left:${k.x}px;top:${k.y}px;width:${k.w || 220}px;${k.cor ? '--cc:' + E(k.cor) : ''}"><div class="cv-pega" data-pega="${E(k.id)}"></div>${corpo}</div>`;
  };
  const cvAtual = () => { const r = X.acha(X.rota()[1]); return r && r.tipo === 'Canvas' ? r : null; };
  const guarda = (c, mud) => { clearTimeout(CV.t); Object.assign(c, mud); CV.t = setTimeout(() => X.grava(c.id, { cartoes: c.cartoes, setas: c.setas || [] }), 400); };
  function pintaSetas() {
    const c = cvAtual(), s = q('#cvS'); if (!c || !s) return;
    const m = id => { const el = q(`.cv-card[data-cv="${CSS.escape(id)}"]`); return el ? { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth / 2, h: el.offsetHeight / 2 } : null; };
    const borda = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.min(Math.abs(a.w / (dx || 1e-6)), Math.abs(a.h / (dy || 1e-6)), 1); return { x: a.x + dx * t, y: a.y + dy * t }; };
    s.innerHTML = `<defs><marker id="cvM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>` + (c.setas || []).map((l, i) => {
      const a = m(l.de), b = m(l.para); if (!a || !b) return '';
      const p = borda(a, b), r = borda(b, a);
      return `<line x1="${p.x}" y1="${p.y}" x2="${r.x}" y2="${r.y}" class="cv-l" data-cvl="${i}" marker-end="url(#cvM)"/><line x1="${p.x}" y1="${p.y}" x2="${r.x}" y2="${r.y}" class="cv-lt" data-cvl="${i}"/>`;
    }).join('');
  }
  const livre = c => { const n = (c.cartoes || []).length, a = q('#cvA'); const x = ((a?.scrollLeft || 0) + 40) / CV.zoom + (n % 4) * 30, y = ((a?.scrollTop || 0) + 40) / CV.zoom + (n % 4) * 30; return { x: Math.round(x), y: Math.round(y) }; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cva]'); const c = cvAtual();
    if (b) {
      const a = b.dataset.cva;
      if (a === 'novo') { const r = X.cria({ tipo: 'Canvas', titulo: 'Novo canvas', cartoes: [], setas: [] }); X.vai('cv-' + r.id); return; }
      if (!c) return;
      if (a === 'texto') { c.cartoes = [...(c.cartoes || []), { id: X.nid('k'), ...livre(c), w: 220, texto: '' }]; X.grava(c.id, { cartoes: c.cartoes }); X.desenha(); setTimeout(() => qq('.cv-card textarea').pop()?.focus(), 30); }
      else if (a === 'nota') escolheNota(c);
      else if (a === 'liga') { CV.modo = CV.modo === 'liga' ? '' : 'liga'; CV.de = ''; X.desenha(); }
      else if (a === 'apaga' && CV.sel) { const id = CV.sel, antes = { cartoes: c.cartoes, setas: c.setas || [] }; c.cartoes = c.cartoes.filter(k => k.id !== id); c.setas = (c.setas || []).filter(l => l.de !== id && l.para !== id); CV.sel = ''; X.grava(c.id, { cartoes: c.cartoes, setas: c.setas }); X.desenha(); X.aviso('Cartão apagado.', () => { Object.assign(c, antes); X.grava(c.id, antes); X.desenha(); }); }
      else if (a === 'caber') { const K = c.cartoes || [], ar = q('#cvA'); if (!K.length || !ar) return; const x0 = Math.min(...K.map(k => k.x)), y0 = Math.min(...K.map(k => k.y)), x1 = Math.max(...K.map(k => k.x + (k.w || 220))), y1 = Math.max(...K.map(k => k.y + 160)); CV.zoom = Math.max(.3, Math.min(1.5, +Math.min((ar.clientWidth - 30) / (x1 - x0), (ar.clientHeight - 30) / (y1 - y0)).toFixed(2))); q('#cvP').style.transform = `scale(${CV.zoom})`; ar.scrollTo(x0 * CV.zoom - 15, y0 * CV.zoom - 15); }
      else if (a === 'mais' || a === 'menos') { CV.zoom = Math.min(2, Math.max(.4, +(CV.zoom + (a === 'mais' ? .2 : -.2)).toFixed(1))); q('#cvP').style.transform = `scale(${CV.zoom})`; }
      return;
    }
    if (!c) return;
    const l = e.target.closest('[data-cvl]');
    if (l) { const i = +l.dataset.cvl, s = c.setas[i]; c.setas = c.setas.filter((_, j) => j !== i); X.grava(c.id, { setas: c.setas }); pintaSetas(); X.aviso('Seta apagada.', () => { c.setas.push(s); X.grava(c.id, { setas: c.setas }); pintaSetas(); }); return; }
    const k = e.target.closest('.cv-card');
    if (k && CV.modo === 'liga') {
      e.preventDefault();
      if (!CV.de) { CV.de = k.dataset.cv; X.desenha(); }
      else if (CV.de !== k.dataset.cv) { c.setas = [...(c.setas || []), { de: CV.de, para: k.dataset.cv }]; CV.de = ''; X.grava(c.id, { setas: c.setas }); X.desenha(); }
      return;
    }
    if (k && !e.target.closest('a')) { if (CV.sel !== k.dataset.cv) { CV.sel = k.dataset.cv; qq('.cv-card.on').forEach(x => x.classList.remove('on')); k.classList.add('on'); const ap = q('[data-cva="apaga"]'); if (ap) ap.disabled = false; } }
    else if (e.target.closest('#cvA') && !k) { CV.sel = ''; qq('.cv-card.on').forEach(x => x.classList.remove('on')); const ap = q('[data-cva="apaga"]'); if (ap) ap.disabled = true; }
  });
  const escolheNota = c => {
    const F = folha('Pôr uma nota no canvas', `<input class="sx-busca" placeholder="Buscar nota" aria-label="Buscar nota"><div class="sx-lista"></div>`);
    const pinta = () => { const k = X.norm(F.querySelector('.sx-busca').value); F.querySelector('.sx-lista').innerHTML = X.notas().filter(r => !k || X.norm(r.titulo).includes(k)).sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '')).slice(0, 30).map(r => `<button class="sx-it" data-cvn="${E(r.id)}"><span>${r.icone ? E(r.icone) : '📄'}</span><span>${E(r.titulo || 'Sem título')}<small>${E(r.area || 'Caixa de entrada')}</small></span></button>`).join('') || '<p class="soft sm">Nenhuma nota.</p>'; };
    F.querySelector('.sx-busca').oninput = pinta; pinta();
    F.onclick = e => { const b = e.target.closest('[data-cvn]'); if (!b) return; c.cartoes = [...(c.cartoes || []), { id: X.nid('k'), ...livre(c), w: 240, nota: b.dataset.cvn }]; X.grava(c.id, { cartoes: c.cartoes }); fecha(); X.desenha(); };
    setTimeout(() => F.querySelector('.sx-busca').focus(), 50);
  };
  // arrastar cartões (dedo ou mouse)
  let arr = null;
  document.addEventListener('pointerdown', e => {
    const p = e.target.closest('[data-pega]'); if (!p || CV.modo === 'liga') return;
    const c = cvAtual(), k = c?.cartoes.find(x => x.id === p.dataset.pega), el = p.parentNode; if (!k) return;
    e.preventDefault(); p.setPointerCapture(e.pointerId);
    arr = { c, k, el, x0: e.clientX, y0: e.clientY, kx: k.x, ky: k.y };
    CV.sel = k.id; qq('.cv-card.on').forEach(x => x.classList.remove('on')); el.classList.add('on'); const ap = q('[data-cva="apaga"]'); if (ap) ap.disabled = false;
  });
  document.addEventListener('pointermove', e => {
    if (!arr) return;
    arr.k.x = Math.max(0, Math.round(arr.kx + (e.clientX - arr.x0) / CV.zoom)); arr.k.y = Math.max(0, Math.round(arr.ky + (e.clientY - arr.y0) / CV.zoom));
    arr.el.style.left = arr.k.x + 'px'; arr.el.style.top = arr.k.y + 'px'; pintaSetas();
  });
  const solta = () => { if (!arr) return; guarda(arr.c, {}); arr = null; };
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
  document.addEventListener('input', e => {
    const t = e.target, c = cvAtual();
    if (t.dataset.cvk && c) { const k = c.cartoes.find(x => x.id === t.dataset.cvk); if (k) { k.texto = t.value; guarda(c, {}); } }
    else if (t.dataset.cvt && c) { clearTimeout(CV.tt); CV.tt = setTimeout(() => X.grava(c.id, { titulo: t.value.trim() || 'Sem título' }), 500); }
  });

  // ---------- visual ----------
  const css = document.createElement('style');
  css.textContent = `
  .sx-ac{display:none;gap:2px;margin-left:auto}.no.folha{grid-template-columns:24px minmax(0,1fr) auto}.no.folha:hover .sx-ac,.no.folha:focus-within .sx-ac{display:flex}
  .sx-ac button{border:0;background:none;color:var(--soft);width:24px;height:24px;border-radius:6px;cursor:pointer;font-size:15px;line-height:1}.sx-ac button:hover{background:var(--hov);color:var(--ink)}
  @media (hover:none){.sx-ac{display:flex}}
  #sxV{position:fixed;inset:0;background:#0006;z-index:95}
  #sxF{position:fixed;z-index:96;left:50%;bottom:0;transform:translateX(-50%);width:min(560px,100vw);max-height:86vh;overflow:auto;background:var(--side,var(--bg));color:var(--ink);border-radius:22px 22px 0 0;padding:8px 14px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -18px 50px #0005}
  @media (min-width:821px){#sxF{bottom:auto;top:12vh;border-radius:18px}}
  .sx-alca{width:44px;height:5px;border-radius:3px;background:var(--line);margin:4px auto 10px}
  .sx-ft{font-weight:650;font-size:17px;padding:2px 6px 12px;display:flex;flex-direction:column}.sx-ft small{font-weight:400;font-size:13px;color:var(--soft)}
  .sx-bloco{background:var(--bg);border:1px solid var(--line);border-radius:16px;overflow:hidden;margin-bottom:12px}
  .sx-it{display:flex;align-items:center;gap:14px;width:100%;min-height:52px;padding:8px 16px;border:0;border-bottom:1px solid var(--line);background:none;color:inherit;font:inherit;font-size:16px;text-align:left;cursor:pointer}
  .sx-it:last-child{border-bottom:0}.sx-it:hover{background:var(--hov)}.sx-it>span:first-child{width:24px;text-align:center;flex:none}.sx-it small{display:block;font-size:12.5px;color:var(--soft)}
  .sx-perigo,.sx-it.sx-perigo{color:#e5484d !important}
  .sx-busca{width:100%;min-height:44px;margin-bottom:8px}.sx-gr{font-size:12.5px;color:var(--soft);text-transform:uppercase;letter-spacing:.04em;margin:12px 4px 6px}
  .sx-emo{display:flex;flex-wrap:wrap;gap:4px}.sx-emo button{width:42px;height:42px;border-radius:10px;border:1px solid transparent;background:var(--bg);font-size:22px;cursor:pointer}.sx-emo button.on{border-color:var(--ink)}.sx-emo input{width:90px;min-height:42px}
  .sx-capas{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.sx-capas button{height:46px;border-radius:10px;border:2px solid transparent;cursor:pointer}.sx-capas button.on{border-color:var(--ink)}.sx-semcapa{background:var(--bg)!important;color:var(--soft);font-size:12px}
  .sx-capaurl{width:100%;margin-top:8px;min-height:42px}
  .sx-fontes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sx-fontes button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}.sx-fontes button.on{border-color:var(--ink)}.sx-fontes b{font-size:26px;font-weight:500}.sx-fontes span{font-size:13px;color:var(--soft)}
  html body .capa.capa.sx-capa{display:block!important}html:not([data-estilo=blocos]) .capa.sx-capa{border-radius:16px;margin:0 0 16px;height:150px}@media (max-width:760px){html:not([data-estilo=blocos]) .capa.sx-capa{margin:-8px -16px 14px;border-radius:0;height:130px}}
  .sx-capa{position:relative;background-size:cover}.sx-capa-bt{position:absolute;right:14px;bottom:10px;border:0;border-radius:8px;background:#0008;color:#fff;font-size:12.5px;padding:5px 10px;cursor:pointer;opacity:0;transition:.15s}.sx-capa:hover .sx-capa-bt{opacity:1}@media (hover:none){.sx-capa-bt{opacity:.85}}
  #main:has(.fonte-serif) :is(.tit,.ed,.md){font-family:Georgia,'Iowan Old Style','Times New Roman',serif}
  #main:has(.fonte-mono) :is(.tit,.ed,.md){font-family:ui-monospace,'Cascadia Mono',Menlo,Consolas,monospace}
  .sx-subs{margin-top:14px}.sx-sub{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;color:inherit;text-decoration:none}.sx-sub:hover{background:var(--hov)}.sx-sub span:nth-child(2){flex:1;font-weight:500}.sx-sub small{color:var(--soft)}.sx-nsub{margin-top:4px}
  .sx-lx{grid-template-columns:auto minmax(0,1fr) auto !important;align-items:center}.sx-lx small{display:block;color:var(--soft)}.sx-lxb{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}
  .bq-f{display:flex;gap:6px;flex-wrap:wrap;margin:8px 2px 4px}.bq-f button{border:1px solid var(--line);background:none;color:var(--soft);border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer;min-height:32px}.bq-f button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
  @media (max-width:760px){.sem section.livre:not(.hj){display:flex;align-items:center;gap:10px;min-height:0;padding-top:6px;padding-bottom:6px}.sem section.livre:not(.hj) h3{margin:0;flex:1;font-weight:500;opacity:.75}.sem section.livre:not(.hj) h3::after{content:' · livre';font-weight:400;font-size:12px}.sem section.livre:not(.hj) button{margin:0}}
  html[data-estilo] body.larga #main{max-width:min(1240px,calc(100% - 28px))}
  body.mapa-cheio #mapa{position:fixed!important;inset:0;width:100vw!important;height:100dvh!important;max-height:none!important;z-index:85;background:var(--bg);margin:0!important;border-radius:0!important}
  #mapaSai{position:fixed;z-index:86;top:calc(12px + env(safe-area-inset-top));right:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;box-shadow:0 6px 20px #0003;cursor:pointer}
  #br mark{background:color-mix(in srgb,#f5c542 55%,transparent);color:inherit;border-radius:3px;padding:0 1px}
  @media (max-width:760px){.bs-tab{border:0;overflow:visible}.bs-tab thead{display:none}.bs-tab table,.bs-tab tbody{display:block}.bs-tab tr{display:flex;flex-wrap:wrap;gap:2px 12px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px}.bs-tab td{border:0;padding:0;white-space:normal;max-width:none;font-size:13px;color:var(--soft)}.bs-tab td:first-child{flex-basis:100%;font-size:15px;color:var(--ink);margin-bottom:2px}.bs-tab td:not(:first-child)::before{content:attr(data-l) ': ';opacity:.8}}
  html body .late,html body .rmapa .late b{color:light-dark(#cf3439,#ff7b7b)!important}
  :focus-visible{outline:2px solid var(--acc,#7c4dff);outline-offset:2px}
  .sx-rumo{font-size:11px;font-weight:600;color:light-dark(#2463eb,#8fb0ff);border:1px solid currentColor;border-radius:999px;padding:0 6px;margin-left:4px;vertical-align:1px;white-space:nowrap}
  .rc-tit{font-size:13px;color:var(--soft);margin:8px 2px 6px}
  .recentes.rc-cards{display:flex;flex-wrap:nowrap;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 10px;margin:0 0 6px;scrollbar-width:thin}
  .recentes.rc-cards a.rc-card{flex:none;width:150px;height:150px;scroll-snap-align:start;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--bg);color:var(--ink);text-decoration:none;padding:0;max-width:none;font-size:14px;position:relative}
  .rc-card .rc-top{height:44px;flex:none;opacity:.85}.rc-card .rc-ic{font-size:22px;line-height:1;margin:-14px 0 0 12px;position:relative}
  .rc-card b{font-weight:600;padding:6px 12px 0;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .rc-card small{padding:4px 12px 0;color:var(--soft);font-size:12px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .rc-card.rc-cap{justify-content:center;align-items:center;gap:6px;border-style:dashed;background:none}.rc-card.rc-cap .rc-ic{margin:0;font-size:30px}.rc-card.rc-cap b{padding:0}
  .recentes.rc-cards a.rc-card:hover{background:var(--hov)}
  .ex-bar,.cv-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 8px}.ex-bar .bt,.cv-bar .bt{border:1px solid var(--line);border-radius:10px;min-height:38px;padding:0 12px;background:var(--bg);color:var(--ink)}
  .ex-ord{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.ex-ord select{border:0;background:none;color:inherit;font:inherit;min-height:0;padding:0;width:auto}
  .ex-form{display:flex;gap:6px;margin:8px 0}.ex-form input{flex:1;min-height:40px}
  .ex-arv{border:1px solid var(--line);border-radius:14px;padding:6px;margin-top:6px}
  .ex-l{display:flex;align-items:center;gap:4px;padding-left:calc(var(--d)*18px);min-height:40px;border-radius:8px}.ex-l:hover{background:var(--hov)}.ex-l.on{background:var(--hov);outline:1px solid var(--line)}
  .ex-s{width:28px;height:28px;flex:none;border:0;background:none;color:var(--soft);font-size:18px;cursor:pointer;transition:transform .15s}.ex-s[aria-expanded=true]{transform:rotate(90deg)}
  .ex-n{flex:1;display:flex;align-items:center;gap:8px;min-width:0;border:0;background:none;color:inherit;font:inherit;text-align:left;text-decoration:none;cursor:pointer;padding:6px 0}.ex-n span:nth-child(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ex-n small{margin-left:auto;color:var(--soft);padding-right:6px}
  .ex-m{border:0;background:none;color:var(--soft);width:32px;height:32px;border-radius:8px;cursor:pointer}.ex-m:hover{background:var(--line)}
  .bs-tit{width:100%;border:0;background:none;font-size:28px;font-weight:700;color:var(--ink);padding:0}
  .bs-fil{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}.bs-fil label{display:flex;flex-direction:column;font-size:12.5px;color:var(--soft);gap:3px}.bs-fil select,.bs-fil input{min-height:38px;min-width:130px}
  .bs-cols{margin:6px 0}.bs-cols label{display:inline-flex;gap:6px;align-items:center;margin:4px 14px 4px 0;font-size:14px}
  .bs-tab{overflow:auto;border:1px solid var(--line);border-radius:12px}.bs-tab table{border-collapse:collapse;width:100%;font-size:14px}.bs-tab th,.bs-tab td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap;max-width:320px;overflow:hidden;text-overflow:ellipsis}.bs-tab th{position:sticky;top:0;background:var(--side,var(--bg))}.bs-tab th button{border:0;background:none;color:var(--soft);font:inherit;font-weight:600;cursor:pointer;padding:0}.bs-tab td:first-child{font-weight:500}
  .cv-bar .bt.on{background:var(--ink);color:var(--bg)}.cv-z{margin-left:auto;display:flex;gap:4px}
  .cv-area{position:relative;height:min(70vh,760px);overflow:auto;border:1px solid var(--line);border-radius:16px;background-color:var(--side,var(--bg));background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:22px 22px;touch-action:pan-x pan-y}
  .cv-palco{position:relative;width:4000px;height:3000px;transform-origin:0 0}
  .cv-svg{position:absolute;inset:0;color:var(--soft);pointer-events:none}.cv-l{stroke:currentColor;stroke-width:2}.cv-lt{stroke:transparent;stroke-width:16;pointer-events:stroke;cursor:pointer}
  .cv-card{position:absolute;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--cc,var(--line));border-radius:12px;box-shadow:0 6px 18px #0002;padding:0 10px 10px;min-height:70px}
  .cv-card.on{outline:2px solid #4f8ff7}.cv-card.de{outline:2px dashed #f28c38}
  .cv-pega{height:18px;margin:0 -10px 6px;cursor:grab;touch-action:none;border-radius:12px 12px 0 0;background:linear-gradient(var(--hov),transparent)}.cv-pega::after{content:'';display:block;width:30px;height:4px;border-radius:2px;background:var(--line);margin:7px auto 0}
  .cv-card textarea{width:100%;min-height:60px;border:0;background:none;resize:vertical;font:inherit;color:inherit;padding:0}
  .cv-nt{font-weight:600;text-decoration:none;color:inherit;display:block}.cv-tx{font-size:13px;color:var(--soft);margin-top:4px;line-height:1.35}
  `;
  document.head.append(css);

  // entradas no menu ⋯ do cérebro, se ele estiver carregado
  try { const v = window.SC_VIS; if (Array.isArray(v)) v.push(['arquivos', 'Explorador de arquivos'], ['bases', 'Bases'], ['canvas', 'Canvas'], ['lixeira', 'Lixeira']); } catch (_) {}
  // demorou para abrir: diz o que está acontecendo e oferece tentar de novo
  setTimeout(() => { if (!X.pronto) { const m = document.getElementById('main'); if (m) m.innerHTML = `<div class="vz" role="status"><p>Ainda carregando suas notas… A conexão pode estar lenta.</p><p class="sm soft">Nada do que você escreveu neste aparelho se perde.</p><button class="go" onclick="location.reload()">Tentar de novo</button></div>`; } }, 10000);
  // tarefas do cérebro que já estão no Rumo ganham um selo
  const selos = () => { if (!['fazer', 'projetos', 'dia', 'notas'].includes(X.rota()[0])) return; for (const a of qq('#main a[href^="#n-"]')) { if (a.dataset.sx) continue; a.dataset.sx = '1'; const r = X.acha(a.getAttribute('href').slice(3)); if (r && r.rumo) a.insertAdjacentHTML('beforeend', ' <span class="sx-rumo" title="Esta tarefa está no Rumo">✓ Rumo</span>'); } };
  new MutationObserver(() => { clearTimeout(selos.t); selos.t = setTimeout(selos, 30); }).observe(document.getElementById('main') || document.body, { childList: true, subtree: false });
  if (X.pronto) X.desenha();
})();
