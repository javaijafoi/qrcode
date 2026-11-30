(function () {
'use strict';
const $ = s => document.querySelector(s);
const PAL = ['#0e1230','#1b2152','#2d3a8c','#4f6bed','#8ea2ff','#f4ecd8','#fffaf0','#c9bfa5','#6b6283','#3a2f5b','#2fbf71','#145c3a','#e5484d','#7a1f2e','#ffc233','#ff8a3d'];

/* ---------- escala inteira: texto e traços nítidos em qualquer escala do Windows ---------- */
function setScale() {
  const d = window.devicePixelRatio || 1, r = document.documentElement.style;
  const snap8 = css => Math.max(1, Math.round(css * d / 8)) * 8 / d;
  r.setProperty('--u', Math.max(1, Math.round(d)) / d + 'px');
  r.setProperty('--fv', Math.round(22 * d) / d + 'px');
  r.setProperty('--p-h1', snap8(24) + 'px');
  r.setProperty('--p-t', snap8(15) + 'px');
  r.setProperty('--p-b', snap8(14) + 'px');
  r.setProperty('--p-s', snap8(10) + 'px');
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
  texto: ['########', '........', '######..', '........', '########', '........', '####....', '........']
};
function iconSvg(name) {
  let p = '';
  ICONS[name].forEach((row, y) => { for (let x = 0; x < 8; x++) if (row[x] === '#') p += 'M' + x + ' ' + y + 'h1v1h-1z'; });
  return '<svg viewBox="0 0 8 8" aria-hidden="true"><path d="' + p + '"/></svg>';
}

/* ---------- tipos e campos ---------- */
const T = [
  { id: 'pix', name: 'PIX', desc: 'QR de Pix estático (BR Code). Funciona em qualquer banco. Deixe o valor em branco para quem paga digitar.', poster: ['PAGUE COM PIX', 'Aponte a câmera ou o app do banco'],
    f: [
      { k: 'key', l: 'CHAVE PIX', ph: 'CPF, CNPJ, e-mail, celular ou chave aleatória', t: 'text' },
      { k: 'name', l: 'NOME DE QUEM RECEBE', ph: 'Maria da Silva', t: 'text', max: 25, help: 'Até 25 letras, sem acento.' },
      { k: 'city', l: 'CIDADE', ph: 'São Paulo', t: 'text', max: 15 },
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
const S = { type: 'pix', vals: {}, fg: '#0e1230', bg: '#f4ecd8', transp: false, ec: 'M', px: 1024, qz: 4, theme: 0, poster: {} };
const KEY = 'pq.v1';
function load() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(S, o); } catch (e) {}
  if (!BYID[S.type]) S.type = 'pix';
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
  $('#transp').addEventListener('change', e => { S.transp = e.target.checked; save(); draw(); });
  ['title', 'sub', 'foot'].forEach(k => $('#p-' + k).addEventListener('input', e => { (S.poster[S.type] = S.poster[S.type] || {})[k] = e.target.value; save(); drawPoster(); }));
  $('#dl-png').addEventListener('click', dlPng);
  $('#dl-svg').addEventListener('click', dlSvg);
  $('#copy').addEventListener('click', copyText);
  $('#wa').addEventListener('click', () => shareImage('qr'));
  $('#wa-poster').addEventListener('click', () => shareImage('poster'));
  $('#help-b').addEventListener('click', () => { const h = $('#help'), o = h.hidden; h.hidden = !o; $('#help-b').setAttribute('aria-expanded', String(o)); });
  $('#reset').addEventListener('click', () => { Object.assign(S, { fg: '#0e1230', bg: '#f4ecd8', transp: false, ec: 'M', px: 1024, qz: 4 }); refreshOpts(); save(); draw(); });
  $('#dl-poster').addEventListener('click', dlPoster);
  $('#print').addEventListener('click', printPoster);
  $('#fab').addEventListener('click', () => $('#h-qr').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  $('#poster-d').addEventListener('toggle', () => { if ($('#poster-d').open) drawPoster(); });
}

function refreshOpts() {
  document.querySelectorAll('.sw').forEach(b => { const k = b.parentNode.id === 'sw-fg' ? 'fg' : 'bg'; b.setAttribute('aria-pressed', String(S[k].toLowerCase() === b.dataset.c)); });
  [['#ec', 'ec'], ['#px', 'px'], ['#qz', 'qz']].forEach(([h, k]) => document.querySelectorAll(h + ' button').forEach(b => b.setAttribute('aria-pressed', String(String(S[k]) === b.dataset.v))));
  document.querySelectorAll('.th').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === S.theme)));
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
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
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
    try { cur = { text: res.text, note: res.note || '', m: matrix(res.text, S.ec) }; }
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
  drawPoster();
}

function paint(ctx, m, cell, qz, fg, bg) {
  const total = m.n + 2 * qz;
  ctx.clearRect(0, 0, total * cell, total * cell);
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, total * cell, total * cell); }
  ctx.fillStyle = fg;
  for (let r = 0; r < m.n; r++) {
    let c = 0;
    while (c < m.n) {
      if (m.get(r, c)) { let e = c; while (e < m.n && m.get(r, e)) e++; ctx.fillRect((c + qz) * cell, (r + qz) * cell, (e - c) * cell, cell); c = e; } else c++;
    }
  }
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
  const m = cur.m, q = S.qz, total = m.n + 2 * q;
  let d = '';
  for (let r = 0; r < m.n; r++) { let c = 0; while (c < m.n) { if (m.get(r, c)) { let e = c; while (e < m.n && m.get(r, e)) e++; d += 'M' + (c + q) + ' ' + (r + q) + 'h' + (e - c) + 'v1h-' + (e - c) + 'z'; c = e; } else c++; } }
  return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" width="' + total * 10 + '" height="' + total * 10 + '" shape-rendering="crispEdges">' +
    (S.transp ? '' : '<rect width="' + total + '" height="' + total + '" fill="' + S.bg + '"/>') + '<path fill="' + S.fg + '" d="' + d + '"/></svg>\n';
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
    try { await Promise.all([document.fonts.load("40px 'Press Start 2P'"), document.fonts.load("40px 'VT323'")]); } catch (e) {}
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
    if (sub) { ctx.font = 3.4 * s + "px 'VT323', monospace"; ctx.fillStyle = th.mut; wrapLines(ctx, sub, W - 10 * s).slice(0, 2).forEach(l => { y += 3 * s; ctx.fillText(l, W / 2, y); }); y += s * 1.5; }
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
    ctx.fillStyle = th.mut; ctx.font = 3 * s + "px 'VT323', monospace"; ctx.fillText('feito em qrcode.javaijafoi.dev', W / 2, H - 3.4 * s);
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
if (BYID[h]) S.type = h;
buildStatic();
fixCaps(document);
setScale();
window.addEventListener('resize', () => { setScale(); });
try { matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)').addEventListener('change', setScale); } catch (e) {}
window.addEventListener('hashchange', () => { const x = location.hash.replace('#', ''); if (BYID[x] && x !== S.type) setType(x); });
refreshOpts();
setType(S.type);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { drawPoster(); });
})();
