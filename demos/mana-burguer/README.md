# Burger Delivery — App Mobile (Estilo Delivo / Tema Claro)

Cardápio digital mobile da **Burger Delivery — Hamburgueria Artesanal**, construído no formato de aplicativo móvel estilo Delivo (`max-width: 460px`, splash screen, carrossel de destaques, gavetas deslizantes e barra inferior de 4 abas), com **fundo claro**, **aba de Disponibilidade de Itens no Painel do Lojista** e **ocultação permanente do aviso de instalação após o app ser instalado no celular**.

## Como rodar localmente

```bash
cd app-mana-burguer-mobile
node server.js
```

- **App do Cliente:** `http://127.0.0.1:4182/`
- **Painel do Lojista:** `http://127.0.0.1:4182/lojista.html` (PIN padrão: `1234`)

## Principais Recursos

- **Visual Mobile Claro:** paleta creme/branco (`#FAF7F2` / `#FFFFFF`) com identidade laranja Burger Delivery (`#E8741E`) e fotos em alta definição dos 59 itens oficiais (`#01` a `#68`).
- **Aba `📋 Disponibilidade` no Painel do Lojista:** desmarque qualquer item fora de estoque com busca, filtro por categoria, filtro de indisponíveis e botão de reativação rápida. A alteração reflete imediatamente no cardápio do cliente (mostra *"Indisponível no momento"*, desabilita o botão de adicionar e remove dos Destaques da Chapa).
- **Ocultação Automática do Convite de Instalação (PWA):** assim que o cliente instala o aplicativo na tela inicial (`display-mode: standalone`, `?source=pwa`, evento `appinstalled`, `getInstalledRelatedApps()` ou confirmação manual), o banner, o ícone do topo e o botão da aba *A Casa* desaparecem permanentemente sem piscar.
- **Sincronização de Pedidos:** pedidos feitos no app mobile são enviados para o servidor (`POST /api/orders`) e aparecem ao vivo na aba **Pedidos** do Painel do Lojista, além de abrir a mensagem pronta no WhatsApp `(84) 99999-0000`.
- **Regras oficiais do cardápio:** Pastéis P/G (Camarão apenas P), Sucos naturais ou Ao Leite (`+R$ 1,50`), Açaí e Cremes com 10 sabores, 4 complementos grátis e 1 cobertura inclusa, além de Delivery, Retirada e Consumo na Mesa (`+10%` taxa do garçom).

## Nuvem (Supabase — opcional)

Para hospedar como site estático (Netlify, Vercel ou GitHub Pages) com sincronização em tempo real entre celular do cliente e Painel do Lojista, execute [supabase/schema.sql](supabase/schema.sql) no seu projeto Supabase e preencha `js/cloud-config.js`.
