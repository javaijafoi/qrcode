(function () {
'use strict';
const $ = s => document.querySelector(s);
const PAL = ['#0e1230','#1b2152','#2d3a8c','#4f6bed','#8ea2ff','#f4ecd8','#fffaf0','#c9bfa5','#6b6283','#3a2f5b','#2fbf71','#145c3a','#e5484d','#7a1f2e','#ffc233','#ff8a3d'];

/* ---------- escala inteira: texto e traços nítidos em qualquer escala do Windows ---------- */
function setScale() {
  const d = window.devicePixelRatio || 1, r = document.documentElement.style;
  const snap8 = css => Math.max(1, Math.round(css * d / 8)) * 8 / d;
  r.setProperty('--u', Math.max(1, Math.round(d)) / d + 'px');
  r.setProperty('--p-h1', snap8(24) + 'px');
  r.setProperty('--p-t', snap8(16) + 'px');
  r.setProperty('--p-b', snap8(16) + 'px');
  r.setProperty('--ic', snap8(32) + 'px');
  if (typeof draw === 'function') draw();
}

/* ---------- ícones 8x8 ---------- */
const ICONS = {
  pix: ['...##...', '..####..', '.##..##.', '##....##', '##....##', '.##..##.', '..####..', '...##...'],
  whatsapp: ['.######.', '##....##', '#..##..#', '#.####.#', '#..##..#', '##....##', '.######.', '..#.....'],
  link: ['..####..', '.#.##.#.', '#..##..#', '########', '#..##..#', '#..##..#', '.#.##.#.', '..####..'],
  contato: ['########', '#......#', '#.##.###', '#.##....', '#....###', '#......#', '########', '........'],
  wifi: ['.######.', '#......#', '..####..', '.#....#.', '...##...', '...##...', '........', '........'],
  email: ['########', '##....##', '#.#..#.#', '#..##..#', '#......#', '#......#', '########', '........'],
  sms: ['########', '#......#', '#.#.#..#', '#......#', '########', '..##....', '.#......', '........'],
  tel: ['.#####..', '.#...#..', '.#...#..', '.#...#..', '.#...#..', '.#...#..', '.#.#.#..', '.#####..'],
  local: ['..####..', '.#....#.', '.#.##.#.', '.#....#.', '..#..#..', '..#..#..', '...##...', '........'],
  evento: ['#.####.#', '########', '#......#', '#.#.#.##', '#......#', '#.#.#..#', '########', '........'],
  perfil: ['..####..', '..#..#..', '..####..', '..####..', '.######.', '########', '#......#', '#......#'],
  dado: ['########', '#......#', '#.##...#', '#.##...#', '#...##.#', '#...##.#', '#......#', '########'],
  coracao: ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...', '........'],
  estrela: ['...##...', '...##...', '########', '.######.', '..####..', '.######.', '.##..##.', '........'],
  raio: ['....##..', '...##...', '..##....', '.######.', '...##...', '..##....', '.##.....', '##......'],
  rosto: ['.######.', '#......#', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '#......#', '.######.'],
  texto: ['########', '........', '######..', '........', '########', '........', '####....', '........']
};
function iconSvg(name) {
  let p = '';
  ICONS[name].forEach((row, y) => { for (let x = 0; x < 8; x++) if (row[x] === '#') p += 'M' + x + ' ' + y + 'h1v1h-1z'; });
  return '<svg viewBox="0 0 8 8" aria-hidden="true"><path d="' + p + '"/></svg>';
}

const SLUG = { pix: 'qr-code-pix', whatsapp: 'qr-code-whatsapp', link: 'qr-code-link', contato: 'qr-code-vcard', wifi: 'qr-code-wifi', email: 'qr-code-email', sms: 'qr-code-sms', tel: 'qr-code-telefone', local: 'qr-code-localizacao', evento: 'qr-code-evento', perfil: 'qr-code-redes-sociais', texto: 'qr-code-texto' };
/* ---------- tipos e campos ---------- */
const T = [
  { id: 'pix', name: 'PIX', desc: 'QR de Pix estático (BR Code). Funciona em qualquer banco. Deixe o valor em branco para quem paga digitar.', poster: ['PAGUE COM PIX', 'Aponte a câmera ou o app do banco'],
    f: [
      { k: 'key', l: 'CHAVE PIX', ph: 'CPF, CNPJ, e-mail, celular ou chave aleatória', t: 'text' },
      { k: 'name', l: 'NOME DE QUEM RECEBE', ph: 'Maria da Silva', t: 'text', max: 25, help: 'Até 25 letras, sem acento.' },
      { k: 'amount', l: 'VALOR (OPCIONAL)', ph: '25,00', t: 'text', inputmode: 'decimal' },
      { k: 'desc', l: 'MENSAGEM (OPCIONAL)', ph: 'Pedido 123', t: 'text', max: 40 }
    ] },
  { id: 'whatsapp', name: 'WHATSAPP', desc: 'Abre uma conversa no WhatsApp, já com a mensagem pronta se você quiser.', poster: ['CHAME NO WHATSAPP', 'Aponte a câmera e mande um oi'],
    f: [
      { k: 'phone', l: 'NÚMERO', ph: '(11) 91234-5678', t: 'tel', help: 'Com DDD. Sem +55, o app assume Brasil.' },
      { k: 'msg', l: 'MENSAGEM PRONTA (OPCIONAL)', ph: 'Olá! Vim pelo QR Code e queria saber mais.', t: 'textarea' }
    ] },
  { id: 'link', name: 'LINK', desc: 'Abre um site, cardápio, formulário ou qualquer endereço da internet.', poster: ['ACESSE AGORA', 'Aponte a câmera do celular'],
    f: [{ k: 'url', l: 'ENDEREÇO', ph: 'meusite.com.br/cardapio', t: 'url', help: 'O https:// é adicionado sozinho.' }] },
  { id: 'contato', name: 'EMPRESA', desc: 'Cartão de contato (vCard): quem lê salva nome, telefone, e-mail e site direto na agenda.', poster: ['SALVE NOSSO CONTATO', 'Aponte a câmera e adicione à agenda'],
    f: [
      { k: 'name', l: 'NOME DA PESSOA (OPCIONAL)', ph: 'Ana Souza', t: 'text' },
      { k: 'org', l: 'EMPRESA', ph: 'Padaria Pão Quente', t: 'text' },
      { k: 'title', l: 'CARGO (OPCIONAL)', ph: 'Proprietária', t: 'text' },
      { k: 'phone', l: 'TELEFONE', ph: '(11) 3333-4444', t: 'tel' },
      { k: 'cell', l: 'CELULAR (OPCIONAL)', ph: '(11) 91234-5678', t: 'tel' },
      { k: 'email', l: 'E-MAIL', ph: 'contato@empresa.com.br', t: 'email' },
      { k: 'url', l: 'SITE', ph: 'empresa.com.br', t: 'url' },
      { k: 'addr', l: 'ENDEREÇO', ph: 'Rua das Flores, 100, Centro, São Paulo', t: 'text' },
      { k: 'note', l: 'OBSERVAÇÃO (OPCIONAL)', ph: 'Seg a sáb, das 7h às 19h', t: 'text' }
    ] },
  { id: 'wifi', name: 'WI-FI', desc: 'Quem lê entra na rede sem digitar a senha. Bom para casa, escritório e comércio.', poster: ['WI-FI GRÁTIS', 'Aponte a câmera para conectar'],
    f: [
      { k: 'ssid', l: 'NOME DA REDE (SSID)', ph: 'MinhaCasa', t: 'text' },
      { k: 'sec', l: 'SEGURANÇA', t: 'select', opts: [['WPA', 'WPA / WPA2 / WPA3'], ['WEP', 'WEP'], ['nopass', 'Sem senha']] },
      { k: 'pass', l: 'SENHA', ph: 'senha da rede', t: 'text', show: v => v.sec !== 'nopass' },
      { k: 'hidden', l: 'Rede oculta', t: 'check' }
    ] },
  { id: 'email', name: 'E-MAIL', desc: 'Abre o app de e-mail com destinatário, assunto e texto preenchidos.', poster: ['ENVIE UM E-MAIL', 'Aponte a câmera do celular'],
    f: [
      { k: 'to', l: 'PARA', ph: 'contato@empresa.com.br', t: 'email' },
      { k: 'subject', l: 'ASSUNTO (OPCIONAL)', ph: 'Orçamento', t: 'text' },
      { k: 'body', l: 'TEXTO (OPCIONAL)', ph: 'Olá, gostaria de um orçamento.', t: 'textarea' }
    ] },
  { id: 'sms', name: 'SMS', desc: 'Abre o app de mensagens com o número e o texto prontos.', poster: ['MANDE UM SMS', 'Aponte a câmera do celular'],
    f: [
      { k: 'phone', l: 'NÚMERO', ph: '(11) 91234-5678', t: 'tel' },
      { k: 'msg', l: 'MENSAGEM (OPCIONAL)', ph: 'QUERO', t: 'textarea' }
    ] },
  { id: 'tel', name: 'TELEFONE', desc: 'Começa uma ligação para o número.', poster: ['LIGUE PARA NÓS', 'Aponte a câmera para discar'],
    f: [{ k: 'phone', l: 'NÚMERO', ph: '(11) 3333-4444', t: 'tel' }] },
  { id: 'local', name: 'LOCAL', desc: 'Abre o mapa no endereço ou nas coordenadas. Cole "-23.5505, -46.6333" ou digite um endereço.', poster: ['VENHA NOS VISITAR', 'Aponte a câmera e veja como chegar'],
    f: [
      { k: 'place', l: 'ENDEREÇO OU COORDENADAS', ph: 'Av. Paulista, 1000, São Paulo', t: 'text' },
      { k: 'fmt', l: 'FORMATO', t: 'select', opts: [['maps', 'Link do Google Maps (funciona em tudo)'], ['geo', 'geo: (abre o app de mapas padrão)']], show: v => /^\s*-?\d/.test(v.place || '') }
    ] },
  { id: 'evento', name: 'EVENTO', desc: 'Quem lê adiciona o evento à agenda do celular.', poster: ['SALVE A DATA', 'Aponte a câmera e adicione à agenda'],
    f: [
      { k: 'title', l: 'TÍTULO', ph: 'Aniversário da Helena', t: 'text' },
      { k: 'allday', l: 'Dia inteiro', t: 'check' },
      { k: 'start', l: 'INÍCIO', t: v => v.allday ? 'date' : 'datetime-local' },
      { k: 'end', l: 'FIM (OPCIONAL)', t: v => v.allday ? 'date' : 'datetime-local' },
      { k: 'place', l: 'LOCAL (OPCIONAL)', ph: 'Salão de festas', t: 'text' },
      { k: 'desc', l: 'DESCRIÇÃO (OPCIONAL)', ph: 'Tragam o presente!', t: 'textarea' }
    ] },
  { id: 'perfil', name: 'REDES', desc: 'Leva direto para o seu perfil no Instagram, TikTok, YouTube e outras redes.', poster: ['SIGA A GENTE', 'Aponte a câmera e acompanhe'],
    f: [
      { k: 'rede', l: 'REDE', t: 'select', opts: Object.keys(PQ.SOCIAL).map(k => [k, PQ.SOCIAL[k][0]]) },
      { k: 'user', l: 'USUÁRIO', ph: '@minhaloja', t: 'text' }
    ] },
  { id: 'texto', name: 'TEXTO', desc: 'Qualquer texto livre. Quem lê vê o texto na tela.', poster: ['LEIA AQUI', 'Aponte a câmera do celular'],
    f: [{ k: 'text', l: 'TEXTO', ph: 'Digite o que quiser', t: 'textarea' }] }
];
const BYID = Object.fromEntries(T.map(t => [t.id, t]));

/* ---------- estado ---------- */
const THEMES = [
  { bg: '#0e1230', fg: '#f4ecd8', ac: '#ffc233', sh: '#e5484d', mut: '#c9bfa5' },
  { bg: '#ffc233', fg: '#0e1230', ac: '#e5484d', sh: '#ff8a3d', mut: '#3a2f5b' },
  { bg: '#3a2f5b', fg: '#f4ecd8', ac: '#ff8a3d', sh: '#0e1230', mut: '#c9bfa5' },
  { bg: '#145c3a', fg: '#f4ecd8', ac: '#2fbf71', sh: '#0e1230', mut: '#c9bfa5' },
  { bg: '#f4ecd8', fg: '#0e1230', ac: '#4f6bed', sh: '#ffc233', mut: '#6b6283' },
  { bg: '#e5484d', fg: '#f4ecd8', ac: '#ffc233', sh: '#7a1f2e', mut: '#fffaf0' }
];
const S = { shape: 'sq', eyes: 'sq', center: 'none', type: 'pix', vals: {}, fg: '#0e1230', bg: '#f4ecd8', transp: false, ec: 'M', px: 1024, qz: 4, theme: 0, poster: {} };
const KEY = 'pq.v1';
function load() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(S, o); } catch (e) {}
  if (!BYID[S.type]) S.type = 'pix';
  if (S.center === 'img') S.center = 'none';
  if (!S.vals) S.vals = {};
}
let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 300);
}
const vals = () => (S.vals[S.type] = S.vals[S.type] || (S.vals[S.type] = {}));

/* ---------- interface ---------- */
function mk(tag, attrs, html) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
  if (html != null) e.innerHTML = html;
  return e;
}
const noacc = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function fixCaps(root) {
  root.querySelectorAll('.btn,label:not(.chk),h2,summary,.lab,.t span,.empty,.err,.pal-l,h3').forEach(e => { e.childNodes.forEach(n => { if (n.nodeType === 3 && n.nodeValue === n.nodeValue.toUpperCase()) n.nodeValue = noacc(n.nodeValue); }); });
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function buildStatic() {
  const pal = $('#pal');
  PAL.forEach((c, i) => { const s = mk('i'); s.style.background = c; s.title = c; pal.appendChild(s); });
  const types = $('#types');
  T.forEach(t => {
    const b = mk('button', { class: 't', type: 'button', 'data-t': t.id, 'aria-pressed': 'false' }, iconSvg(t.id) + '<span>' + t.name + '</span>');
    b.addEventListener('click', () => setType(t.id, true));
    types.appendChild(b);
  });
  const sw = (host, key) => {
    PAL.forEach(c => {
      const b = mk('button', { class: 'sw', type: 'button', 'aria-label': c, title: c, 'aria-pressed': 'false', 'data-c': c });
      b.style.background = c;
      b.addEventListener('click', () => { S[key] = c; refreshOpts(); save(); draw(); });
      $(host).appendChild(b);
    });
  };
  sw('#sw-fg', 'fg'); sw('#sw-bg', 'bg');
  const seg = (host, list, key, label) => {
    list.forEach(([v, l]) => {
      const b = mk('button', { type: 'button', 'data-v': v, 'aria-pressed': 'false' }, l);
      b.addEventListener('click', () => { S[key] = v; refreshOpts(); save(); draw(); });
      $(host).appendChild(b);
    });
  };
  seg('#ec', [['L', 'L'], ['M', 'M'], ['Q', 'Q'], ['H', 'H']], 'ec');
  seg('#px', [[512, '512'], [1024, '1K'], [2048, '2K'], [4096, '4K']], 'px');
  seg('#qz', [[0, '0'], [2, '2'], [4, '4'], [6, '6']], 'qz');
  const th = $('#themes');
  THEMES.forEach((t, i) => {
    const b = mk('button', { class: 'th', type: 'button', 'aria-label': 'Tema ' + (i + 1), 'aria-pressed': 'false', 'data-i': i });
    b.style.background = 'linear-gradient(135deg,' + t.bg + ' 50%,' + t.ac + ' 50%)';
    b.addEventListener('click', () => { S.theme = i; refreshOpts(); save(); drawPoster(); });
    th.appendChild(b);
  });
  $('#dice').innerHTML = iconSvg('dado');
  $('#dice').addEventListener('click', randomColors);
  const segS = (host, list, key) => list.forEach(([v, l]) => { const b = mk('button', { type: 'button', 'data-v': v, 'aria-pressed': 'false' }, l); b.addEventListener('click', () => { S[key] = v; refreshOpts(); save(); draw(); }); $(host).appendChild(b); });
  segS('#shape', [['sq', 'QUADRADO'], ['round', 'REDONDO'], ['dot', 'BOLINHA']], 'shape');
  segS('#eyes', [['sq', 'QUADRADO'], ['circle', 'REDONDO']], 'eyes');
  const cen = $('#center');
  [['none', 'NENHUM'], ['coracao', ''], ['estrela', ''], ['raio', ''], ['rosto', ''], ['pix', '']].forEach(([v, l]) => {
    const b = mk('button', { type: 'button', class: 'cb', 'data-v': v, 'aria-pressed': 'false', 'aria-label': v === 'none' ? 'Sem imagem no centro' : 'Centro: ' + v }, v === 'none' ? '<span>NAO</span>' : iconSvg(v));
    b.addEventListener('click', () => { S.center = v; refreshOpts(); save(); draw(); });
    cen.appendChild(b);
  });
  const up = mk('button', { type: 'button', class: 'cb', 'data-v': 'img', 'aria-pressed': 'false', 'aria-label': 'Usar minha imagem no centro' }, '<span>FOTO</span>');
  up.addEventListener('click', () => $('#cfile').click());
  cen.appendChild(up);
  $('#cfile').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const im = new Image(), url = URL.createObjectURL(f);
    im.onload = () => { /* reduz para 256 px e guarda como PNG */ const k = Math.min(1, 256 / Math.max(im.width, im.height)), cv = mk('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const out = new Image(); out.onload = () => { centerImg = out; S.center = 'img'; refreshOpts(); save(); draw(); }; out.src = cv.toDataURL('image/png'); URL.revokeObjectURL(url); };
    im.onerror = () => URL.revokeObjectURL(url);
    im.src = url; e.target.value = '';
  });
  $('#transp').addEventListener('change', e => { S.transp = e.target.checked; save(); draw(); });
  ['title', 'sub', 'foot'].forEach(k => $('#p-' + k).addEventListener('input', e => { (S.poster[S.type] = S.poster[S.type] || {})[k] = e.target.value; save(); drawPoster(); }));
  $('#dl-png').addEventListener('click', dlPng);
  $('#dl-svg').addEventListener('click', dlSvg);
  $('#copy').addEventListener('click', copyText);
  $('#wa').addEventListener('click', () => shareImage('qr'));
  $('#wa-poster').addEventListener('click', () => shareImage('poster'));
  $('#help-b').addEventListener('click', () => { const h = $('#help'), o = h.hidden; h.hidden = !o; $('#help-b').setAttribute('aria-expanded', String(o)); });
  $('#reset').addEventListener('click', () => { Object.assign(S, { fg: '#0e1230', bg: '#f4ecd8', transp: false, ec: 'M', px: 1024, qz: 4, shape: 'sq', eyes: 'sq', center: 'none' }); refreshOpts(); save(); draw(); });
  $('#dl-poster').addEventListener('click', dlPoster);
  $('#print').addEventListener('click', printPoster);
  $('#fab').addEventListener('click', () => $('#h-qr').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  $('#poster-d').addEventListener('toggle', () => { if ($('#poster-d').open) drawPoster(); });
}

function refreshOpts() {
  document.querySelectorAll('.sw').forEach(b => { const k = b.parentNode.id === 'sw-fg' ? 'fg' : 'bg'; b.setAttribute('aria-pressed', String(S[k].toLowerCase() === b.dataset.c)); });
  [['#ec', 'ec'], ['#px', 'px'], ['#qz', 'qz']].forEach(([h, k]) => document.querySelectorAll(h + ' button').forEach(b => b.setAttribute('aria-pressed', String(String(S[k]) === b.dataset.v))));
  document.querySelectorAll('.th').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === S.theme)));
  [['#shape', 'shape'], ['#eyes', 'eyes']].forEach(([h, k]) => document.querySelectorAll(h + ' button').forEach(b => b.setAttribute('aria-pressed', String(S[k] === b.dataset.v))));
  document.querySelectorAll('#center .cb').forEach(b => b.setAttribute('aria-pressed', String(S.center === b.dataset.v)));
  $('#transp').checked = !!S.transp;
}

function renderForm() {
  const t = BYID[S.type], v = vals(), f = $('#f');
  f.innerHTML = '';
  t.f.forEach(d => {
    if (d.show && !d.show(v)) return;
    const type = typeof d.t === 'function' ? d.t(v) : d.t;
    const id = 'f-' + d.k, wrap = mk('div', { class: 'fld' });
    let el;
    if (type === 'check') {
      const lb = mk('label', { class: 'chk' });
      el = mk('input', { type: 'checkbox', id, name: d.k }); el.checked = !!v[d.k];
      lb.appendChild(el); lb.appendChild(mk('span', {}, esc(d.l)));
      wrap.appendChild(lb);
    } else {
      wrap.appendChild(mk('label', { for: id }, d.l));
      if (type === 'textarea') el = mk('textarea', { id, name: d.k, rows: 3 });
      else if (type === 'select') { el = mk('select', { id, name: d.k }, d.opts.map(o => '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>').join('')); }
      else { el = mk('input', { type, id, name: d.k }); }
      if (d.ph) el.setAttribute('placeholder', d.ph);
      if (d.max) el.setAttribute('maxlength', d.max);
      if (d.inputmode) el.setAttribute('inputmode', d.inputmode);
      if (type === 'tel') el.setAttribute('inputmode', 'tel');
      if (type === 'text' || type === 'textarea') el.setAttribute('spellcheck', 'false');
      if (type === 'url') { el.setAttribute('inputmode', 'url'); el.setAttribute('autocapitalize', 'off'); }
      if (type === 'email') el.setAttribute('autocapitalize', 'off');
      if (v[d.k] != null) el.value = v[d.k]; else if (type === 'select') v[d.k] = el.value;
      wrap.appendChild(el);
      if (d.help) wrap.appendChild(mk('p', { class: 'help' }, esc(d.help)));
    }
    const rerender = !!(t.f.some(x => x.show) || t.id === 'evento') && (d.k === 'sec' || d.k === 'place' || d.k === 'allday');
    const on = type === 'check' || type === 'select' ? 'change' : 'input';
    el.addEventListener(on, () => {
      v[d.k] = type === 'check' ? el.checked : el.value;
      save(); sched();
      if (rerender && (d.k !== 'place' || shouldRerenderPlace(v))) { const pos = el.selectionStart, fid = el.id; renderForm(); const n = document.getElementById(fid); if (n && d.k === 'place') { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }
    });
    f.appendChild(wrap);
  });
  $('#tdesc').textContent = t.desc;
  fixCaps(f);
  if (cityUI) cityUI.show();
}
let lastGeo = null;
function shouldRerenderPlace(v) { const g = /^\s*-?\d/.test(v.place || ''); const r = g !== lastGeo; lastGeo = g; return r; }

function setType(id, user) {
  S.type = id; lastGeo = null; save();
  document.querySelectorAll('.t').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === id)));
  renderForm();
  const p = S.poster[id] || {}, d = BYID[id].poster;
  $('#p-title').value = p.title != null ? p.title : d[0];
  $('#p-sub').value = p.sub != null ? p.sub : d[1];
  $('#p-foot').value = p.foot || '';
  draw();
  try { history.replaceState(null, '', SLUG[id] && (user || document.body.dataset.t) ? '/' + SLUG[id] + '/' : '#' + id); } catch (e) {}
  if (user && matchMedia('(max-width:979px)').matches) $('#form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- cores aleatórias (sempre com contraste para ler) ---------- */
function randomColors() {
  const opts = [];
  PAL.forEach(f => PAL.forEach(b => { if (lum(f) < lum(b) && contrast(f, b) >= 5.5 && !(f.toLowerCase() === S.fg.toLowerCase() && b.toLowerCase() === S.bg.toLowerCase())) opts.push([f, b]); }));
  const p = opts[Math.floor(Math.random() * opts.length)];
  if (!p) return;
  S.fg = p[0]; S.bg = p[1]; S.transp = false;
  refreshOpts(); save(); draw();
}

/* ---------- cidade do Pix: busca única "Cidade - UF" (lista do IBGE) ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let cityData = null, cityP = null;
function loadCities() {
  const parse = () => { cityData = (window.CIDADES || []).map(x => { const i = x.lastIndexOf(','); return { n: x.slice(0, i), uf: x.slice(i + 1), k: norm(x.slice(0, i)) }; }); };
  if (cityData) return Promise.resolve();
  if (window.CIDADES) { parse(); return Promise.resolve(); }
  if (!cityP) cityP = new Promise((ok, no) => { const s = mk('script', { src: 'cidades.js' }); s.onload = () => { parse(); ok(); }; s.onerror = no; document.head.appendChild(s); });
  return cityP;
}
function setupCity() {
  const inp = $('#city-in'), list = $('#city-list'), blk = $('#city-block');
  let items = [], act = -1, valid = '';
  const label = c => c.n + ' - ' + c.uf;
  const commit = c => { const v = vals(); v.city = c.n; v.cityLabel = label(c); valid = label(c); inp.value = valid; close(); save(); sched(); };
  const close = () => { list.hidden = true; act = -1; inp.setAttribute('aria-expanded', 'false'); };
  const render = () => {
    list.innerHTML = '';
    items.forEach((c, i) => { const li = mk('li', { role: 'option', id: 'cty' + i, 'aria-selected': String(i === act) }); li.textContent = label(c); li.addEventListener('mousedown', e => { e.preventDefault(); commit(c); }); list.appendChild(li); });
    list.hidden = !items.length; inp.setAttribute('aria-expanded', String(!!items.length));
  };
  const search = async () => {
    await loadCities().catch(() => {});
    if (!Array.isArray(cityData)) return;
    const q = norm(inp.value.replace(/\s*-\s*[a-z]{2}\s*$/i, '').trim()), ufm = inp.value.match(/-\s*([a-z]{2})\s*$/i), uf = ufm ? ufm[1].toUpperCase() : '';
    if (!q) { items = []; render(); return; }
    const e = [], a = [], b = [];
    for (const c of cityData) { if (uf && c.uf !== uf) continue; if (c.k === q) e.push(c); else if (c.k.startsWith(q)) a.push(c); else if (c.k.includes(q)) b.push(c); }
    items = e.concat(a, b).slice(0, 8); act = items.length ? 0 : -1; render();
  };
  inp.addEventListener('input', search);
  inp.addEventListener('focus', () => { inp.select(); loadCities().catch(() => {}); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); act = (act + 1) % items.length; render(); }
    else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); act = (act - 1 + items.length) % items.length; render(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[act]) commit(items[act]); }
    else if (e.key === 'Escape') { close(); inp.value = valid; }
  });
  inp.addEventListener('blur', () => { setTimeout(() => { close(); inp.value = valid; }, 120); });
  return {
    show() { const pix = S.type === 'pix'; blk.hidden = !pix; if (!pix) return; const v = vals(); if (!v.city || !v.cityLabel) { v.city = 'São Paulo'; v.cityLabel = 'São Paulo - SP'; } valid = v.cityLabel; inp.value = valid; }
  };
}
let cityUI = null;

/* ---------- QR ---------- */
let cur = null; /* { text, note, m:{n,get}, err } */
function matrix(text, ec) {
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
  const q = qrcode(0, ec);
  q.addData(text, 'Byte'); q.make();
  return { n: q.getModuleCount(), get: (r, c) => q.isDark(r, c) };
}
let tmr;
function sched() { clearTimeout(tmr); tmr = setTimeout(draw, 120); }

function lum(hex) {
  const c = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

function draw() {
  const stage = $('#stage'), note = $('#note'), warn = $('#warn');
  const t = BYID[S.type];
  const hasInput = Object.values(vals()).some(x => x && x !== true);
  cur = null;
  let res = null, err = '';
  try { res = PQ.build(S.type, vals()); } catch (e) { err = e.message; }
  warn.textContent = '';
  if (res) {
    try { cur = { text: res.text, note: res.note || '', m: matrix(res.text, centerBox0() ? 'H' : S.ec) }; }
    catch (e) { err = 'Conteúdo grande demais para um QR Code. Reduza o texto ou use a correção de erro L.'; }
  }
  const btns = ['#dl-png', '#dl-svg', '#copy', '#wa', '#dl-poster', '#print', '#wa-poster'];
  btns.forEach(b => $(b).disabled = !cur);
  if (!cur) {
    stage.innerHTML = hasInput && err ? '<div class="err">' + esc(err.toUpperCase()) + '</div>' : '<div class="empty">PREENCHA OS DADOS<br>PARA VER O QR</div>';
    note.textContent = '';
    fixCaps(stage);
    drawPoster();
    return;
  }
  const d = window.devicePixelRatio || 1;
  const avail = Math.min(stage.clientWidth - 28, 380) || 300;
  const total = cur.m.n + 2 * S.qz;
  const cell = Math.max(1, Math.floor(avail * d / total));
  const px = cell * total;
  let cv = stage.querySelector('canvas');
  if (!cv) { stage.innerHTML = ''; cv = mk('canvas'); stage.appendChild(cv); }
  cv.width = px; cv.height = px; cv.style.width = px / d + 'px'; cv.style.height = px / d + 'px';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'QR Code de ' + t.name);
  paint(cv.getContext('2d'), cur.m, cell, S.qz, S.fg, S.transp ? null : S.bg);
  note.textContent = cur.note ? cur.note : '';
  const ratio = contrast(S.fg, S.bg);
  if (!S.transp && lum(S.fg) > lum(S.bg)) warn.textContent = 'QR claro sobre fundo escuro: vários leitores não conseguem ler. Prefira QR escuro no fundo claro.';
  else if (!S.transp && ratio < 4) warn.textContent = 'Contraste baixo (' + ratio.toFixed(1) + '). Escureça o QR ou clareie o fundo para ler melhor.';
  else if (S.qz < 4) warn.textContent = 'Margem menor que 4 pode atrapalhar a leitura se o QR ficar colado em outras coisas.';
  scheduleCheck();
  drawPoster();
}

const centerBox0 = () => S.center !== 'none' && (S.center !== 'img' || centerImg);
let centerImg = null; /* imagem do usuário (só na memória) */
const isEye = (n, r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
function centerBox(n) {
  if (S.center === 'none' || (S.center === 'img' && !centerImg)) return null;
  let k = Math.round(n * 0.21); if (k % 2 === 0) k++; k = Math.max(5, k);
  return { c0: Math.floor((n - k) / 2), k };
}
function rrp(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const eyeR = () => S.eyes === 'circle' ? [2, 1.2, 1] : [0, 0, 0];

function paint(ctx, m, cell, qz, fg, bg) {
  const n = m.n, total = n + 2 * qz, cb = centerBox(n);
  ctx.clearRect(0, 0, total * cell, total * cell);
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, total * cell, total * cell); }
  ctx.fillStyle = fg;
  const plain = S.shape === 'sq' && S.eyes === 'sq' && !cb;
  const inCenter = (r, c) => cb && r >= cb.c0 && r < cb.c0 + cb.k && c >= cb.c0 && c < cb.c0 + cb.k;
  if (plain) {
    for (let r = 0; r < n; r++) { let c = 0; while (c < n) { if (m.get(r, c)) { let e = c; while (e < n && m.get(r, e)) e++; ctx.fillRect((c + qz) * cell, (r + qz) * cell, (e - c) * cell, cell); c = e; } else c++; } }
    return;
  }
  ctx.beginPath();
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!m.get(r, c) || isEye(n, r, c) || inCenter(r, c)) continue;
    const x = (c + qz) * cell, y = (r + qz) * cell;
    if (S.shape === 'dot') { ctx.moveTo(x + cell, y + cell * 0.5); ctx.arc(x + cell * 0.5, y + cell * 0.5, cell * 0.5, 0, Math.PI * 2); }
    else if (S.shape === 'round') rrp(ctx, x, y, cell, cell, cell * 0.3);
    else ctx.rect(x, y, cell, cell);
  }
  ctx.fill();
  const [R1, R2, R3] = eyeR();
  [[0, 0], [0, n - 7], [n - 7, 0]].forEach(([r, c]) => {
    const x = (c + qz) * cell, y = (r + qz) * cell;
    ctx.beginPath(); rrp(ctx, x, y, 7 * cell, 7 * cell, R1 * cell); rrp(ctx, x + cell, y + cell, 5 * cell, 5 * cell, R2 * cell); ctx.fill('evenodd');
    ctx.beginPath(); rrp(ctx, x + 2 * cell, y + 2 * cell, 3 * cell, 3 * cell, R3 * cell); ctx.fill();
  });
  if (cb) {
    const x = (cb.c0 + qz) * cell, y = (cb.c0 + qz) * cell, s = cb.k * cell;
    ctx.fillStyle = bg || '#fffaf0'; ctx.beginPath(); rrp(ctx, x, y, s, s, cell * 0.8); ctx.fill();
    const pad = cell * 0.7, inner = s - 2 * pad;
    if (S.center === 'img' && centerImg) {
      const k = Math.min(inner / centerImg.width, inner / centerImg.height), w = centerImg.width * k, h = centerImg.height * k;
      ctx.drawImage(centerImg, x + (s - w) / 2, y + (s - h) / 2, w, h);
    } else if (ICONS[S.center]) {
      ctx.fillStyle = fg; const px = inner / 8;
      ICONS[S.center].forEach((row, yy) => { for (let xx = 0; xx < 8; xx++) if (row[xx] === '#') ctx.fillRect(Math.round((x + pad + xx * px) * 100) / 100, y + pad + yy * px, px + 0.5, px + 0.5); });
    }
  }
}

/* ---------- checagem de leitura (só quando há estilo) ---------- */
let chkT, chkId = 0, jsqrP = null;
function loadJsqr() { if (window.jsQR) return Promise.resolve(); if (!jsqrP) jsqrP = new Promise((ok, no) => { const s = mk('script', { src: 'jsqr.js' }); s.onload = ok; s.onerror = no; document.head.appendChild(s); }); return jsqrP; }
function scheduleCheck() {
  const box = $('#qrcheck'), styled = S.shape !== 'sq' || S.eyes !== 'sq' || centerBox0();
  clearTimeout(chkT);
  if (!styled || !cur) { box.textContent = ''; box.className = 'chk-s'; return; }
  box.textContent = 'TESTANDO A LEITURA...'; box.className = 'chk-s';
  const id = ++chkId;
  chkT = setTimeout(async () => {
    try {
      await loadJsqr();
      const total = cur.m.n + 2 * S.qz, cell = Math.max(4, Math.ceil(700 / total)), px = cell * total;
      const cv = mk('canvas'); cv.width = cv.height = px;
      paint(cv.getContext('2d'), cur.m, cell, S.qz, S.fg, S.transp ? '#ffffff' : S.bg);
      const d = cv.getContext('2d').getImageData(0, 0, px, px);
      const r = window.jsQR(d.data, px, px, { inversionAttempts: 'dontInvert' });
      if (id !== chkId) return;
      if (r && r.data === cur.text) { box.textContent = 'OK: LEITURA TESTADA'; box.className = 'chk-s ok'; }
      else { box.textContent = 'ATENCAO: NAO LEU NO TESTE. USE O CENTRO MENOR, PONTOS QUADRADOS OU CORES MAIS FORTES.'; box.className = 'chk-s bad'; }
    } catch (e) { if (id === chkId) { box.textContent = ''; } }
  }, 250);
}

/* ---------- downloads ---------- */
const slug = () => 'qrcode-' + S.type;
function saveBlob(blob, name) {
  const a = mk('a', { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function flash(btn, msg) {
  msg = noacc(msg);
  const o = btn.dataset.o || btn.textContent; btn.dataset.o = o; btn.textContent = msg;
  clearTimeout(btn._t); btn._t = setTimeout(() => btn.textContent = o, 1600);
}
function dlPng() {
  if (!cur) return;
  const total = cur.m.n + 2 * S.qz, cell = Math.max(1, Math.ceil(S.px / total)), px = cell * total;
  const cv = mk('canvas'); cv.width = px; cv.height = px;
  paint(cv.getContext('2d'), cur.m, cell, S.qz, S.fg, S.transp ? null : S.bg);
  cv.toBlob(b => { saveBlob(b, slug() + '-' + px + 'px.png'); flash($('#dl-png'), px + ' PX OK'); });
}
function svgText() {
  const m = cur.m, n = m.n, q = S.qz, total = n + 2 * q, cb = centerBox(n);
  const f = v => Math.round(v * 1000) / 1000;
  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return r <= 0 ? 'M' + f(x) + ' ' + f(y) + 'h' + f(w) + 'v' + f(h) + 'h' + f(-w) + 'z' : 'M' + f(x + r) + ' ' + f(y) + 'h' + f(w - 2 * r) + 'a' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(r) + ' ' + f(r) + 'v' + f(h - 2 * r) + 'a' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(-r) + ' ' + f(r) + 'h' + f(-(w - 2 * r)) + 'a' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(-r) + ' ' + f(-r) + 'v' + f(-(h - 2 * r)) + 'a' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(r) + ' ' + f(-r) + 'z'; };
  const inC = (r, c) => cb && r >= cb.c0 && r < cb.c0 + cb.k && c >= cb.c0 && c < cb.c0 + cb.k;
  let d = '', body = '';
  const plain = S.shape === 'sq' && S.eyes === 'sq' && !cb;
  if (plain) {
    for (let r = 0; r < n; r++) { let c = 0; while (c < n) { if (m.get(r, c)) { let e = c; while (e < n && m.get(r, e)) e++; d += 'M' + (c + q) + ' ' + (r + q) + 'h' + (e - c) + 'v1h-' + (e - c) + 'z'; c = e; } else c++; } }
  } else {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!m.get(r, c) || isEye(n, r, c) || inC(r, c)) continue;
      const x = c + q, y = r + q;
      if (S.shape === 'dot') d += 'M' + f(x + 1) + ' ' + f(y + 0.5) + 'a0.5 0.5 0 1 0 -1 0a0.5 0.5 0 1 0 1 0z';
      else if (S.shape === 'round') d += rr(x, y, 1, 1, 0.3);
      else d += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
    const [R1, R2, R3] = eyeR(); let e = '';
    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(([r, c]) => { const x = c + q, y = r + q; e += rr(x, y, 7, 7, R1) + rr(x + 1, y + 1, 5, 5, R2) + rr(x + 2, y + 2, 3, 3, R3); });
    body += '<path fill="' + S.fg + '" fill-rule="evenodd" d="' + e + '"/>';
  }
  let ctr = '';
  if (cb) {
    const x = cb.c0 + q, s = cb.k, pad = 0.7, inner = s - 2 * pad;
    ctr += '<path fill="' + (S.transp ? '#fffaf0' : S.bg) + '" d="' + rr(x, x, s, s, 0.8) + '"/>';
    if (S.center === 'img' && centerImg) {
      const k = Math.min(inner / centerImg.width, inner / centerImg.height), w = centerImg.width * k, h = centerImg.height * k;
      ctr += '<image x="' + f(x + (s - w) / 2) + '" y="' + f(x + (s - h) / 2) + '" width="' + f(w) + '" height="' + f(h) + '" href="' + centerImg.src + '"/>';
    } else if (ICONS[S.center]) {
      const px = inner / 8; let p = '';
      ICONS[S.center].forEach((row, yy) => { for (let xx = 0; xx < 8; xx++) if (row[xx] === '#') p += 'M' + f(x + pad + xx * px) + ' ' + f(x + pad + yy * px) + 'h' + f(px) + 'v' + f(px) + 'h' + f(-px) + 'z'; });
      ctr += '<path fill="' + S.fg + '" d="' + p + '"/>';
    }
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" width="' + total * 10 + '" height="' + total * 10 + '"' + (plain ? ' shape-rendering="crispEdges"' : '') + '>' +
    (S.transp ? '' : '<rect width="' + total + '" height="' + total + '" fill="' + S.bg + '"/>') + (d ? '<path fill="' + S.fg + '" d="' + d + '"/>' : '') + body + ctr + '</svg>\n';
}
function dlSvg() { if (!cur) return; saveBlob(new Blob([svgText()], { type: 'image/svg+xml' }), slug() + '.svg'); flash($('#dl-svg'), 'SVG OK'); }
async function copyText() {
  if (!cur) return;
  const b = $('#copy');
  try { await navigator.clipboard.writeText(cur.text); flash(b, 'COPIADO!'); }
  catch (e) { const ta = mk('textarea'); ta.value = cur.text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); flash(b, 'COPIADO!'); } catch (x) { flash(b, 'ERRO'); } ta.remove(); }
}

/* ---------- enviar a imagem (compartilhamento do aparelho / WhatsApp) ---------- */
function qrBlob() {
  return new Promise(res => {
    const total = cur.m.n + 2 * S.qz, cell = Math.max(1, Math.ceil(Math.max(S.px, 1024) / total)), px = cell * total;
    const cv = mk('canvas'); cv.width = px; cv.height = px;
    paint(cv.getContext('2d'), cur.m, cell, S.qz, S.fg, S.transp ? '#ffffff' : S.bg);
    cv.toBlob(res, 'image/png');
  });
}
async function shareImage(kind) {
  if (!cur) return;
  const btn = kind === 'poster' ? $('#wa-poster') : $('#wa');
  const blob = kind === 'poster' ? await new Promise(r => $('#poster').toBlob(r, 'image/png')) : await qrBlob();
  const name = (kind === 'poster' ? 'cartaz-' : 'qrcode-') + S.type + '.png';
  const file = new File([blob], name, { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: kind === 'poster' ? 'Cartaz com QR Code' : 'QR Code' });
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  /* sem compartilhamento de arquivo (PC): copia a imagem e abre o WhatsApp Web para colar */
  let copied = false;
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); copied = true; } catch (e) {}
  if (!copied) saveBlob(blob, name);
  window.open('https://web.whatsapp.com/', '_blank', 'noopener');
  flash(btn, copied ? 'COPIADA! COLE NA CONVERSA' : 'BAIXADA! ANEXE NA CONVERSA');
}

/* ---------- cartaz ---------- */
function wrapLines(ctx, text, maxW) {
  const words = text.split(/\s+/).filter(Boolean), lines = []; let line = '';
  words.forEach(w => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width <= maxW || !line) line = t; else { lines.push(line); line = w; } });
  if (line) lines.push(line);
  return lines;
}
let posterBusy = false, posterAgain = false;
async function drawPoster() {
  if (!$('#poster-d').open && !posterAgain) { if (!cur) return; }
  if (posterBusy) { posterAgain = true; return; }
  posterBusy = true;
  try {
    try { await Promise.all([document.fonts.load("40px 'Press Start 2P'"), document.fonts.load("40px 'Atkinson Hyperlegible Next'")]); } catch (e) {}
    const cv = $('#poster'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height, s = W / 62;
    const th = THEMES[S.theme] || THEMES[0];
    ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
    /* moldura pixel dupla */
    ctx.fillStyle = th.ac; ctx.fillRect(s, s, W - 2 * s, s * 0.6); ctx.fillRect(s, H - 1.6 * s, W - 2 * s, s * 0.6); ctx.fillRect(s, s, s * 0.6, H - 2 * s); ctx.fillRect(W - 1.6 * s, s, s * 0.6, H - 2 * s);
    ctx.fillStyle = th.fg; ctx.globalAlpha = 0.25; ctx.fillRect(2 * s, 2 * s, W - 4 * s, s * 0.25); ctx.fillRect(2 * s, H - 2.25 * s, W - 4 * s, s * 0.25); ctx.globalAlpha = 1;
    /* tira de paleta */
    const sw = (W - 6 * s) / 16;
    PAL.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(3 * s + i * sw, 3.2 * s, Math.ceil(sw), s * 0.8); });
    const P = S.poster[S.type] || {}, d = BYID[S.type].poster;
    const title = noacc((P.title != null ? P.title : d[0]).toUpperCase()).trim(), sub = (P.sub != null ? P.sub : d[1]).trim(), foot = (P.foot || '').trim();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    let y = 7 * s;
    /* título */
    let fs = 3.4 * s, lines = [];
    for (; fs >= 1.5 * s; fs -= 0.1 * s) { ctx.font = fs + "px 'Press Start 2P', monospace"; lines = wrapLines(ctx, title, W - 10 * s); if (lines.length <= 3 && lines.every(l => ctx.measureText(l).width <= W - 10 * s)) break; }
    lines.forEach(l => { y += fs * 1.2; ctx.fillStyle = th.sh; ctx.fillText(l, W / 2 + fs * 0.1, y + fs * 0.1); ctx.fillStyle = th.ac === th.bg ? th.fg : th.fg; ctx.fillText(l, W / 2, y); y += fs * 0.3; });
    y += s * 1.2;
    /* subtítulo */
    if (sub) { ctx.font = 3.2 * s + "px 'Atkinson Hyperlegible Next', sans-serif"; ctx.fillStyle = th.mut; wrapLines(ctx, sub, W - 10 * s).slice(0, 2).forEach(l => { y += 3 * s; ctx.fillText(l, W / 2, y); }); y += s * 1.5; }
    /* QR */
    if (cur) {
      const total = cur.m.n + 2 * Math.max(S.qz, 2), qz = Math.max(S.qz, 2);
      const maxQ = Math.min(W - 11 * s, H - y - 9 * s);
      const cell = Math.max(1, Math.floor(maxQ / total)), size = cell * total, pad = s * 0.9;
      const x0 = Math.round((W - size) / 2), y0 = Math.round(y + pad);
      ctx.fillStyle = '#000'; ctx.fillRect(x0 - pad + s * 0.6, y0 - pad + s * 0.6, size + 2 * pad, size + 2 * pad);
      ctx.fillStyle = th.ac; ctx.fillRect(x0 - pad, y0 - pad, size + 2 * pad, size + 2 * pad);
      const tmp = mk('canvas'); tmp.width = tmp.height = size;
      paint(tmp.getContext('2d'), cur.m, cell, qz, '#0e1230', '#f4ecd8');
      ctx.drawImage(tmp, x0, y0);
      y = y0 + size + pad;
    } else {
      ctx.fillStyle = th.mut; ctx.font = 1.4 * s + "px 'Press Start 2P', monospace"; ctx.fillText('PREENCHA OS DADOS', W / 2, y + 12 * s); y += 24 * s;
    }
    /* rodapé */
    ctx.fillStyle = th.fg; ctx.font = 1.5 * s + "px 'Press Start 2P', monospace";
    if (foot) { let ff = 1.5 * s; while (ff > 0.8 * s) { ctx.font = ff + "px 'Press Start 2P', monospace"; if (ctx.measureText(noacc(foot)).width <= W - 10 * s) break; ff -= 0.1 * s; } ctx.fillText(noacc(foot), W / 2, H - 6.5 * s); }
    ctx.fillStyle = th.mut; ctx.font = 2.8 * s + "px 'Atkinson Hyperlegible Next', sans-serif"; ctx.fillText('feito em qrcode.javaijafoi.dev', W / 2, H - 3.4 * s);
  } finally { posterBusy = false; if (posterAgain) { posterAgain = false; drawPoster(); } }
}
function dlPoster() { if (!cur) return; $('#poster').toBlob(b => { saveBlob(b, 'cartaz-' + S.type + '.png'); flash($('#dl-poster'), 'CARTAZ OK'); }); }
async function printPoster() {
  if (!cur) return;
  await drawPoster();
  const img = $('#printImg');
  img.onload = () => setTimeout(() => window.print(), 50);
  img.src = $('#poster').toDataURL('image/png');
}

/* ---------- início ---------- */
load();
const h = (location.hash || '').replace('#', '');
if (BYID[document.body.dataset.t]) S.type = document.body.dataset.t;
else if (BYID[h]) S.type = h;
buildStatic();
cityUI = setupCity();
fixCaps(document);
setScale();
window.addEventListener('resize', () => { setScale(); });
try { matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)').addEventListener('change', setScale); } catch (e) {}
window.addEventListener('hashchange', () => { const x = location.hash.replace('#', ''); if (BYID[x] && x !== S.type) setType(x); });
refreshOpts();
setType(S.type);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { drawPoster(); });
})();
