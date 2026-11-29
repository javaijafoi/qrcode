/* Pico QR: montagem do texto de cada tipo de QR Code (sem DOM). */
(function (root) {
  'use strict';

  /* ---------- Pix (BR Code estático, EMV QRCPS-MPM) ---------- */
  function crc16(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
  function ascii(s, max) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
      .replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  }
  function cpfOk(d) {
    if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
    for (let t = 9; t < 11; t++) {
      let s = 0;
      for (let i = 0; i < t; i++) s += +d[i] * (t + 1 - i);
      if (((s * 10) % 11) % 10 !== +d[t]) return false;
    }
    return true;
  }
  /* chave Pix: CPF/CNPJ (só dígitos), celular (+55...), e-mail (minúsculo), aleatória (uuid) */
  function normalizeKey(raw) {
    const k = String(raw || '').trim();
    if (!k) return { ok: false, key: '', type: '' };
    if (k.includes('@')) return { ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k), key: k.toLowerCase(), type: 'e-mail' };
    if (/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(k)) {
      const h = k.replace(/-/g, '').toLowerCase();
      return { ok: true, key: [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-'), type: 'aleatória' };
    }
    if (/^\+/.test(k)) { const d = k.replace(/\D/g, ''); return { ok: d.length >= 12 && d.length <= 13, key: '+' + d, type: 'celular' }; }
    const d = k.replace(/\D/g, '');
    if (d.length === 14) return { ok: true, key: d, type: 'CNPJ' };
    if (d.length === 11) {
      if (cpfOk(d)) return { ok: true, key: d, type: 'CPF' };
      if (/^[1-9]{2}9\d{8}$/.test(d)) return { ok: true, key: '+55' + d, type: 'celular' };
      return { ok: false, key: d, type: 'CPF' };
    }
    if (d.length === 10 || d.length === 12 || d.length === 13) {
      if (d.length >= 12 && d.startsWith('55')) return { ok: true, key: '+' + d, type: 'celular' };
      if (d.length === 10) return { ok: true, key: '+55' + d, type: 'celular' };
    }
    return { ok: false, key: d, type: '' };
  }
  function pixPayload(o) {
    const nk = normalizeKey(o.key);
    if (!nk.ok) throw new Error('Chave Pix inválida');
    let mai = tlv('00', 'br.gov.bcb.pix') + tlv('01', nk.key);
    const desc = ascii(o.desc, 40);
    if (desc && mai.length + 4 + desc.length <= 99) mai += tlv('02', desc);
    const name = ascii(o.name, 25) || 'RECEBEDOR';
    const city = ascii(o.city, 15) || 'SAO PAULO';
    const txid = String(o.txid || '***').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***';
    let p = tlv('00', '01') + tlv('01', '11') + tlv('26', mai) + tlv('52', '0000') + tlv('53', '986');
    if (o.amount > 0) p += tlv('54', (o.amount / 100).toFixed(2));
    p += tlv('58', 'BR') + tlv('59', name) + tlv('60', city) + tlv('62', tlv('05', txid));
    p += '6304';
    return p + crc16(p);
  }

  /* "12,50" "12.50" "1.234,56" "R$ 10" -> centavos (ou 0) */
  function parseMoney(s) {
    let t = String(s || '').replace(/[^\d.,]/g, '');
    if (!t) return 0;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    const n = Math.round(parseFloat(t) * 100);
    return isFinite(n) && n > 0 ? n : 0;
  }

  /* ---------- telefones e textos ---------- */
  /* só dígitos; sem DDI e com 10/11 dígitos assume Brasil (55) */
  function phoneDigits(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (String(raw || '').trim().startsWith('+')) return d;
    d = d.replace(/^0+/, '');
    if (d.length === 10 || d.length === 11) d = '55' + d;
    return d;
  }
  const phoneOk = d => d.length >= 10 && d.length <= 15;
  const enc = encodeURIComponent;

  function vEsc(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\;').replace(/,/g, '\\,'); }
  function wEsc(s) { return String(s || '').replace(/([\;,:"])/g, '\\$1'); }

  function fixUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) return u;
    if (/^(mailto|tel|sms|geo):/i.test(u)) return u;
    return 'https://' + u;
  }

  const SOCIAL = {
    instagram: ['Instagram', u => 'https://instagram.com/' + u],
    tiktok: ['TikTok', u => 'https://tiktok.com/@' + u],
    x: ['X (Twitter)', u => 'https://x.com/' + u],
    youtube: ['YouTube', u => 'https://youtube.com/@' + u],
    linkedin: ['LinkedIn', u => 'https://linkedin.com/in/' + u],
    facebook: ['Facebook', u => 'https://facebook.com/' + u],
    telegram: ['Telegram', u => 'https://t.me/' + u],
    github: ['GitHub', u => 'https://github.com/' + u]
  };

  function icsDate(v, allDay) {
    // v = "2026-12-24T20:30" (datetime-local) ou "2026-12-24"
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
    if (!m) return '';
    return allDay ? m[1] + m[2] + m[3] : m[1] + m[2] + m[3] + 'T' + (m[4] || '00') + (m[5] || '00') + '00';
  }
  function icsEsc(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\;').replace(/,/g, '\\,'); }

  /* ---------- tipos ---------- */
  /* build(valores) -> { text, note? } ou lança Error com mensagem em português */
  const TYPES = {
    pix: function (v) {
      const nk = normalizeKey(v.key);
      if (!String(v.key || '').trim()) throw new Error('Informe a chave Pix.');
      if (!nk.ok) throw new Error('Chave Pix inválida. Use CPF, CNPJ, e-mail, celular com DDD ou chave aleatória.');
      const amount = parseMoney(v.amount);
      return { text: pixPayload({ key: v.key, name: v.name, city: v.city, amount, desc: v.desc }), note: 'Chave ' + nk.type + (amount ? ' · R$ ' + (amount / 100).toFixed(2).replace('.', ',') : ' · valor livre') };
    },
    whatsapp: function (v) {
      const d = phoneDigits(v.phone);
      if (!String(v.phone || '').trim()) throw new Error('Informe o número do WhatsApp.');
      if (!phoneOk(d)) throw new Error('Número inválido. Use DDD + número, ex.: 11 91234-5678.');
      const msg = String(v.msg || '').trim();
      return { text: 'https://wa.me/' + d + (msg ? '?text=' + enc(msg) : ''), note: '+' + d };
    },
    link: function (v) {
      const u = fixUrl(v.url);
      if (!u) throw new Error('Informe o endereço do link.');
      if (/^https?:\/\//i.test(u) && !/^https?:\/\/[^\s/]+\.[^\s/]{2,}/i.test(u) && !/^https?:\/\/localhost/i.test(u)) throw new Error('Esse endereço não parece válido.');
      return { text: u };
    },
    perfil: function (v) {
      const s = SOCIAL[v.rede] || SOCIAL.instagram;
      let u = String(v.user || '').trim();
      if (!u) throw new Error('Informe o usuário.');
      if (/^https?:\/\//i.test(u)) return { text: u };
      u = u.replace(/^@/, '').replace(/\s+/g, '');
      if (!/^[\w.\-]+$/.test(u)) throw new Error('Usuário inválido.');
      return { text: s[1](u), note: s[0] };
    },
    contato: function (v) {
      const name = String(v.name || '').trim(), org = String(v.org || '').trim();
      if (!name && !org) throw new Error('Informe o nome ou a empresa.');
      const L = ['BEGIN:VCARD', 'VERSION:3.0'];
      const parts = name.split(/\s+/);
      const last = parts.length > 1 ? parts.pop() : '';
      L.push('N:' + vEsc(last) + ';' + vEsc(parts.join(' ')) + ';;;');
      L.push('FN:' + vEsc(name || org));
      if (org) L.push('ORG:' + vEsc(org));
      if (v.title) L.push('TITLE:' + vEsc(v.title));
      if (v.phone) L.push('TEL;TYPE=WORK,VOICE:' + (/^\s*\+/.test(v.phone) ? '+' + phoneDigits(v.phone) : '+' + phoneDigits(v.phone)));
      if (v.cell) L.push('TEL;TYPE=CELL:+' + phoneDigits(v.cell));
      if (v.email) L.push('EMAIL;TYPE=INTERNET:' + vEsc(v.email));
      if (v.url) L.push('URL:' + fixUrl(v.url));
      if (v.addr) L.push('ADR;TYPE=WORK:;;' + vEsc(v.addr) + ';;;;');
      if (v.note) L.push('NOTE:' + vEsc(v.note));
      L.push('END:VCARD');
      return { text: L.join('\r\n'), note: 'Cartão de contato (vCard)' };
    },
    wifi: function (v) {
      const ssid = String(v.ssid || '');
      if (!ssid) throw new Error('Informe o nome da rede (SSID).');
      const sec = v.sec || 'WPA';
      if (sec !== 'nopass' && !v.pass) throw new Error('Informe a senha ou escolha "Sem senha".');
      return { text: 'WIFI:T:' + sec + ';S:' + wEsc(ssid) + ';' + (sec === 'nopass' ? '' : 'P:' + wEsc(v.pass) + ';') + (v.hidden ? 'H:true;' : '') + ';', note: 'Rede ' + ssid };
    },
    email: function (v) {
      const to = String(v.to || '').trim();
      if (!to) throw new Error('Informe o e-mail.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error('E-mail inválido.');
      const q = [];
      if (v.subject) q.push('subject=' + enc(v.subject));
      if (v.body) q.push('body=' + enc(v.body));
      return { text: 'mailto:' + to + (q.length ? '?' + q.join('&') : '') };
    },
    sms: function (v) {
      const d = phoneDigits(v.phone);
      if (!String(v.phone || '').trim()) throw new Error('Informe o número.');
      if (!phoneOk(d)) throw new Error('Número inválido.');
      return { text: 'sms:+' + d + (v.msg ? '?body=' + enc(v.msg) : ''), note: '+' + d };
    },
    tel: function (v) {
      const d = phoneDigits(v.phone);
      if (!String(v.phone || '').trim()) throw new Error('Informe o telefone.');
      if (!phoneOk(d)) throw new Error('Telefone inválido.');
      return { text: 'tel:+' + d, note: '+' + d };
    },
    local: function (v) {
      const q = String(v.place || '').trim();
      if (!q) throw new Error('Informe um endereço ou coordenadas.');
      const m = q.match(/^\s*(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*$/);
      if (m) {
        const la = parseFloat(m[1].replace(',', '.')), lo = parseFloat(m[2].replace(',', '.'));
        if (Math.abs(la) > 90 || Math.abs(lo) > 180) throw new Error('Coordenadas fora do limite.');
        return { text: v.fmt === 'geo' ? 'geo:' + la + ',' + lo : 'https://www.google.com/maps?q=' + la + ',' + lo, note: la + ', ' + lo };
      }
      return { text: 'https://www.google.com/maps/search/?api=1&query=' + enc(q), note: q };
    },
    evento: function (v) {
      if (!String(v.title || '').trim()) throw new Error('Informe o título do evento.');
      const allDay = !!v.allday;
      const s = icsDate(v.start, allDay);
      if (!s) throw new Error('Informe a data de início.');
      let e = icsDate(v.end, allDay);
      if (!e) e = s;
      if (e < s) throw new Error('O fim não pode ser antes do início.');
      const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'SUMMARY:' + icsEsc(v.title)];
      L.push(allDay ? 'DTSTART;VALUE=DATE:' + s : 'DTSTART:' + s);
      L.push(allDay ? 'DTEND;VALUE=DATE:' + e : 'DTEND:' + e);
      if (v.place) L.push('LOCATION:' + icsEsc(v.place));
      if (v.desc) L.push('DESCRIPTION:' + icsEsc(v.desc));
      L.push('END:VEVENT', 'END:VCALENDAR');
      return { text: L.join('\r\n'), note: 'Evento (iCalendar)' };
    },
    texto: function (v) {
      if (!String(v.text || '').trim()) throw new Error('Digite o texto.');
      return { text: String(v.text) };
    }
  };

  const api = { crc16, ascii, cpfOk, normalizeKey, pixPayload, parseMoney, phoneDigits, fixUrl, SOCIAL, TYPES, build: (t, v) => TYPES[t](v) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PQ = api;
})(typeof self !== 'undefined' ? self : this);
