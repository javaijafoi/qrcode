// Gera uma página estática e indexável por tipo de QR (/<slug>/index.html) a partir do index.html.
// Uso: node tools/gerar-paginas.js   (rode de novo ao mudar o index.html ou os textos abaixo)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const SITE = 'https://qrcode.javaijafoi.dev';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const PAGES = [
  { slug: 'qr-code-pix', tab: 'pix', nome: 'QR Code Pix', title: 'QR Code Pix grátis: gere com valor e chave',
    desc: 'Gere um QR Code de Pix (BR Code estático) com sua chave e valor opcional. Funciona em qualquer banco, sem cadastro, no navegador. Imprima um cartaz.',
    lead: ['Informe a chave Pix (CPF, CNPJ, e-mail, celular ou chave aleatória), o nome de quem recebe e, se quiser, o valor e uma mensagem. O QR gerado é um BR Code estático, com CRC16, e funciona em qualquer banco.', 'Deixe o valor em branco para quem paga digitar. Baixe em PNG ou SVG ou monte um cartaz "PAGUE COM PIX" para o balcão.'],
    faq: [['O QR de Pix expira?', 'Não. O QR é estático: o conteúdo fica gravado na imagem e não depende de serviço nenhum.'], ['Este site processa pagamentos?', 'Não. Ele só gera o BR Code para a chave que você informar. Confira o nome do recebedor no app do banco antes de usar.']] },
  { slug: 'qr-code-whatsapp', tab: 'whatsapp', nome: 'QR Code WhatsApp', title: 'QR Code de WhatsApp com mensagem pronta (grátis)',
    desc: 'Crie um QR Code que abre uma conversa no WhatsApp, com a mensagem pronta se você quiser. Grátis, sem cadastro, no navegador. Baixe em PNG ou SVG.',
    lead: ['Digite o número com DDD (sem +55 o app assume Brasil) e, se quiser, uma mensagem pronta. Quem ler o QR abre a conversa no WhatsApp.', 'Baixe o QR em PNG ou SVG, envie pelo WhatsApp ou imprima um cartaz "CHAME NO WHATSAPP".'],
    faq: [['O QR de WhatsApp expira?', 'Não. O QR é estático e não depende de serviço nenhum.'], ['Meus dados são enviados para algum servidor?', 'Não. Nada é enviado a servidor. Os últimos dados ficam só no seu aparelho.']] },
  { slug: 'qr-code-link', tab: 'link', nome: 'QR Code de link', title: 'QR Code de link ou site grátis, sem expirar',
    desc: 'Transforme qualquer link (site, cardápio, formulário) em QR Code grátis, que não expira. Personalize as cores, baixe em PNG ou SVG e imprima.',
    lead: ['Cole o endereço de um site, cardápio, formulário ou qualquer página (o https:// é adicionado sozinho) e baixe o QR em PNG ou SVG.', 'Dá para trocar a cor dos pontos e dos olhos, pôr um desenho no centro e imprimir um cartaz "ACESSE AGORA".'],
    faq: [['O QR de link expira?', 'Não. O QR é estático: o endereço fica gravado na imagem e não depende de serviço nenhum.'], ['Posso trocar as cores?', 'Sim. Use fundo claro e QR escuro. O app avisa quando o contraste é baixo ou o QR fica invertido.']] },
  { slug: 'qr-code-vcard', tab: 'contato', nome: 'QR Code de contato (vCard)', title: 'QR Code de contato vCard para empresa e cartão',
    desc: 'Crie um QR Code de cartão de contato (vCard): quem ler salva nome, telefone, e-mail e site direto na agenda. Grátis, no navegador. PNG ou SVG.',
    lead: ['Preencha empresa, nome, cargo, telefone, celular, e-mail, site e endereço. Quem ler o QR salva o contato direto na agenda do celular.', 'Bom para cartão de visita, fachada e balcão. Baixe em PNG ou SVG ou imprima um cartaz "SALVE NOSSO CONTATO".'],
    faq: [['O que é vCard?', 'É o formato padrão de cartão de contato. O celular reconhece e oferece salvar o contato na agenda.'], ['Meus dados são enviados para algum servidor?', 'Não. Nada é enviado a servidor. Os últimos dados ficam só no seu aparelho.']] },
  { slug: 'qr-code-wifi', tab: 'wifi', nome: 'QR Code de Wi-Fi', title: 'QR Code de Wi-Fi: conecte sem digitar a senha',
    desc: 'Gere um QR Code de Wi-Fi para quem ler entrar na rede sem digitar a senha. Para casa, escritório e comércio. Grátis, no navegador, sem cadastro.',
    lead: ['Informe o nome da rede (SSID), o tipo de segurança (WPA, WEP ou sem senha) e a senha. Quem ler o QR entra na rede sem digitar nada.', 'Bom para casa, escritório e comércio. Imprima um cartaz "WI-FI GRÁTIS" ou baixe em PNG ou SVG.'],
    faq: [['A senha do Wi-Fi vai para algum servidor?', 'Não. Nada é enviado a servidor: o QR é gerado no seu navegador.'], ['Funciona com rede oculta?', 'Sim, há uma opção para marcar rede oculta.']] },
  { slug: 'qr-code-email', tab: 'email', nome: 'QR Code de e-mail', title: 'QR Code de e-mail com assunto e texto prontos',
    desc: 'Crie um QR Code que abre o app de e-mail com destinatário, assunto e texto preenchidos. Grátis, sem cadastro, no navegador. Baixe em PNG ou SVG.',
    lead: ['Informe o destinatário, o assunto e o texto. Quem ler o QR abre o app de e-mail com tudo preenchido.', 'Baixe em PNG ou SVG ou imprima um cartaz "ENVIE UM E-MAIL".'],
    faq: [['O QR de e-mail expira?', 'Não. O QR é estático e não depende de serviço nenhum.']] },
  { slug: 'qr-code-sms', tab: 'sms', nome: 'QR Code de SMS', title: 'QR Code de SMS com número e mensagem prontos',
    desc: 'Crie um QR Code que abre o app de mensagens com o número e o texto prontos. Grátis, no navegador, sem cadastro. Baixe em PNG ou SVG.',
    lead: ['Informe o número e o texto. Quem ler o QR abre o app de mensagens com tudo pronto para enviar.', 'Baixe em PNG ou SVG ou imprima um cartaz.'],
    faq: [['O QR de SMS expira?', 'Não. O QR é estático e não depende de serviço nenhum.']] },
  { slug: 'qr-code-telefone', tab: 'tel', nome: 'QR Code de telefone', title: 'QR Code de telefone: ligue só de apontar a câmera',
    desc: 'Crie um QR Code que começa uma ligação para o número informado. Grátis, no navegador, sem cadastro. Baixe em PNG ou SVG ou imprima um cartaz.',
    lead: ['Informe o número. Quem ler o QR começa uma ligação para ele.', 'Baixe em PNG ou SVG ou imprima um cartaz.'],
    faq: [['O QR de telefone expira?', 'Não. O QR é estático e não depende de serviço nenhum.']] },
  { slug: 'qr-code-localizacao', tab: 'local', nome: 'QR Code de localização', title: 'QR Code de localização: abre o mapa no endereço',
    desc: 'Crie um QR Code que abre o mapa num endereço ou em coordenadas. Cole "-23.5505, -46.6333" ou digite o endereço. Grátis, no navegador.',
    lead: ['Digite um endereço ou cole as coordenadas (por exemplo "-23.5505, -46.6333"). Quem ler o QR abre o mapa no local.', 'Bom para eventos, lojas e pontos de encontro. Baixe em PNG ou SVG.'],
    faq: [['O QR de localização expira?', 'Não. O QR é estático e não depende de serviço nenhum.']] },
  { slug: 'qr-code-evento', tab: 'evento', nome: 'QR Code de evento', title: 'QR Code de evento: adicionar à agenda do celular',
    desc: 'Crie um QR Code de evento: quem ler adiciona o compromisso à agenda do celular. Grátis, no navegador, sem cadastro. Baixe em PNG ou SVG.',
    lead: ['Informe título, início, fim (opcional) e local. Quem ler o QR adiciona o evento à agenda do celular.', 'Bom para convites e cartazes. Baixe em PNG ou SVG ou imprima um cartaz.'],
    faq: [['O QR de evento expira?', 'Não. O QR é estático e não depende de serviço nenhum.']] },
  { slug: 'qr-code-redes-sociais', tab: 'perfil', nome: 'QR Code de redes sociais', title: 'QR Code de perfil: Instagram, TikTok, YouTube e mais',
    desc: 'Crie um QR Code que leva direto ao seu perfil no Instagram, TikTok, YouTube e outras redes. Grátis, no navegador, sem cadastro. PNG ou SVG.',
    lead: ['Escolha a rede e informe o seu usuário. Quem ler o QR vai direto ao seu perfil.', 'Baixe em PNG ou SVG ou imprima um cartaz.'],
    faq: [['O QR de perfil expira?', 'Não. O QR é estático e não depende de serviço nenhum.']] },
  { slug: 'qr-code-texto', tab: 'texto', nome: 'QR Code de texto', title: 'QR Code de texto livre grátis',
    desc: 'Crie um QR Code com qualquer texto livre: quem ler vê o texto na tela. Grátis, no navegador, sem cadastro. Baixe em PNG ou SVG.',
    lead: ['Digite qualquer texto. Quem ler o QR vê o texto na tela do celular.', 'Baixe em PNG ou SVG ou imprima um cartaz.'],
    faq: [['O QR de texto expira?', 'Não. O QR é estático: o texto fica gravado na imagem.']] },
];

let src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ld = JSON.parse(src.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
const app = ld['@graph'].find((x) => x['@type'] === 'WebApplication');
const SR = '.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
if (!src.includes('.sr-only')) src = src.replace('<style>', '<style>\n' + SR);
const nav = '<nav class="about card" aria-label="Tipos de QR Code"><p><b>Tipos de QR Code:</b> ' + PAGES.map((p) => `<a href="/${p.slug}/">${p.nome}</a>`).join(' · ') + '</p></nav>\n';
if (!src.includes('aria-label="Tipos de QR Code"')) src = src.replace('</main>', nav + '</main>');
if (!src.includes('<base href="/">')) src = src.replace('<head>', '<head>\n<base href="/">');
fs.writeFileSync(path.join(root, 'index.html'), src);

for (const p of PAGES) {
  let h = src;
  const url = `${SITE}/${p.slug}/`;
  const set = (re, v) => { if (!re.test(h)) throw new Error('sem ' + re); h = h.replace(re, v); };
  set(/<title>.*?<\/title>/, `<title>${esc(p.title)} | Pico QR</title>`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`);
  set(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`);
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`);
  set(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(p.title)}">`);
  set(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(p.desc)}">`);
  set(/<h1>PICO QR <small>QR\.p16<\/small>.*?<\/h1>/, `<h1>PICO QR <small>QR.p16</small><span class="sr-only"> · ${esc(p.title)}</span></h1>`);
  set(/<body>/, `<body data-t="${p.tab}">`);
  const graph = [
    Object.assign({}, app, { '@id': url + '#app', url, name: p.title, description: p.desc, featureList: undefined, isPartOf: { '@id': SITE + '/#app' } }),
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Pico QR', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: p.nome, item: url }] },
    { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  set(/<script type="application\/ld\+json">.*?<\/script>/s, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`);
  const block = `<section class="card about" aria-labelledby="seo-h"><h2 id="seo-h">${esc(p.nome.toUpperCase())}</h2>\n${p.lead.map((t) => `<p>${esc(t)}</p>`).join('\n')}\n<h3>PERGUNTAS</h3>\n<ul>\n${p.faq.map(([q, a]) => `<li><b>${esc(q)}</b> ${esc(a)}</li>`).join('\n')}\n</ul>\n<p>Outros tipos: ${PAGES.filter((x) => x !== p).map((x) => `<a href="/${x.slug}/">${x.nome}</a>`).join(' · ')}.</p></section>\n`;
  set(/<section class="card about" aria-labelledby="h-sobre">/, block + '<section class="card about" aria-labelledby="h-sobre">');
  fs.mkdirSync(path.join(root, p.slug), { recursive: true });
  fs.writeFileSync(path.join(root, p.slug, 'index.html'), h);
}
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + [['/', '1.0'], ...PAGES.map((p) => ['/' + p.slug + '/', '0.8'])].map(([u, pr]) => `<url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`).join('\n') + '\n</urlset>\n');
console.log(PAGES.length + ' páginas geradas');
