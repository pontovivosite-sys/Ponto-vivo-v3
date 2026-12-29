// ============================================================
// Burger Delivery — Hamburgueria Artesanal (Cardápio #01 a #68)
// Formato Delivo Mobile App + compatível com Painel do Lojista
// ============================================================

const STORE_CONFIG = {
  name: "Burger Delivery",
  shortName: "Burger Delivery",
  subtitle: "Hamburgueria Artesanal",
  slogan: "A vida é muito curta para não comer um hambúrguer hoje",
  tagline: "Burger Delivery • Hamburgueria Artesanal & Delivery",
  whatsappNumber: "5584999990000",
  whatsappDisplay: "(84) 99999-0000",
  whatsappCatalogUrl: "https://wa.me/5584999990000",
  deliveryFee: 0,
  deliveryNote: "Taxa de entrega a confirmar",
  deliveryTime: "25 – 40 min",
  pickupTime: "15 – 25 min",
  addressShort: "Centro • Delivery & Retirada",
  addressFull: "Av. Principal, 1000 — Centro (Cardápio Digital Demonstrativo)",
  mapsQuery: "Hamburgueria Artesanal Centro",
  rating: "4.9",
  reviewCount: 240,
  hours: "Seg, Qua, Qui e Sex: 17h–22h • Sáb e Dom: 17h–23h • Fecha Terça",
  verseTitle: "Seu Cardápio Digital Próprio",
  verseText: "Peça com rapidez e praticidade no Delivery, Retirada ou na Mesa. Aplicativo próprio com envio direto no WhatsApp, Painel do Lojista em tempo real e 0% de comissão por pedido.",
  verseRef: "Burger Delivery • Hamburgueria Artesanal",
  paymentMethods: [
    { id: "pix", label: "Pix", desc: "Rápido e sem taxas • enviamos a chave no WhatsApp", icon: "pix" },
    { id: "cartao", label: "Cartão na Entrega", desc: "Crédito ou Débito (levamos a maquininha)", icon: "card" },
    { id: "dinheiro", label: "Dinheiro", desc: "Informe se precisa de troco", icon: "cash" }
  ]
};

const CATEGORIES = [
  { id: "todos", name: "Todos", emoji: "🔥" },
  { id: "burguers", name: "Burguers", emoji: "🍔" },
  { id: "petiscos", name: "Petiscos", emoji: "🍟" },
  { id: "baguets", name: "Baguets & Lanches", emoji: "🥖" },
  { id: "pasteis", name: "Pastel Frito", emoji: "🥟" },
  { id: "bebidas", name: "Bebidas & Sucos", emoji: "🥤" },
  { id: "sobremesas", name: "Energéticos & Shakes", emoji: "🧋" },
  { id: "acai", name: "Açaí e Cremes", emoji: "🍧" }
];

// Grupos reutilizáveis de personalização
const BURGER_DONENESS = {
  id: "ponto-carne",
  title: "Ponto da carne",
  subtitle: "Obrigatório • Escolha 1",
  type: "radio",
  required: true,
  items: [
    { id: "ao-ponto", label: "Ao Ponto (recomendado)", price: 0 },
    { id: "bem-passada", label: "Bem Passada", price: 0 },
    { id: "mal-passada", label: "Mal Passada", price: 0 }
  ]
};

const MELACO_OPTION = {
  id: "melaco-cana",
  title: "Melaço de Cana",
  subtitle: "Opcional • Incluso",
  type: "radio",
  required: true,
  items: [
    { id: "com-melaco", label: "Com Melaço de Cana", price: 0 },
    { id: "sem-melaco", label: "Sem Melaço de Cana", price: 0 }
  ]
};

const BURGER_EXTRAS = {
  id: "adicionais-burger",
  title: "Adicionais na chapa",
  subtitle: "Opcional",
  type: "addon",
  required: false,
  items: [
    { id: "ext-carne", label: "Carne Artesanal extra", price: 8.0 },
    { id: "ext-bacon", label: "Bacon Crocante", price: 5.0 },
    { id: "ext-coalho", label: "Queijo Coalho na chapa", price: 4.5 },
    { id: "ext-cheddar", label: "Cheddar Cremoso", price: 4.0 },
    { id: "ext-mussarela", label: "Mussarela extra", price: 3.5 },
    { id: "ext-cebola", label: "Anéis de Cebola Empanada", price: 4.5 },
    { id: "ext-ovo", label: "Ovo na chapa", price: 2.5 },
    { id: "ext-molho", label: "Molho Especial / BBQ extra", price: 2.5 },
    { id: "ext-batata", label: "Porção individual de Batata Frita", price: 7.0 }
  ]
};

const JUICE_BASE = {
  id: "base-suco",
  title: "Preparo do suco",
  subtitle: "Obrigatório • Ao leite + R$ 1,50",
  type: "radio",
  required: true,
  items: [
    { id: "com-agua", label: "Com Água", price: 0 },
    { id: "ao-leite", label: "Ao Leite", price: 1.5 }
  ]
};

const JUICE_SUGAR = {
  id: "acucar-suco",
  title: "Açúcar",
  subtitle: "Opcional",
  type: "radio",
  required: false,
  items: [
    { id: "com-acucar", label: "Com açúcar", price: 0 },
    { id: "pouco-acucar", label: "Pouco açúcar", price: 0 },
    { id: "sem-acucar", label: "Sem açúcar", price: 0 }
  ]
};

function makePastelSizeGroup(codeP, priceP, codeG, priceG) {
  const diff = Number((priceG - priceP).toFixed(2));
  return [
    {
      id: "tamanho-pastel",
      title: "Escolha o tamanho",
      subtitle: "Obrigatório • P ou G",
      type: "radio",
      required: true,
      items: [
        { id: "p", label: `Tamanho P (#${codeP})`, price: 0 },
        { id: "g", label: `Tamanho G (#${codeG}) — ${formatBRLFallback(priceG)}`, price: diff }
      ]
    }
  ];
}

function formatBRLFallback(v) {
  return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const ACAI_OPTION_GROUPS = [
  {
    id: "acai-cremes",
    title: "Sabores de Creme",
    subtitle: "Até 2 inclusos (+R$ 2 extra)",
    type: "addon",
    required: true,
    includedFree: 2,
    extraUnitPrice: 2.0,
    items: ["Açaí", "Cupuaçu", "Maltine", "Amendoim", "Maracujá", "Ninho", "Morango", "Tapioca", "Abacaxi", "Oreo"].map((s) => ({
      id: "cr-" + s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
      label: s,
      price: 0
    }))
  },
  {
    id: "acai-complementos",
    title: "Complementos",
    subtitle: "4 opções inclusas (+R$ 2 extra)",
    type: "addon",
    required: false,
    includedFree: 4,
    extraUnitPrice: 2.0,
    items: ["Granola", "Castanha", "Banana", "Leite em pó", "Farinha Láctea", "M&M's", "Ovomaltine"].map((s) => ({
      id: "cp-" + s.toLowerCase().replace(/[^a-z0-9]/g, ""),
      label: s,
      price: 0
    }))
  },
  {
    id: "acai-cobertura",
    title: "Cobertura",
    subtitle: "1 opção inclusa (+R$ 2 extra)",
    type: "addon",
    required: false,
    includedFree: 1,
    extraUnitPrice: 2.0,
    items: ["Leite Condensado", "Morango", "Uva", "Chocolate", "Xarope de Guaraná"].map((s) => ({
      id: "cb-" + s.toLowerCase().replace(/[^a-z0-9]/g, ""),
      label: s,
      price: 0
    }))
  }
];

// ============================================================
// TODOS OS 59 ITENS DO CARDÁPIO OFICIAL (#01 AO #68)
// ============================================================
const MENU_ITEMS = [
  // -------------------- BURGUERS ARTESANAIS (12) --------------------
  {
    id: "burger-01",
    code: "01",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#01 Anéis BBQ",
    price: 25.9,
    description: "Pão Brioche, Carne Artesanal, Cheddar, Cebola Empanada, Barbecue e Molho Branco.",
    image: "./assets/images/burger-aneis-bbq.jpg",
    prepTime: "15–25 min",
    rating: 4.9,
    featured: true,
    badge: "Cebola Empanada",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-02",
    code: "02",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#02 Nordestino o Brabo",
    price: 35.5,
    priceNote: "🍟 Acompanha Batata Frita",
    description: "Pão Brioche, Carne 100g, Queijo Prato, Queijo Coalho, Melaço de Cana (Opcional), Carne de Sol, Molho Especial Agridoce e Batata Frita.",
    image: "./assets/images/burger-nordestino.jpg",
    prepTime: "18–25 min",
    rating: 5.0,
    featured: true,
    badge: "Mais Pedido 🔥",
    optionGroups: [BURGER_DONENESS, MELACO_OPTION, BURGER_EXTRAS]
  },
  {
    id: "burger-03",
    code: "03",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#03 Smash Bacon",
    price: 30.0,
    priceNote: "🍟 Com Batata",
    description: "Pão Brioche, Carne Artesanal, Bacon, Cheddar, Mussarela, Batata, Salada e Molho.",
    image: "./assets/images/burger-smash-bacon.jpg",
    prepTime: "15–22 min",
    rating: 4.9,
    featured: true,
    badge: "Bacon Crocante",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-04",
    code: "04",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#04 Smash Búrguer",
    price: 24.9,
    description: "Pão Brioche, Carne Artesanal, Cheddar, Mussarela, Salada e Molho.",
    image: "./assets/images/burger-smash.jpg",
    prepTime: "15–20 min",
    rating: 4.9,
    featured: false,
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-05",
    code: "05",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#05 Smash Duplo",
    price: 30.9,
    priceNote: "🍟 Acompanha Batata",
    description: "Pão Brioche, 2 Carnes Artesanais, Cheddar, Mussarela, Salada e Molho. Acompanha Batata.",
    image: "./assets/images/hero-mana-burguer.jpg",
    prepTime: "15–22 min",
    rating: 5.0,
    featured: true,
    badge: "2 Carnes + Batata",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-06",
    code: "06",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#06 Smash Triplo",
    price: 37.9,
    priceNote: "🍟 Acompanha Batata",
    description: "Pão Brioche, 3 Carnes Artesanais, Cheddar, Mussarela, Salada e Molho. Acompanha Batata.",
    image: "./assets/images/burger-smash-triplo.jpg",
    prepTime: "18–25 min",
    rating: 5.0,
    featured: false,
    badge: "3 Carnes",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-07",
    code: "07",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#07 Pratagi",
    price: 30.7,
    priceNote: "🍟 200g Recheada + Batata",
    description: "Pão Brioche, 200g Carne Artesanal Recheada, Mussarela, Salada e Molho. Acompanha Batata.",
    image: "./assets/images/burger-pratagi.jpg",
    prepTime: "18–25 min",
    rating: 4.9,
    featured: false,
    badge: "200g Recheada",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-08",
    code: "08",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#08 Crispy Cheese Artesanal",
    price: 25.9,
    description: "Pão Brioche, Carne Artesanal, Queijo Empanado, Salada e Molho.",
    image: "./assets/images/burger-pratagi.jpg",
    prepTime: "15–22 min",
    rating: 4.9,
    featured: false,
    badge: "Queijo Empanado",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-09",
    code: "09",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#09 Farol Chicken",
    price: 20.3,
    description: "Pão Brioche, Frango Grelhado, Queijo Mussarela, Salada e Molho Especial.",
    image: "./assets/images/burger-farol-chicken.jpg",
    prepTime: "15–22 min",
    rating: 4.8,
    featured: false,
    optionGroups: [BURGER_EXTRAS]
  },
  {
    id: "burger-10",
    code: "10",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#10 Lampião",
    price: 32.8,
    priceNote: "🍟 Acompanha Batata",
    description: "Pão Brioche, 100g de Carne Artesanal, Queijo Coalho, Carne de Sol Desfiada, Molho Picante e Salada. Acompanha Batata.",
    image: "./assets/images/burger-nordestino.jpg",
    prepTime: "18–25 min",
    rating: 5.0,
    featured: true,
    badge: "Carne de Sol",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },
  {
    id: "burger-11",
    code: "11",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#11 Costela Bruta Especial",
    price: 39.9,
    description: "Pão Brioche, Costela Desfiada 150g, Queijo Coalho, Cheddar, Bacon Crocante, Barbecue, Cebola Grelhada e Alface.",
    image: "./assets/images/burger-costela-bruta.jpg",
    prepTime: "18–25 min",
    rating: 5.0,
    featured: true,
    badge: "Chef • 150g Costela",
    optionGroups: [BURGER_EXTRAS]
  },
  {
    id: "burger-12",
    code: "12",
    category: "burguers",
    categoryLabel: "Burguers Artesanais",
    name: "#12 Supreme Shrimp",
    price: 34.7,
    priceNote: "🍟 Acompanha Batata",
    description: "Pão, Carne Artesanal, Mussarela, Provolone e Shrimp Crocante. Acompanha Batata.",
    image: "./assets/images/burger-mana-shrimp.jpg",
    prepTime: "18–25 min",
    rating: 5.0,
    featured: true,
    badge: "Camarão Crocante",
    optionGroups: [BURGER_DONENESS, BURGER_EXTRAS]
  },

  // -------------------- PETISCOS (6) --------------------
  {
    id: "petisco-13",
    code: "13",
    category: "petiscos",
    categoryLabel: "Petiscos",
    name: "#13 Macaxeira Fritas",
    price: 16.5,
    description: "Porção generosa de macaxeira fresquinha cortada em palitos e frita até dourar.",
    image: "./assets/images/petisco-macaxeira.jpg",
    prepTime: "15–20 min",
    rating: 4.9,
    featured: false,
    optionGroups: []
  },
  {
    id: "petisco-14",
    code: "14",
    category: "petiscos",
    categoryLabel: "Petiscos",
    name: "#14 Batata Fritas",
    price: 17.9,
    description: "Porção de batata frita sequinha, crocante e douradinha feita na hora.",
    image: "./assets/images/petisco-batata.jpg",
    prepTime: "12–18 min",
    rating: 4.9,
    featured: false,
    optionGroups: []
  },
  {
    id: "petisco-15",
    code: "15",
    category: "petiscos",
    categoryLabel: "Petiscos",
    name: "#15 Batata c/ Bacon e Cheddar",
    price: 24.8,
    description: "Porção de batata frita crocante coberta com muito molho cheddar cremoso e bacon crocante.",
    image: "./assets/images/petisco-batata-bacon.jpg",
    prepTime: "15–20 min",
    rating: 5.0,
    featured: true,
    badge: "Sucesso",
    optionGroups: []
  },
  {
    id: "petisco-16",
    code: "16",
    category: "petiscos",
    categoryLabel: "Petiscos",
    name: "#16 Camarão à Milanesa com Fritas",
    price: 57.7,
    description: "Porção especial de camarão empanado à milanesa crocante acompanhado de batatas fritas.",
    image: "./assets/images/petisco-camarao.jpg",
    prepTime: "20–30 min",
    rating: 5.0,
    featured: false,
    badge: "Para Compartilhar",
    optionGroups: []
  },
  {
    id: "petisco-17",
    code: "17",
    category: "petiscos",
    categoryLabel: "Petiscos",
    name: "#17 Frango Especial c/ Batata, Bacon e Cheddar",
    price: 55.0,
    description: "Filé de frango empanado crocante com batata frita, bacon crocante e cheddar cremoso.",
    image: "./assets/images/petisco-frango-mana.jpg",
    prepTime: "20–30 min",
    rating: 5.0,
    featured: true,
    badge: "Especial da Casa",
    optionGroups: []
  },
  {
    id: "petisco-19",
    code: "19",
    category: "petiscos",
    categoryLabel: "Petiscos",
    name: "#19 Croquete Artesanal c/ Molho Especial",
    price: 35.9,
    description: "Porção de croquetes artesanais da casa bem recheados e crocantes com molho especial da casa.",
    image: "./assets/images/petisco-croquete-mana.jpg",
    prepTime: "15–22 min",
    rating: 4.9,
    featured: false,
    optionGroups: []
  },

  // -------------------- BAGUETS & LANCHES (6) --------------------
  {
    id: "baguet-21",
    code: "21",
    category: "baguets",
    categoryLabel: "Baguets & Lanches",
    name: "#21 Baguet de Camarão",
    price: 32.8,
    description: "Pão baguet fresquinho com camarão temperado, mussarela, salada e molho especial.",
    image: "./assets/images/baguet-camarao.jpg",
    prepTime: "15–22 min",
    rating: 5.0,
    featured: false,
    badge: "Especial",
    optionGroups: [BURGER_EXTRAS]
  },
  {
    id: "baguet-22",
    code: "22",
    category: "baguets",
    categoryLabel: "Baguets & Lanches",
    name: "#22 Baguet de Carne",
    price: 26.9,
    description: "Pão baguet recheado com carne suculenta, mussarela derretida, salada e molho especial.",
    image: "./assets/images/baguet-carne.jpg",
    prepTime: "15–22 min",
    rating: 4.9,
    featured: false,
    optionGroups: [BURGER_EXTRAS]
  },
  {
    id: "baguet-23",
    code: "23",
    category: "baguets",
    categoryLabel: "Baguets & Lanches",
    name: "#23 Baguet de Frango",
    price: 25.0,
    description: "Pão baguet com frango temperado, mussarela, cheddar, salada e molho especial.",
    image: "./assets/images/baguet-frango.jpg",
    prepTime: "15–22 min",
    rating: 4.9,
    featured: false,
    optionGroups: [BURGER_EXTRAS]
  },
  {
    id: "lanche-24",
    code: "24",
    category: "baguets",
    categoryLabel: "Baguets & Lanches",
    name: "#24 Bauru",
    price: 11.0,
    description: "Pão, carne, ovo, mussarela, presunto, molho e salada.",
    image: "./assets/images/lanche-bauru.jpg",
    prepTime: "12–18 min",
    rating: 5.0,
    featured: true,
    badge: "Clássico",
    optionGroups: [BURGER_EXTRAS]
  },
  {
    id: "lanche-25",
    code: "25",
    category: "baguets",
    categoryLabel: "Baguets & Lanches",
    name: "#25 X - Bacon",
    price: 17.3,
    description: "Pão, carne, bacon, ovo, queijo, presunto, salada e molho.",
    image: "./assets/images/lanche-xbacon.jpg",
    prepTime: "12–18 min",
    rating: 4.9,
    featured: false,
    optionGroups: [BURGER_EXTRAS]
  },
  {
    id: "lanche-26",
    code: "26",
    category: "baguets",
    categoryLabel: "Baguets & Lanches",
    name: "#26 X - Salada",
    price: 10.0,
    description: "Pão, carne, queijo, salada e maionese.",
    image: "./assets/images/burger-smash.jpg",
    prepTime: "10–15 min",
    rating: 4.9,
    featured: false,
    optionGroups: [BURGER_EXTRAS]
  },

  // -------------------- PASTEL FRITO (7) --------------------
  {
    id: "pastel-frango",
    code: "42/49",
    category: "pasteis",
    categoryLabel: "Pastel Frito",
    name: "Pastel de Frango",
    price: 6.0,
    priceNote: "P R$ 6,00 • G R$ 13,50",
    description: "Massa sequinha e crocante frita na hora com recheio generoso de frango temperado.",
    image: "./assets/images/pastel-carne-sol.jpg",
    prepTime: "10–15 min",
    rating: 4.9,
    featured: false,
    optionGroups: makePastelSizeGroup("42", 6.0, "49", 13.5)
  },
  {
    id: "pastel-carne-sol",
    code: "43/50",
    category: "pasteis",
    categoryLabel: "Pastel Frito",
    name: "Pastel de Carne de Sol",
    price: 8.9,
    priceNote: "P R$ 8,90 • G R$ 16,90",
    description: "Pastel crocante recheado com carne de sol desfiada e temperada na manteiga.",
    image: "./assets/images/pastel-carne-sol.jpg",
    prepTime: "10–15 min",
    rating: 5.0,
    featured: true,
    badge: "Nordestino",
    optionGroups: makePastelSizeGroup("43", 8.9, "50", 16.9)
  },
  {
    id: "pastel-arraia",
    code: "44/51",
    category: "pasteis",
    categoryLabel: "Pastel Frito",
    name: "Pastel de Arraia",
    price: 7.5,
    priceNote: "P R$ 7,50 • G R$ 14,00",
    description: "Recheio especial de carne de arraia temperada, tradição do litoral potiguar.",
    image: "./assets/images/pastel-carne-sol.jpg",
    prepTime: "10–15 min",
    rating: 4.9,
    featured: false,
    optionGroups: makePastelSizeGroup("44", 7.5, "51", 14.0)
  },
  {
    id: "pastel-queijo",
    code: "45/52",
    category: "pasteis",
    categoryLabel: "Pastel Frito",
    name: "Pastel de Queijo",
    price: 7.0,
    priceNote: "P R$ 7,00 • G R$ 13,50",
    description: "Clássico pastel frito bem recheado com queijo derretendo.",
    image: "./assets/images/pastel-pizza.jpg",
    prepTime: "10–15 min",
    rating: 4.9,
    featured: false,
    optionGroups: makePastelSizeGroup("45", 7.0, "52", 13.5)
  },
  {
    id: "pastel-pizza",
    code: "46/53",
    category: "pasteis",
    categoryLabel: "Pastel Frito",
    name: "Pastel de Pizza",
    price: 7.0,
    priceNote: "P R$ 7,00 • G R$ 13,50",
    description: "Queijo mussarela, presunto, tomate e orégano na massa crocante.",
    image: "./assets/images/pastel-pizza.jpg",
    prepTime: "10–15 min",
    rating: 4.8,
    featured: false,
    optionGroups: makePastelSizeGroup("46", 7.0, "53", 13.5)
  },
  {
    id: "pastel-misto",
    code: "47/54",
    category: "pasteis",
    categoryLabel: "Pastel Frito",
    name: "Pastel Misto",
    price: 6.5,
    priceNote: "P R$ 6,50 • G R$ 14,00",
    description: "Combinação clássica de queijo e presunto bem recheado e crocante.",
    image: "./assets/images/pastel-pizza.jpg",
    prepTime: "10–15 min",
    rating: 4.9,
    featured: false,
    optionGroups: makePastelSizeGroup("47", 6.5, "54", 14.0)
  },
  {
    id: "pastel-camarao",
    code: "48",
    category: "pasteis",
    categoryLabel: "Pastel Frito",
    name: "#48 Pastel de Camarão (P)",
    price: 10.0,
    description: "Pastel frito crocante com recheio cremoso de camarão temperado (tamanho P).",
    image: "./assets/images/pastel-carne-sol.jpg",
    prepTime: "10–15 min",
    rating: 5.0,
    featured: false,
    optionGroups: []
  },

  // -------------------- BEBIDAS & SUCOS (16) --------------------
  { id: "beb-27", code: "27", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#27 Coca-Cola Lata", price: 6.0, description: "Coca-Cola lata 350 ml bem gelada.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 5.0, featured: false, optionGroups: [] },
  { id: "beb-28", code: "28", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#28 Guaraná Lata", price: 6.0, description: "Guaraná lata 350 ml bem gelado.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 4.9, featured: false, optionGroups: [] },
  { id: "beb-29", code: "29", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#29 Coca-Cola 1L", price: 13.0, description: "Coca-Cola garrafa 1 Litro gelada.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 5.0, featured: false, optionGroups: [] },
  { id: "beb-30", code: "30", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#30 Pepsi 1L", price: 11.0, description: "Pepsi garrafa 1 Litro gelada.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 4.8, featured: false, optionGroups: [] },
  { id: "beb-31", code: "31", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#31 Guaraná 1L", price: 11.0, description: "Guaraná garrafa 1 Litro gelado.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 4.9, featured: false, optionGroups: [] },
  { id: "beb-32", code: "32", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#32 Coca-Cola 2L", price: 18.0, description: "Coca-Cola 2 Litros ideal para dividir com a galera.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 5.0, featured: false, optionGroups: [] },
  { id: "beb-33", code: "33", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#33 Guaraná 2L", price: 16.0, description: "Guaraná 2 Litros bem gelado.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 4.9, featured: false, optionGroups: [] },
  { id: "beb-34", code: "34", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#34 Coca-Cola KS", price: 5.0, description: "Coca-Cola KS 290 ml na garrafinha de vidro super gelada.", image: "./assets/images/bebida-coca-lata.jpg", prepTime: "Imediato", rating: 5.0, featured: false, optionGroups: [] },
  { id: "beb-55", code: "55", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#55 Água com Gás", price: 3.5, description: "Água mineral com gás 500 ml bem gelada.", image: "./assets/images/bebida-agua.jpg", prepTime: "Imediato", rating: 4.9, featured: false, optionGroups: [] },
  { id: "beb-56", code: "56", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#56 Água sem Gás", price: 3.0, description: "Água mineral sem gás 500 ml bem gelada.", image: "./assets/images/bebida-agua.jpg", prepTime: "Imediato", rating: 4.9, featured: false, optionGroups: [] },
  { id: "suco-35", code: "35", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#35 Suco de Maracujá", price: 8.0, priceNote: "🥛 Ao leite + R$ 1,50", description: "Suco natural de maracujá feito na hora. Opção ao leite por + R$ 1,50.", image: "./assets/images/suco-natural.jpg", prepTime: "5–10 min", rating: 5.0, featured: false, optionGroups: [JUICE_BASE, JUICE_SUGAR] },
  { id: "suco-36", code: "36", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#36 Suco de Uva", price: 7.0, priceNote: "🥛 Ao leite + R$ 1,50", description: "Suco natural de uva docinho e refrescante. Opção ao leite por + R$ 1,50.", image: "./assets/images/suco-natural.jpg", prepTime: "5–10 min", rating: 4.9, featured: false, optionGroups: [JUICE_BASE, JUICE_SUGAR] },
  { id: "suco-37", code: "37", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#37 Suco de Graviola", price: 7.0, priceNote: "🥛 Ao leite + R$ 1,50", description: "Suco cremoso de graviola da fruta. Opção ao leite por + R$ 1,50.", image: "./assets/images/suco-natural.jpg", prepTime: "5–10 min", rating: 5.0, featured: false, optionGroups: [JUICE_BASE, JUICE_SUGAR] },
  { id: "suco-38", code: "38", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#38 Suco de Acerola", price: 6.0, priceNote: "🥛 Ao leite + R$ 1,50", description: "Suco natural de acerola fresquinha. Opção ao leite por + R$ 1,50.", image: "./assets/images/suco-natural.jpg", prepTime: "5–10 min", rating: 4.9, featured: false, optionGroups: [JUICE_BASE, JUICE_SUGAR] },
  { id: "suco-40", code: "40", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#40 Suco de Cajá", price: 6.0, priceNote: "🥛 Ao leite + R$ 1,50", description: "Suco regional de cajá super refrescante. Opção ao leite por + R$ 1,50.", image: "./assets/images/suco-natural.jpg", prepTime: "5–10 min", rating: 5.0, featured: false, optionGroups: [JUICE_BASE, JUICE_SUGAR] },
  { id: "suco-41", code: "41", category: "bebidas", categoryLabel: "Bebidas & Sucos", name: "#41 Suco de Cajú", price: 6.0, priceNote: "🥛 Ao leite + R$ 1,50", description: "Suco natural de cajú doce e gelado. Opção ao leite por + R$ 1,50.", image: "./assets/images/suco-natural.jpg", prepTime: "5–10 min", rating: 4.9, featured: false, optionGroups: [JUICE_BASE, JUICE_SUGAR] },

  // -------------------- ENERGÉTICOS & MILK SHAKES (7) --------------------
  { id: "energ-57", code: "57", category: "sobremesas", categoryLabel: "Energéticos & Shakes", name: "#57 Guaraná Tradicional", price: 10.0, description: "Energético natural de guaraná do Amazonas batido cremoso e gelado.", image: "./assets/images/energ-guarana.jpg", prepTime: "5–10 min", rating: 5.0, featured: false, optionGroups: [] },
  { id: "energ-58", code: "58", category: "sobremesas", categoryLabel: "Energéticos & Shakes", name: "#58 Bomba de Morango", price: 10.0, description: "Bomba energética cremosa sabor morango feita na hora.", image: "./assets/images/bomba-morango.jpg", prepTime: "5–10 min", rating: 4.9, featured: false, optionGroups: [] },
  { id: "energ-59", code: "59", category: "sobremesas", categoryLabel: "Energéticos & Shakes", name: "#59 Bomba de Chocolate", price: 10.0, description: "Bomba energética super cremosa sabor chocolate.", image: "./assets/images/milkshake-chocolate.jpg", prepTime: "5–10 min", rating: 5.0, featured: false, optionGroups: [] },
  { id: "energ-60", code: "60", category: "sobremesas", categoryLabel: "Energéticos & Shakes", name: "#60 Bomba de Uva", price: 10.0, description: "Bomba energética refrescante e cremosa sabor uva.", image: "./assets/images/bomba-uva.jpg", prepTime: "5–10 min", rating: 5.0, featured: false, optionGroups: [] },
  { id: "shake-66", code: "66", category: "sobremesas", categoryLabel: "Energéticos & Shakes", name: "#66 Milk Shake de Maltine", price: 17.0, description: "Milk shake cremoso de Ovomaltine batido na hora com calda de chocolate.", image: "./assets/images/milkshake-chocolate.jpg", prepTime: "8–12 min", rating: 5.0, featured: false, badge: "Crocante", optionGroups: [] },
  { id: "shake-67", code: "67", category: "sobremesas", categoryLabel: "Energéticos & Shakes", name: "#67 Milk Shake de Morango", price: 15.0, description: "Milk shake cremoso sabor morango finalizado com cobertura.", image: "./assets/images/bomba-morango.jpg", prepTime: "8–12 min", rating: 4.9, featured: false, optionGroups: [] },
  { id: "shake-68", code: "68", category: "sobremesas", categoryLabel: "Energéticos & Shakes", name: "#68 Milk Shake de Chocolate", price: 15.0, description: "Milk shake encorpado de chocolate batido na hora com calda.", image: "./assets/images/milkshake-chocolate.jpg", prepTime: "8–12 min", rating: 4.9, featured: false, optionGroups: [] },

  // -------------------- AÇAÍ E CREMES (5) --------------------
  { id: "acai-150", code: "61", category: "acai", categoryLabel: "Açaí e Cremes", name: "#61 Açaí & Cremes 150 ml", price: 10.0, priceNote: "4 complementos + 1 cobertura", description: "Monte do seu jeito: 10 sabores de cremes + 4 complementos inclusos + 1 cobertura à escolha.", image: "./assets/images/acai-200.jpg", prepTime: "8–12 min", rating: 5.0, featured: false, optionGroups: ACAI_OPTION_GROUPS },
  { id: "acai-200", code: "62", category: "acai", categoryLabel: "Açaí e Cremes", name: "#62 Açaí & Cremes 200 ml", price: 12.0, priceNote: "4 complementos + 1 cobertura", description: "Monte do seu jeito: 10 sabores de cremes + 4 complementos inclusos + 1 cobertura à escolha.", image: "./assets/images/acai-200.jpg", prepTime: "8–12 min", rating: 5.0, featured: false, optionGroups: ACAI_OPTION_GROUPS },
  { id: "acai-300", code: "63", category: "acai", categoryLabel: "Açaí e Cremes", name: "#63 Açaí & Cremes 300 ml", price: 17.0, priceNote: "4 complementos + 1 cobertura", description: "Monte do seu jeito: 10 sabores de cremes + 4 complementos inclusos + 1 cobertura à escolha.", image: "./assets/images/acai-500.jpg", prepTime: "8–12 min", rating: 5.0, featured: true, badge: "Monte o seu", optionGroups: ACAI_OPTION_GROUPS },
  { id: "acai-400", code: "64", category: "acai", categoryLabel: "Açaí e Cremes", name: "#64 Açaí & Cremes 400 ml", price: 19.0, priceNote: "4 complementos + 1 cobertura", description: "Monte do seu jeito: 10 sabores de cremes + 4 complementos inclusos + 1 cobertura à escolha.", image: "./assets/images/acai-500.jpg", prepTime: "8–12 min", rating: 5.0, featured: false, optionGroups: ACAI_OPTION_GROUPS },
  { id: "acai-500", code: "65", category: "acai", categoryLabel: "Açaí e Cremes", name: "#65 Açaí & Cremes 500 ml", price: 26.0, priceNote: "4 complementos + 1 cobertura", description: "Monte do seu jeito: 10 sabores de cremes + 4 complementos inclusos + 1 cobertura à escolha.", image: "./assets/images/acai-500.jpg", prepTime: "8–12 min", rating: 5.0, featured: false, optionGroups: ACAI_OPTION_GROUPS }
];

const RECENT_SEARCH_DEFAULTS = ["Nordestino", "Costela", "Smash", "Pastel", "Baguet", "Suco", "Açaí"];
const UPSELL_IDS = ["beb-27", "petisco-14", "suco-35", "acai-200"];

// Compatibilidade com o Painel do Lojista
window.MANA_DATA = {
  STORE: {
    name: STORE_CONFIG.name,
    subtitle: STORE_CONFIG.subtitle,
    slogan: STORE_CONFIG.slogan,
    whatsapp: STORE_CONFIG.whatsappNumber,
    whatsappDisplay: STORE_CONFIG.whatsappDisplay
  },
  CATEGORIES,
  CATALOG: MENU_ITEMS.map((m) => ({
    ...m,
    shortDesc: m.description
  }))
};
