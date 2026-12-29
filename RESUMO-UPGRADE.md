# PontoVivo — Resumo do upgrade

Upgrade aplicado só na raiz do site (`index.html`, `css/style.css`, `js/script.js` + arquivos novos).
As demos em `demos/` **não foram alteradas**. Todo o conteúdo, preços, links e contatos foram preservados.

## O que mudou

1. **Abertura circular da hero** — a logo aparece e a cena se abre em círculo (~1,15s), só na primeira visita da sessão, sem bloquear cliques. Desligada para quem usa `prefers-reduced-motion`.
2. **Scroll-trigger escalonado** — badges, faixas de serviços, cards do mostruário, vitrine e planos entram com fade + subida, um após o outro (IntersectionObserver, sem biblioteca).
3. **Texto scroll-linked** — o parágrafo "Não criamos apenas um link bonito…" acende palavra por palavra conforme você rola (e apaga ao voltar).
4. **Parallax sutil** — brilhos e anéis decorativos da hero se movem em velocidades diferentes.
5. **Header sticky refinado** — ganha sombra ao rolar e o link da seção atual fica destacado no menu.
6. **Vitrine horizontal no desktop** — "Apps em Ação" vira faixa arrastável com setas e snap; no celular continua a grade 2×2. Hover com zoom nas telas e nos cards.
7. **Favicon completo + Open Graph** — PNG 32×32, apple-touch-icon 180×180, ícones 192/512, `site.webmanifest` e imagem de compartilhamento `assets/images/og-image.jpg` (1200×630) com meta tags OG/Twitter.
8. **Menu mobile em bottom sheet** — sobe de baixo com alça, fecha arrastando para baixo, tocando fora ou com Esc; foco preso dentro do menu e devolvido ao botão.
9. **Deep links** — `#impacto`, `#bento-showcase`, `#vitrine-apps`, `#planos` e `#contato` rolam com respiro abaixo do header e destaque breve na seção. Rodapé ganhou os mesmos links.
10. **Acessibilidade e performance** — link "Pular para o conteúdo", foco visível, `aria-pressed` nos filtros/cards, barra de progresso via `transform`, imagens abaixo da hero com `loading="lazy"`, iframe do celular lazy, botão flutuante do WhatsApp some na seção de contato e tudo respeita `prefers-reduced-motion`. Sem JS, o conteúdo aparece normalmente.

## Arquivos alterados/novos

- Alterados: `index.html`, `css/style.css`, `js/script.js`
- Novos: `site.webmanifest`, `assets/images/og-image.jpg`,
  `assets/icons/favicon-32.png`, `assets/icons/apple-touch-icon.png`,
  `assets/icons/icon-192.png`, `assets/icons/icon-512.png`, `RESUMO-UPGRADE.md`

## Como testar localmente

Na pasta do projeto:

```bash
python3 -m http.server 8096
```

Depois abra http://localhost:8096/ (a abertura circular aparece 1× por sessão;
para rever, feche e reabra a aba ou use janela anônima).

## Como publicar

- **Jeito fácil:** descompacte o zip de arquivos alterados por cima do projeto atual e publique como já faz hoje (GitHub Pages, caminhos relativos).
- **Projeto completo:** o zip completo já traz tudo atualizado, com as demos intactas.
- **Importante (Open Graph):** ao publicar, troque no `index.html` o `og:image`/`twitter:image`
  pela URL absoluta do domínio final (ex.: `https://SEU-DOMINIO/assets/images/og-image.jpg`)
  e, se quiser, adicione `og:url` com o endereço da página. Sem isso, WhatsApp/Instagram
  podem não mostrar a prévia.
