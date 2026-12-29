// ============================================================
// Varandinha Nordestina — Dados do Estabelecimento e Cardápio
// ============================================================

const STORE_CONFIG = {
  name: 'Varandinha Nordestina',
  shortName: 'Varandinha',
  slogan: 'Sabor nordestino que dá gosto!',
  tagline: 'Comida boa, gente boa, nordeste sempre!',
  whatsappNumber: '5584992067898',
  whatsappDisplay: '(84) 99206-7898',
  deliveryFee: 5.00,
  deliveryTime: '20 – 35 min',
  pickupTime: '15 – 20 min',
  addressShort: 'Principal de Pitangui, próx. à farmácia',
  addressFull: 'Principal de Pitangui, próximo à farmácia — Extremoz, RN, 59575-000',
  mapsQuery: 'Principal de Pitangui, Extremoz, Rio Grande do Norte, 59575-000',
  rating: '4.9',
  reviewCount: 186,
  hours: 'Terça a Domingo • 17h30 às 23h00',
  paymentMethods: [
    { id: 'pix', label: 'Pix', desc: 'Rápido e sem taxas • enviamos a chave no WhatsApp', icon: 'pix' },
    { id: 'cartao', label: 'Cartão na Entrega', desc: 'Crédito ou Débito (levamos a maquininha)', icon: 'card' },
    { id: 'dinheiro', label: 'Dinheiro', desc: 'Informe se precisa de troco', icon: 'cash' }
  ]
};

const CATEGORIES = [
  { id: 'todos', name: 'Todos', emoji: '🌵' },
  { id: 'tapiocas', name: 'Tapiocas', emoji: '🫓' },
  { id: 'cuscuz', name: 'Cuscuz', emoji: '🌽' },
  { id: 'porcoes', name: 'Porções', emoji: '🍤' },
  { id: 'lanches', name: 'Lanches', emoji: '🥟' },
  { id: 'sopas', name: 'Sopas', emoji: '🍲' },
  { id: 'bebidas', name: 'Bebidas', emoji: '🥤' }
];

// Opções reutilizáveis de personalização conforme cardápio oficial
const TAPIOCA_SECOND_FILLING = ['Carne', 'Frango', 'Calabresa', 'Ovo'];

const EXTRA_OVOS = {
  id: 'adicional-ovos',
  title: 'Adicional',
  subtitle: 'Opcional',
  type: 'addon',
  required: false,
  items: [
    { id: 'ovos', label: 'Ovos', price: 2.00 }
  ]
};

const PETISCO_SIDE = {
  id: 'acompanhamento',
  title: 'Escolha o acompanhamento',
  subtitle: 'Obrigatório • Escolha 1',
  type: 'radio',
  required: true,
  items: [
    { id: 'batata-frita', label: 'Batata Frita', price: 0 },
    { id: 'macaxeira-frita', label: 'Macaxeira Frita', price: 0 }
  ]
};

const MINI_PIZZA_FLAVOR = {
  id: 'sabor',
  title: 'Escolha o sabor',
  subtitle: 'Obrigatório • Escolha 1',
  type: 'radio',
  required: true,
  items: [
    { id: 'carne', label: 'Carne', price: 0 },
    { id: 'frango', label: 'Frango', price: 0 },
    { id: 'calabresa', label: 'Calabresa', price: 0 },
    { id: 'queijo', label: 'Queijo', price: 0 }
  ]
};

const PASTEL_FLAVOR = {
  id: 'sabor',
  title: 'Escolha o sabor',
  subtitle: 'Obrigatório • Escolha 1',
  type: 'radio',
  required: true,
  items: [
    { id: 'frango', label: 'Frango', price: 0 },
    { id: 'carne', label: 'Carne', price: 0 },
    { id: 'queijo', label: 'Queijo', price: 0 },
    { id: 'calabresa', label: 'Calabresa', price: 0 },
    { id: 'misto', label: 'Misto (informar nas obs.)', price: 0 }
  ]
};

const REFRI_FLAVOR = {
  id: 'sabor-refri',
  title: 'Preferência de sabor',
  subtitle: 'Sujeito à disponibilidade',
  type: 'radio',
  required: false,
  items: [
    { id: 'coca-cola', label: 'Coca-Cola', price: 0 },
    { id: 'guarana', label: 'Guaraná Antarctica', price: 0 },
    { id: 'fanta-laranja', label: 'Fanta Laranja', price: 0 },
    { id: 'consultar', label: 'Consultar disponíveis no WhatsApp', price: 0 }
  ]
};

function makeTapiocaRecheiosGroup(mainFlavor) {
  const secondOptions = TAPIOCA_SECOND_FILLING.filter((f) => f !== mainFlavor);
  return [
    {
      id: 'qtd-recheios',
      title: 'Quantidade de recheios',
      subtitle: 'Obrigatório • Escolha 1',
      type: 'radio',
      required: true,
      items: [
        { id: '1-recheio', label: `1 recheio (${mainFlavor})`, price: 0 },
        { id: '2-recheios', label: '2 recheios (combinado)', price: 3.00, triggersGroup: 'segundo-recheio' }
      ]
    },
    {
      id: 'segundo-recheio',
      title: 'Escolha o 2º recheio',
      subtitle: 'Obrigatório para 2 recheios',
      type: 'radio',
      required: true,
      conditionalOn: { groupId: 'qtd-recheios', itemId: '2-recheios' },
      items: secondOptions.map((flavor) => ({
        id: flavor.toLowerCase(),
        label: flavor,
        price: 0
      }))
    },
    EXTRA_OVOS
  ];
}

// ============================================================
// TODOS OS 27 PRODUTOS DO CARDÁPIO OFICIAL
// ============================================================
const MENU_ITEMS = [
  // -------------------- TAPIOCAS (5) --------------------
  {
    id: 'tapioca-carne',
    category: 'tapiocas',
    name: 'Tapioca de Carne',
    price: 10.00,
    priceNote: '1 recheio R$ 10 • 2 recheios R$ 13',
    description: 'Goma fresquinha feita na hora com recheio generoso de carne temperada no ponto nordestino. Opção de 1 ou 2 recheios.',
    image: './assets/images/tapioca-carne.jpg',
    prepTime: '10–15 min',
    rating: 4.9,
    featured: true,
    badge: 'Mais Pedida',
    optionGroups: makeTapiocaRecheiosGroup('Carne')
  },
  {
    id: 'tapioca-frango',
    category: 'tapiocas',
    name: 'Tapioca de Frango',
    price: 10.00,
    priceNote: '1 recheio R$ 10 • 2 recheios R$ 13',
    description: 'Tapioca macia e quentinha com frango desfiado bem temperado. Escolha 1 ou 2 recheios e adicione ovos se preferir.',
    image: './assets/images/tapioca-frango.jpg',
    prepTime: '10–15 min',
    rating: 4.8,
    featured: false,
    optionGroups: makeTapiocaRecheiosGroup('Frango')
  },
  {
    id: 'tapioca-calabresa',
    category: 'tapiocas',
    name: 'Tapioca de Calabresa',
    price: 10.00,
    priceNote: '1 recheio R$ 10 • 2 recheios R$ 13',
    description: 'Tapioca artesanal recheada com calabresa douradinha e saborosa. Disponível com 1 ou 2 recheios.',
    image: './assets/images/tapioca-carne.jpg',
    prepTime: '10–15 min',
    rating: 4.8,
    featured: false,
    optionGroups: makeTapiocaRecheiosGroup('Calabresa')
  },
  {
    id: 'tapioca-ovo',
    category: 'tapiocas',
    name: 'Tapioca de Ovo',
    price: 8.00,
    description: 'Clássica tapioca nordestina leve e saborosa recheada com ovo feito na hora (1 recheio).',
    image: './assets/images/tapioca-frango.jpg',
    prepTime: '10–15 min',
    rating: 4.7,
    featured: false,
    optionGroups: [EXTRA_OVOS]
  },
  {
    id: 'tapioca-camarao',
    category: 'tapiocas',
    name: 'Tapioca de Camarão',
    price: 15.00,
    description: 'Tapioca especial recheada com camarão salteado no tempero da casa. Uma explosão de sabor potiguar!',
    image: './assets/images/tapioca-camarao.jpg',
    prepTime: '12–18 min',
    rating: 4.9,
    featured: true,
    badge: 'Especial',
    optionGroups: [EXTRA_OVOS]
  },

  // -------------------- CUSCUZ (4) --------------------
  {
    id: 'cuscuz-nata',
    category: 'cuscuz',
    name: 'Cuscuz Recheado na Nata',
    price: 25.00,
    description: 'Cuscuz fofinho e cremoso recheado na nata nordestina. Acompanha vinagrete fresquinho e uma fatia dourada de queijo coalho.',
    image: './assets/images/cuscuz-nata.jpg',
    prepTime: '15–20 min',
    rating: 5.0,
    featured: true,
    badge: 'Favorito 🔥',
    optionGroups: [EXTRA_OVOS]
  },
  {
    id: 'cuscuz-charque',
    category: 'cuscuz',
    name: 'Cuscuz Recheado com Carne de Charque',
    price: 25.00,
    description: 'Cuscuz nordestino bem recheado com carne de charque desfiada e acebolada. Acompanha vinagrete e uma fatia de queijo coalho.',
    image: './assets/images/cuscuz-real.jpg',
    prepTime: '15–20 min',
    rating: 4.9,
    featured: true,
    badge: 'Foto Real',
    optionGroups: [EXTRA_OVOS]
  },
  {
    id: 'cuscuz-frango',
    category: 'cuscuz',
    name: 'Cuscuz com Frango',
    price: 17.00,
    description: 'Cuscuz amarelinho no vapor servido com frango desfiado temperado. Acompanha vinagrete e uma fatia de queijo coalho.',
    image: './assets/images/cuscuz-real.jpg',
    prepTime: '15–20 min',
    rating: 4.8,
    featured: false,
    optionGroups: [EXTRA_OVOS]
  },
  {
    id: 'cuscuz-calabresa',
    category: 'cuscuz',
    name: 'Cuscuz com Calabresa',
    price: 17.00,
    description: 'Cuscuz quentinho com calabresa frita saborosa. Acompanha vinagrete e uma fatia de queijo coalho.',
    image: './assets/images/cuscuz-real.jpg',
    prepTime: '15–20 min',
    rating: 4.8,
    featured: false,
    optionGroups: [EXTRA_OVOS]
  },

  // -------------------- PORÇÕES (8) --------------------
  {
    id: 'petisco-carne-sol',
    category: 'porcoes',
    name: 'Petisco de Fritas com Carne de Sol',
    price: 50.00,
    description: 'Prato generoso com carne de sol macia na chapa, salada de alface com tomate e acompanhamento à sua escolha: batata frita ou macaxeira.',
    image: './assets/images/petisco-carne-sol.jpg',
    prepTime: '20–30 min',
    rating: 5.0,
    featured: true,
    badge: 'Foto Real ⭐',
    optionGroups: [PETISCO_SIDE]
  },
  {
    id: 'petisco-camarao',
    category: 'porcoes',
    name: 'Petisco de Fritas com Camarão',
    price: 65.00,
    description: 'Tábua caprichada de camarão dourado, salada fresca de alface com tomate e cebola, mais batata frita ou macaxeira.',
    image: './assets/images/petisco-camarao.jpg',
    prepTime: '20–30 min',
    rating: 5.0,
    featured: true,
    badge: 'Foto Real 🔥',
    optionGroups: [PETISCO_SIDE]
  },
  {
    id: 'petisco-calabresa',
    category: 'porcoes',
    name: 'Petisco de Fritas com Calabresa',
    price: 40.00,
    description: 'Acompanha calabresa acebolada bem dourada, salada de alface e batata frita ou macaxeira.',
    image: './assets/images/petisco-calabresa.jpg',
    prepTime: '18–25 min',
    rating: 4.8,
    featured: false,
    optionGroups: [PETISCO_SIDE]
  },
  {
    id: 'petisco-frango',
    category: 'porcoes',
    name: 'Petisco de Fritas com Frango',
    price: 40.00,
    description: 'Acompanha tiras de frango temperado, salada de alface e batata frita ou macaxeira.',
    image: './assets/images/petisco-frango.jpg',
    prepTime: '18–25 min',
    rating: 4.8,
    featured: false,
    optionGroups: [PETISCO_SIDE]
  },
  {
    id: 'batata-frita-simples',
    category: 'porcoes',
    name: 'Batata Frita Simples',
    price: 15.00,
    description: 'Porção crocante, dourada e sequinha de batata frita feita na hora.',
    image: './assets/images/batata-frita.jpg',
    prepTime: '12–15 min',
    rating: 4.8,
    featured: false,
    optionGroups: []
  },
  {
    id: 'macaxeira-frita',
    category: 'porcoes',
    name: 'Macaxeira Frita',
    price: 15.00,
    description: 'Porção de macaxeira nordestina crocante por fora e macia por dentro.',
    image: './assets/images/macaxeira-frita.jpg',
    prepTime: '12–18 min',
    rating: 4.9,
    featured: false,
    optionGroups: []
  },
  {
    id: 'arroz-leite-pacoca',
    category: 'porcoes',
    name: 'Arroz de Leite com Paçoca de Carne',
    price: 17.00,
    description: 'Clássico potiguar: arroz de leite cremoso acompanhado de paçoca de carne bem temperada. Serve uma pessoa.',
    image: './assets/images/arroz-leite-pacoca.jpg',
    prepTime: '15–20 min',
    rating: 4.9,
    featured: true,
    badge: 'Regional',
    optionGroups: []
  },
  {
    id: 'picado',
    category: 'porcoes',
    name: 'Picado',
    price: 20.00,
    description: 'Tradicional picado nordestino com tempero caseiro marcante. Serve uma pessoa.',
    image: './assets/images/picado-nordestino.jpg',
    prepTime: '15–20 min',
    rating: 4.9,
    featured: false,
    optionGroups: []
  },

  // -------------------- LANCHES (4) --------------------
  {
    id: 'mini-pizza',
    category: 'lanches',
    name: 'Mini Pizza',
    price: 8.50,
    description: 'Massa macia e borda dourada nos sabores: carne, frango, calabresa ou queijo.',
    image: './assets/images/mini-pizza.jpg',
    prepTime: '12–18 min',
    rating: 4.8,
    featured: false,
    optionGroups: [MINI_PIZZA_FLAVOR]
  },
  {
    id: 'mini-pizza-camarao',
    category: 'lanches',
    name: 'Mini Pizza de Camarão',
    price: 10.00,
    description: 'Mini pizza artesanal com queijo derretido e recheio saboroso de camarão.',
    image: './assets/images/mini-pizza.jpg',
    prepTime: '12–18 min',
    rating: 4.9,
    featured: false,
    optionGroups: []
  },
  {
    id: 'porcao-pastel',
    category: 'lanches',
    name: 'Porção de Pastel',
    price: 25.00,
    description: 'Porção quentinha e crocante de pastéis. Sabores: frango, carne, queijo ou calabresa.',
    image: './assets/images/porcao-pastel.jpg',
    prepTime: '15–20 min',
    rating: 4.9,
    featured: true,
    badge: 'Crocante',
    optionGroups: [PASTEL_FLAVOR]
  },
  {
    id: 'porcao-pastel-camarao',
    category: 'lanches',
    name: 'Porção de Pastel de Camarão',
    price: 30.00,
    description: 'Porção especial de pastéis bem recheados com camarão temperado.',
    image: './assets/images/porcao-pastel.jpg',
    prepTime: '15–22 min',
    rating: 4.9,
    featured: false,
    optionGroups: []
  },

  // -------------------- SOPAS (2) --------------------
  {
    id: 'sopa-charque',
    category: 'sopas',
    name: 'Sopa de Carne de Charque',
    price: 15.00,
    description: 'Sopa encorpada e quentinha feita com carne de charque selecionada. Acompanha uma torrada crocante.',
    image: './assets/images/sopa-nordestina.jpg',
    prepTime: '10–15 min',
    rating: 4.9,
    featured: false,
    optionGroups: []
  },
  {
    id: 'sopa-costela',
    category: 'sopas',
    name: 'Sopa de Costela',
    price: 15.00,
    description: 'Caldo rico e saboroso de costela cozida lentamente com tempero nordestino. Acompanha uma torrada crocante.',
    image: './assets/images/sopa-nordestina.jpg',
    prepTime: '10–15 min',
    rating: 4.9,
    featured: false,
    optionGroups: []
  },

  // -------------------- BEBIDAS (4) --------------------
  {
    id: 'agua-mineral',
    category: 'bebidas',
    name: 'Água Mineral',
    price: 2.50,
    description: 'Garrafa de água mineral bem gelada.',
    image: './assets/images/bebidas-geladas.jpg',
    prepTime: 'Imediato',
    rating: 4.9,
    featured: false,
    optionGroups: []
  },
  {
    id: 'refrigerante-lata',
    category: 'bebidas',
    name: 'Refrigerante em Lata',
    price: 6.50,
    description: 'Refrigerante lata 350ml super gelado. Consulte as opções disponíveis.',
    image: './assets/images/bebidas-geladas.jpg',
    prepTime: 'Imediato',
    rating: 4.8,
    featured: false,
    optionGroups: [REFRI_FLAVOR]
  },
  {
    id: 'refrigerante-1l',
    category: 'bebidas',
    name: 'Refrigerante 1 Litro',
    price: 10.00,
    description: 'Refrigerante 1 litro gelado, ideal para compartilhar com petiscos ou porções.',
    image: './assets/images/bebidas-geladas.jpg',
    prepTime: 'Imediato',
    rating: 4.8,
    featured: false,
    optionGroups: [REFRI_FLAVOR]
  },
  {
    id: 'cafe',
    category: 'bebidas',
    name: 'Café',
    price: 4.50,
    description: 'Café nordestino quentinho passado na hora — perfeito com cuscuz ou tapioca.',
    image: './assets/images/cafe-nordestino.jpg',
    prepTime: '5 min',
    rating: 4.9,
    featured: false,
    optionGroups: []
  }
];

const RECENT_SEARCH_DEFAULTS = [
  'Cuscuz',
  'Tapioca',
  'Camarão',
  'Carne de Sol',
  'Pastel',
  'Sopa',
  'Macaxeira'
];

const UPSELL_IDS = ['refrigerante-lata', 'agua-mineral', 'batata-frita-simples', 'cafe'];
