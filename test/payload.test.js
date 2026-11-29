const assert = require('assert');
const P = require('../payload.js');
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
t('crc16 padrão', () => assert.strictEqual(P.crc16('123456789'), '29B1'));
t('pix com valor e crc', () => {
  const p = P.build('pix', { key: '11144477735', name: 'João da Silva', city: 'São Paulo', amount: '12,50' }).text;
  assert(p.startsWith('000201'));
  assert(p.includes('540512.50'));
  assert.strictEqual(P.crc16(p.slice(0, -4)), p.slice(-4));
});
t('pix chave inválida', () => assert.throws(() => P.build('pix', { key: '123' })));
t('whatsapp', () => assert.strictEqual(P.build('whatsapp', { phone: '(11) 91234-5678', msg: 'Olá! Tudo bem?' }).text, 'https://wa.me/5511912345678?text=Ol%C3%A1!%20Tudo%20bem%3F'));
t('whatsapp com DDI', () => assert.strictEqual(P.build('whatsapp', { phone: '+351 912 345 678' }).text, 'https://wa.me/351912345678'));
t('link sem https', () => assert.strictEqual(P.build('link', { url: 'javaijafoi.dev' }).text, 'https://javaijafoi.dev'));
t('wifi escapa', () => assert.strictEqual(P.build('wifi', { ssid: 'Casa;1', pass: 'a:b', sec: 'WPA' }).text, 'WIFI:T:WPA;S:Casa\\;1;P:a\\:b;;'));
t('wifi aberta', () => assert.strictEqual(P.build('wifi', { ssid: 'Bar', sec: 'nopass' }).text, 'WIFI:T:nopass;S:Bar;;'));
t('vcard', () => { const x = P.build('contato', { name: 'Ana Souza', org: 'Padaria; Pão', phone: '11 3333-4444', email: 'a@b.com' }).text; assert(x.includes('FN:Ana Souza') && x.includes('ORG:Padaria\; Pão') && x.includes('TEL;TYPE=WORK,VOICE:+551133334444')); });
t('email', () => assert.strictEqual(P.build('email', { to: 'a@b.com', subject: 'Oi', body: 'x y' }).text, 'mailto:a@b.com?subject=Oi&body=x%20y'));
t('sms/tel', () => { assert.strictEqual(P.build('sms', { phone: '11912345678', msg: 'oi' }).text, 'sms:+5511912345678?body=oi'); assert.strictEqual(P.build('tel', { phone: '1133334444' }).text, 'tel:+551133334444'); });
t('local coords e busca', () => {
  assert.strictEqual(P.build('local', { place: '-23.55, -46.63' }).text, 'https://www.google.com/maps?q=-23.55,-46.63');
  assert(P.build('local', { place: 'Av. Paulista, 1000' }).text.includes('query=Av.%20Paulista%2C%201000'));
});
t('evento', () => { const x = P.build('evento', { title: 'Festa', start: '2026-12-24T20:30', end: '2026-12-25T02:00' }).text; assert(x.includes('DTSTART:20261224T203000') && x.includes('DTEND:20261225T020000')); });
t('perfil', () => assert.strictEqual(P.build('perfil', { rede: 'instagram', user: '@peter' }).text, 'https://instagram.com/peter'));
t('parseMoney', () => { assert.strictEqual(P.parseMoney('1.234,56'), 123456); assert.strictEqual(P.parseMoney('R$ 10'), 1000); assert.strictEqual(P.parseMoney(''), 0); });
console.log(n + ' testes');
