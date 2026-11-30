# Pico QR — gerador de QR Code (PICO-16)

Gerador de QR Code de um arquivo só, 100% no navegador. No ar em **https://qrcode.javaijafoi.dev**.

## O que gera
Pix (BR Code com CRC16, valor opcional), WhatsApp (wa.me com mensagem), Empresa (vCard), Link, Wi-Fi, E-mail, SMS, Telefone, Local (endereço ou coordenadas), Evento (iCalendar), Redes sociais e Texto.

## Recursos
- Download em **PNG** (512 a 4096 px, módulos em escala inteira) e **SVG** vetorial.
- **Cartaz A4** com título, subtítulo, QR grande e 6 temas; baixa em PNG ou imprime.
- **Cidade do Pix**: no Avançado, busca única "Cidade - UF" (municípios do IBGE embutidos em `cidades.js`); o Pix recebe só a cidade normalizada (maiúsculas, sem acento, até 15 letras).
- **Estilo** (menu fechado): pontos quadrados, redondos ou bolinha; olhos quadrados ou redondos; desenho no centro (coração, estrela, raio, rosto, Pix) ou sua própria foto. Com centro o app usa correção H e **testa a leitura** (jsQR) antes de você baixar.
- Botão de dado: cores aleatórias com contraste garantido.
- Menu **Avançado** recolhido (cores, correção de erro, tamanho, margem) com ajuda e botão de restaurar padrão.
- **Enviar no WhatsApp**: compartilha a imagem do QR (ou do cartaz) pelo celular; no PC copia a imagem e abre o WhatsApp Web.
- Cores da paleta **PICO-16** (16 cores, as mesmas do Pico Quiz), fundo transparente, correção de erro L/M/Q/H, margem, aviso de contraste.
- Texto e traços nítidos em qualquer escala do Windows (`devicePixelRatio` inteiro).
- Sem servidor e sem cadastro; os últimos dados ficam no `localStorage`.

## Arquivos
- `index.html`: interface e estilo.
- `app.js`: formulários, QR, PNG/SVG e cartaz.
- `payload.js`: monta o texto de cada tipo (sem DOM), incluindo o Pix.
- `jsqr.js`: [jsQR](https://github.com/cozmo/jsQR) (Apache-2.0), carregado só quando há estilo, para testar a leitura.
- `cidades.js`: municípios do IBGE para a busca de cidade do Pix.
- `qrcode.js`: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).
- `test/payload.test.js`: `node test/payload.test.js`.

## Mais do Peter
Veja o [portfólio](https://javaijafoi.dev).
