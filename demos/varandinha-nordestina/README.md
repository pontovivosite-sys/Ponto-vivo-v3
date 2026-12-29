# Varandinha Nordestina — Web App Mobile / PWA Delivery

Aplicativo Web Mobile instalável (**PWA**) para a **Varandinha Nordestina** (*Sabor nordestino que dá gosto!*), construído com base na arquitetura do **Delivo Food Delivery UI Kit** e adaptado com paleta **marrom café escuro + dourado/âmbar nordestino**.

## Funcionalidades
- **PWA Instalável:** inclui `manifest.json`, `sw.js` (cache offline do cardápio) e ícones `192×192` e `512×512`, instalável direto na tela inicial do Android e iPhone.
- **Cardápio Oficial Completo (27 itens em 6 categorias):**
  - **Tapiocas (5):** escolha de **1 recheio (R$ 10,00)** ou **2 recheios (R$ 13,00)** com seleção do 2º sabor, além de Ovo (R$ 8,00), Camarão (R$ 15,00) e **Adicional de Ovos (+R$ 2,00)**.
  - **Cuscuz (4):** Recheado na Nata, Carne de Charque, Frango e Calabresa (com vinagrete e queijo coalho) + **Adicional de Ovos (+R$ 2,00)**.
  - **Porções (8):** Petiscos de Carne de Sol, Camarão, Calabresa e Frango com escolha obrigatória de acompanhamento (**Batata Frita** ou **Macaxeira Frita**), além de Batata Frita Simples, Macaxeira Frita, Arroz de Leite com Paçoca de Carne e Picado.
  - **Lanches (4):** Mini Pizza e Porção de Pastel com seletor de sabor (Carne, Frango, Calabresa, Queijo) e versões especiais de Camarão.
  - **Sopas (2):** Carne de Charque e Costela (acompanham torrada).
  - **Bebidas (4):** Água Mineral, Refrigerante em Lata, Refrigerante 1 Litro e Café.
- **Busca Instantânea & Filtros:** busca sem diferenciação de acentos, buscas rápidas, filtro por faixa de preço, ordenação e categoria.
- **Sacola & Checkout Integrado ao WhatsApp:**
  - Entrega em Pitangui com taxa fixa de **R$ 5,00** ou **Retirada no Local (Grátis)** em *Principal de Pitangui, próximo à farmácia — Extremoz, RN, 59575-000*.
  - Pagamento via **Pix**, **Cartão na Entrega** ou **Dinheiro** (com campo para troco).
  - Envio formatado direto para o WhatsApp **`+55 84 99206-7898`**, salvando histórico local para **Pedir de novo** em 1 toque.

## Como Editar Preços, Produtos ou Dados da Loja
Todo o cardápio, WhatsApp, endereço e taxa de entrega ficam centralizados em `js/data.js` (`STORE_CONFIG` e `MENU_ITEMS`).

## Publicação (HTTPS para Instalação PWA)
Para que o botão de instalação nativa do PWA funcione no Android e iPhone, publique a pasta em uma hospedagem HTTPS como **GitHub Pages**, **Netlify** ou **Vercel**:
1. Suba os arquivos de `app-varandinha-nordestina` para um repositório no GitHub.
2. Em **Settings → Pages**, selecione a branch `main` e a pasta raiz (`/`).
3. Acesse o link HTTPS gerado no celular e toque em **Instalar**.
