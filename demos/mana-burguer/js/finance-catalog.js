/**
 * Burger Delivery — Catálogo Completo de Insumos & Fichas Técnicas do Cardápio
 * Alimenta o Painel Financeiro (Despesas de Compra, CMV e Lucro Líquido em lojista.html).
 */
window.MANA_FINANCE_CATALOG = (function () {
  const SUPPLY_CATEGORIES = [
    { id: "carnes", label: "Carnes & Proteínas", icon: "🥩", color: "#B91C1C" },
    { id: "paes_massas", label: "Pães & Massas", icon: "🍔", color: "#D97706" },
    { id: "queijos_molhos", label: "Queijos, Molhos & Salada", icon: "🧀", color: "#EA580C" },
    { id: "petiscos_frituras", label: "Batata, Macaxeira & Óleo", icon: "🍟", color: "#CA8A04" },
    { id: "bebidas_polpas", label: "Bebidas, Polpas & Leite", icon: "🥤", color: "#0284C7" },
    { id: "acai_sobremesas", label: "Açaí, Cremes & Sobremesas", icon: "🍨", color: "#7C3AED" },
    { id: "embalagens", label: "Embalagens & Descartáveis", icon: "📦", color: "#0F766E" },
    { id: "operacional", label: "Operacional & Gás", icon: "🔥", color: "#475569" }
  ];

  const DEFAULT_SUPPLIES = [
    // 1. Carnes & Proteínas
    {
      id: "carne-blend",
      category: "carnes",
      name: "Blend Bovino Artesanal (100g)",
      packLabel: "Kg (10 discos de 100g)",
      defaultPrice: 44.0,
      defaultYield: 10,
      portionLabel: "1 disco 100g",
      usedIn: "Todos os Burguers Artesanais e Lanches"
    },
    {
      id: "carne-costela",
      category: "carnes",
      name: "Costela Bovina Desfiada",
      packLabel: "Kg pronto",
      defaultPrice: 54.0,
      defaultYield: 6.5,
      portionLabel: "porção 150g",
      usedIn: "Costela Bruta Especial (#11)"
    },
    {
      id: "carne-sol",
      category: "carnes",
      name: "Carne de Sol Desfiada",
      packLabel: "Kg",
      defaultPrice: 58.0,
      defaultYield: 10,
      portionLabel: "porção 100g",
      usedIn: "Nordestino o Brabo, Lampião e Pastel Carne de Sol"
    },
    {
      id: "bacon-fatiado",
      category: "carnes",
      name: "Bacon Fatiado / Cubos",
      packLabel: "Kg",
      defaultPrice: 42.0,
      defaultYield: 20,
      portionLabel: "porção 50g",
      usedIn: "Smash Bacon, Costela Bruta, X-Bacon e Petiscos"
    },
    {
      id: "frango-file",
      category: "carnes",
      name: "Peito de Frango / Empanado",
      packLabel: "Kg",
      defaultPrice: 24.0,
      defaultYield: 8,
      portionLabel: "porção 125g",
      usedIn: "Farol Chicken, Frango Especial, Baguet e Pastel de Frango"
    },
    {
      id: "camarao-limpo",
      category: "carnes",
      name: "Camarão Limpo (Filé)",
      packLabel: "Kg",
      defaultPrice: 68.0,
      defaultYield: 5,
      portionLabel: "porção 200g",
      usedIn: "Supreme Shrimp, Camarão à Milanesa, Baguet e Pastel"
    },
    {
      id: "arraia-desfiada",
      category: "carnes",
      name: "Carne de Arraia Temperada",
      packLabel: "Kg",
      defaultPrice: 38.0,
      defaultYield: 10,
      portionLabel: "porção 100g",
      usedIn: "Pastel de Arraia P e G (#44 / #51)"
    },
    {
      id: "presunto-fatiado",
      category: "carnes",
      name: "Presunto Fatiado",
      packLabel: "Kg",
      defaultPrice: 28.0,
      defaultYield: 25,
      portionLabel: "porção 40g",
      usedIn: "Bauru, X-Bacon, Pastel Misto e Pastel Pizza"
    },

    // 2. Pães & Massas
    {
      id: "pao-brioche",
      category: "paes_massas",
      name: "Pão Brioche Artesanal",
      packLabel: "Pacote c/ 12 un",
      defaultPrice: 26.4,
      defaultYield: 12,
      portionLabel: "1 unidade",
      usedIn: "Todos os 12 Burguers Artesanais"
    },
    {
      id: "pao-baguet",
      category: "paes_massas",
      name: "Pão Baguet Especial",
      packLabel: "Pacote c/ 10 un",
      defaultPrice: 22.0,
      defaultYield: 10,
      portionLabel: "1 unidade",
      usedIn: "Baguets de Camarão, Carne e Frango (#21-#23)"
    },
    {
      id: "pao-tradicional",
      category: "paes_massas",
      name: "Pão Bola Tradicional",
      packLabel: "Pacote c/ 12 un",
      defaultPrice: 12.0,
      defaultYield: 12,
      portionLabel: "1 unidade",
      usedIn: "Bauru, X-Bacon e X-Salada (#24-#26)"
    },
    {
      id: "massa-pastel",
      category: "paes_massas",
      name: "Massa de Pastel (Rolo 2kg)",
      packLabel: "Rolo 2 kg",
      defaultPrice: 28.0,
      defaultYield: 28,
      portionLabel: "1 folha média",
      usedIn: "Todos os Pastéis Fritos P e G (#42-#54)"
    },

    // 3. Queijos, Molhos & Salada
    {
      id: "queijo-cheddar",
      category: "queijos_molhos",
      name: "Queijo Cheddar (Fatiado / Cremoso)",
      packLabel: "Pacote / Bisnaga 1,5 kg",
      defaultPrice: 45.0,
      defaultYield: 35,
      portionLabel: "porção 42g",
      usedIn: "Burguers, Batata c/ Bacon e Frango Especial"
    },
    {
      id: "queijo-coalho",
      category: "queijos_molhos",
      name: "Queijo Coalho Regional",
      packLabel: "Kg",
      defaultPrice: 44.0,
      defaultYield: 16,
      portionLabel: "fatia 60g",
      usedIn: "Nordestino o Brabo, Lampião e Costela Bruta"
    },
    {
      id: "queijo-mussarela",
      category: "queijos_molhos",
      name: "Queijo Mussarela / Prato",
      packLabel: "Kg",
      defaultPrice: 42.0,
      defaultYield: 22,
      portionLabel: "porção 45g",
      usedIn: "Burguers, Baguets, Lanches e Pastéis"
    },
    {
      id: "molhos-especiais",
      category: "queijos_molhos",
      name: "Molhos da Casa (BBQ, Agridoce, Branco, Picante)",
      packLabel: "Galão / Receita 2 L",
      defaultPrice: 36.0,
      defaultYield: 60,
      portionLabel: "porção 33ml",
      usedIn: "Todos os Burguers, Baguets e Croquete Artesanal"
    },
    {
      id: "hortifruti-salada",
      category: "queijos_molhos",
      name: "Salada (Alface, Tomate, Cebola) & Ovos",
      packLabel: "Kit Diário",
      defaultPrice: 48.0,
      defaultYield: 55,
      portionLabel: "porção lanche",
      usedIn: "Burguers, Baguets e Lanches Tradicionais"
    },

    // 4. Batata, Macaxeira & Óleo
    {
      id: "batata-congelada",
      category: "petiscos_frituras",
      name: "Batata Palito Pré-Frita (2 kg)",
      packLabel: "Pacote 2 kg",
      defaultPrice: 32.0,
      defaultYield: 10,
      portionLabel: "porção 200g",
      usedIn: "Porções de Batata e acompanhamentos dos Burguers"
    },
    {
      id: "macaxeira-raiz",
      category: "petiscos_frituras",
      name: "Macaxeira Descascada",
      packLabel: "Pacote 2 kg",
      defaultPrice: 18.0,
      defaultYield: 6,
      portionLabel: "porção 330g",
      usedIn: "Macaxeira Fritas (#13)"
    },
    {
      id: "oleo-fritura",
      category: "petiscos_frituras",
      name: "Gordura / Óleo de Fritura (Balde 15L)",
      packLabel: "Balde 15 L",
      defaultPrice: 135.0,
      defaultYield: 180,
      portionLabel: "rateio por fritura",
      usedIn: "Pastéis, Batatas, Macaxeira, Camarão e Croquetes"
    },

    // 5. Bebidas, Polpas & Leite
    {
      id: "refri-lata",
      category: "bebidas_polpas",
      name: "Refrigerante Lata 350ml (Fardo c/ 12)",
      packLabel: "Fardo 12 un",
      defaultPrice: 38.4,
      defaultYield: 12,
      portionLabel: "1 lata",
      usedIn: "Coca-Cola Lata e Guaraná Lata (#27-#28)"
    },
    {
      id: "refri-1l",
      category: "bebidas_polpas",
      name: "Refrigerante 1 Litro (Fardo c/ 6)",
      packLabel: "Fardo 6 un",
      defaultPrice: 39.0,
      defaultYield: 6,
      portionLabel: "1 garrafa 1L",
      usedIn: "Coca-Cola 1L, Pepsi 1L e Guaraná 1L (#29-#31)"
    },
    {
      id: "refri-2l",
      category: "bebidas_polpas",
      name: "Refrigerante 2 Litros (Fardo c/ 6)",
      packLabel: "Fardo 6 un",
      defaultPrice: 57.0,
      defaultYield: 6,
      portionLabel: "1 garrafa 2L",
      usedIn: "Coca-Cola 2L e Guaraná 2L (#32-#33)"
    },
    {
      id: "agua-mineral",
      category: "bebidas_polpas",
      name: "Água Mineral 500ml (Fardo c/ 12)",
      packLabel: "Fardo 12 un",
      defaultPrice: 14.4,
      defaultYield: 12,
      portionLabel: "1 garrafa",
      usedIn: "Água com Gás e sem Gás (#55-#56)"
    },
    {
      id: "polpa-frutas",
      category: "bebidas_polpas",
      name: "Polpas de Frutas Naturais (Pct 10 un)",
      packLabel: "Pacote 10x100g",
      defaultPrice: 22.0,
      defaultYield: 10,
      portionLabel: "1 polpa 100g",
      usedIn: "Sucos de Maracujá, Uva, Graviola, Acerola, Cajá e Cajú"
    },
    {
      id: "leite-integral",
      category: "bebidas_polpas",
      name: "Leite Integral (Caixa c/ 12 L)",
      packLabel: "Caixa 12 L",
      defaultPrice: 60.0,
      defaultYield: 48,
      portionLabel: "250 ml",
      usedIn: "Sucos ao Leite, Energéticos e Milk Shakes"
    },

    // 6. Açaí, Cremes & Sobremesas
    {
      id: "creme-acai",
      category: "acai_sobremesas",
      name: "Açaí & Cremes Variados (Balde 5L)",
      packLabel: "Balde 5 L",
      defaultPrice: 66.0,
      defaultYield: 25,
      portionLabel: "porção 200ml",
      usedIn: "Açaí e Cremes 150ml a 500ml (#61-#65)"
    },
    {
      id: "complementos-acai",
      category: "acai_sobremesas",
      name: "Mix Complementos (Granola, Castanha, Ninho, M&M's, Ovomaltine)",
      packLabel: "Kit Reposição 1 kg",
      defaultPrice: 38.0,
      defaultYield: 45,
      portionLabel: "porção mix",
      usedIn: "Açaí e Cremes (#61-#65) e Milk Shake Maltine"
    },
    {
      id: "coberturas-sorvete",
      category: "acai_sobremesas",
      name: "Coberturas, Sorvete Base & Xarope Guaraná",
      packLabel: "Kit 2 L / Balde",
      defaultPrice: 44.0,
      defaultYield: 40,
      portionLabel: "porção cobertura/base",
      usedIn: "Açaí, Energéticos (#57-#60) e Milk Shakes (#66-#68)"
    },

    // 7. Embalagens & Descartáveis
    {
      id: "emb-burger",
      category: "embalagens",
      name: "Embalagem Burger / Papel Acoplado + Sacola",
      packLabel: "Cento (100 un)",
      defaultPrice: 65.0,
      defaultYield: 100,
      portionLabel: "1 kit lanche",
      usedIn: "Burguers, Baguets e Lanches"
    },
    {
      id: "emb-petisco-copo",
      category: "embalagens",
      name: "Embalagens Petisco, Pastel e Copos Açaí/Shake",
      packLabel: "Cento (100 un)",
      defaultPrice: 72.0,
      defaultYield: 100,
      portionLabel: "1 embalagem",
      usedIn: "Petiscos, Pastéis, Sucos, Açaí e Shakes"
    },

    // 8. Operacional
    {
      id: "op-gas",
      category: "operacional",
      name: "Gás de Cozinha (Botijão P13 / P45)",
      packLabel: "Recarga P13",
      defaultPrice: 120.0,
      defaultYield: 120,
      portionLabel: "rateio por pedido",
      usedIn: "Chapa e fritadeira"
    }
  ];

  function getSupplyEffective(supply, customCosts) {
    const custom = customCosts && customCosts[supply.id];
    const price = custom && Number(custom.price) > 0 ? Number(custom.price) : supply.defaultPrice;
    const yieldCount = custom && Number(custom.yield) > 0 ? Number(custom.yield) : supply.defaultYield;
    const unitCost = yieldCount > 0 ? price / yieldCount : price;
    return {
      ...supply,
      price,
      yield: yieldCount,
      unitCost,
      isCustom: Boolean(custom)
    };
  }

  function getResolvedSupplies(customCosts) {
    return DEFAULT_SUPPLIES.map((s) => getSupplyEffective(s, customCosts));
  }

  // Fichas técnicas principais (todos os itens do cardápio)
  const MENU_RECIPES = [
    {
      productId: "burger-01",
      name: "#01 Anéis BBQ",
      categoryLabel: "Burguers Artesanais",
      salePrice: 25.9,
      compositionText: "Brioche + Carne 100g + Cheddar + Cebola Empanada + BBQ/Branco + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-blend"].unitCost + m["queijo-cheddar"].unitCost + 1.8 + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-02",
      name: "#02 Nordestino o Brabo",
      categoryLabel: "Burguers Artesanais",
      salePrice: 35.5,
      compositionText: "Brioche + Carne 100g + Carne de Sol + Queijo Prato/Coalho + Melaço + Batata + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-blend"].unitCost + 0.7 * m["carne-sol"].unitCost + m["queijo-coalho"].unitCost + 0.6 * m["queijo-mussarela"].unitCost + 0.6 * m["batata-congelada"].unitCost + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-03",
      name: "#03 Smash Bacon",
      categoryLabel: "Burguers Artesanais",
      salePrice: 30.0,
      compositionText: "Brioche + Carne 100g + Bacon + Cheddar + Mussarela + Batata + Salada + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-blend"].unitCost + m["bacon-fatiado"].unitCost + m["queijo-cheddar"].unitCost + 0.6 * m["queijo-mussarela"].unitCost + 0.55 * m["batata-congelada"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-04",
      name: "#04 Smash Búrguer",
      categoryLabel: "Burguers Artesanais",
      salePrice: 24.9,
      compositionText: "Brioche + Carne 100g + Cheddar + Mussarela + Salada + Molho + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-blend"].unitCost + m["queijo-cheddar"].unitCost + 0.6 * m["queijo-mussarela"].unitCost + m["hortifruti-salada"].unitCost + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-05",
      name: "#05 Smash Duplo",
      categoryLabel: "Burguers Artesanais",
      salePrice: 30.9,
      compositionText: "Brioche + 2 Carnes 100g + Cheddar + Mussarela + Salada + Batata + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + 2 * m["carne-blend"].unitCost + m["queijo-cheddar"].unitCost + 0.6 * m["queijo-mussarela"].unitCost + 0.55 * m["batata-congelada"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-06",
      name: "#06 Smash Triplo",
      categoryLabel: "Burguers Artesanais",
      salePrice: 37.9,
      compositionText: "Brioche + 3 Carnes 100g + Cheddar + Mussarela + Salada + Batata + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + 3 * m["carne-blend"].unitCost + 1.3 * m["queijo-cheddar"].unitCost + 0.8 * m["queijo-mussarela"].unitCost + 0.55 * m["batata-congelada"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-07",
      name: "#07 Pratagi",
      categoryLabel: "Burguers Artesanais",
      salePrice: 30.7,
      compositionText: "Brioche + Carne Recheada 200g + Mussarela + Salada + Molho + Batata + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + 2 * m["carne-blend"].unitCost + 1.1 * m["queijo-mussarela"].unitCost + 0.55 * m["batata-congelada"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-08",
      name: "#08 Crispy Cheese Artesanal",
      categoryLabel: "Burguers Artesanais",
      salePrice: 25.9,
      compositionText: "Brioche + Carne 100g + Queijo Empanado + Salada + Molho + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-blend"].unitCost + 1.2 * m["queijo-coalho"].unitCost + m["hortifruti-salada"].unitCost + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-09",
      name: "#09 Farol Chicken",
      categoryLabel: "Burguers Artesanais",
      salePrice: 20.3,
      compositionText: "Brioche + Frango Grelhado + Mussarela + Salada + Molho Especial + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["frango-file"].unitCost + 0.7 * m["queijo-mussarela"].unitCost + m["hortifruti-salada"].unitCost + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-10",
      name: "#10 Lampião",
      categoryLabel: "Burguers Artesanais",
      salePrice: 32.8,
      compositionText: "Brioche + Carne 100g + Coalho + Carne de Sol + Molho Picante + Batata + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-blend"].unitCost + 0.65 * m["carne-sol"].unitCost + m["queijo-coalho"].unitCost + 0.55 * m["batata-congelada"].unitCost + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-11",
      name: "#11 Costela Bruta Especial",
      categoryLabel: "Burguers Artesanais",
      salePrice: 39.9,
      compositionText: "Brioche + Costela 150g + Coalho + Cheddar + Bacon + BBQ + Cebola Grelhada + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-costela"].unitCost + m["queijo-coalho"].unitCost + m["queijo-cheddar"].unitCost + m["bacon-fatiado"].unitCost + m["molhos-especiais"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "burger-12",
      name: "#12 Supreme Shrimp",
      categoryLabel: "Burguers Artesanais",
      salePrice: 34.7,
      compositionText: "Pão + Carne 100g + Mussarela/Provolone + Shrimp Crocante + Batata + Emb.",
      calcCost: (m) => m["pao-brioche"].unitCost + m["carne-blend"].unitCost + 0.55 * m["camarao-limpo"].unitCost + 1.1 * m["queijo-mussarela"].unitCost + 0.55 * m["batata-congelada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "petisco-13",
      name: "#13 Macaxeira Fritas",
      categoryLabel: "Petiscos",
      salePrice: 16.5,
      compositionText: "Porção Macaxeira 330g + Óleo + Embalagem",
      calcCost: (m) => m["macaxeira-raiz"].unitCost + m["oleo-fritura"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "petisco-14",
      name: "#14 Batata Fritas",
      categoryLabel: "Petiscos",
      salePrice: 17.9,
      compositionText: "Batata 300g + Óleo + Embalagem",
      calcCost: (m) => 1.45 * m["batata-congelada"].unitCost + m["oleo-fritura"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "petisco-15",
      name: "#15 Batata c/ Bacon e Cheddar",
      categoryLabel: "Petiscos",
      salePrice: 24.8,
      compositionText: "Batata 300g + Bacon + Cheddar Cremoso + Óleo + Embalagem",
      calcCost: (m) => 1.45 * m["batata-congelada"].unitCost + 1.2 * m["bacon-fatiado"].unitCost + 1.5 * m["queijo-cheddar"].unitCost + m["oleo-fritura"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "petisco-16",
      name: "#16 Camarão à Milanesa com Fritas",
      categoryLabel: "Petiscos",
      salePrice: 57.7,
      compositionText: "Camarão 320g + Empanamento + Batata 300g + Óleo + Embalagem",
      calcCost: (m) => 1.6 * m["camarao-limpo"].unitCost + 1.4 * m["batata-congelada"].unitCost + 1.5 * m["oleo-fritura"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "petisco-17",
      name: "#17 Frango Especial c/ Batata, Bacon e Cheddar",
      categoryLabel: "Petiscos",
      salePrice: 55.0,
      compositionText: "Frango Empanado 400g + Batata 300g + Bacon + Cheddar + Óleo + Emb.",
      calcCost: (m) => 3.2 * m["frango-file"].unitCost + 1.5 * m["batata-congelada"].unitCost + 1.4 * m["bacon-fatiado"].unitCost + 1.8 * m["queijo-cheddar"].unitCost + 1.5 * m["oleo-fritura"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "petisco-19",
      name: "#19 Croquete Artesanal c/ Molho Especial",
      categoryLabel: "Petiscos",
      salePrice: 35.9,
      compositionText: "Porção Croquetes Artesanais + Molho Especial + Óleo + Emb.",
      calcCost: (m) => 2.1 * m["carne-blend"].unitCost + 2 * m["molhos-especiais"].unitCost + m["oleo-fritura"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "baguet-21",
      name: "#21 Baguet de Camarão",
      categoryLabel: "Baguets & Lanches",
      salePrice: 32.8,
      compositionText: "Pão Baguet + Camarão + Mussarela + Salada + Molho + Emb.",
      calcCost: (m) => m["pao-baguet"].unitCost + 0.8 * m["camarao-limpo"].unitCost + m["queijo-mussarela"].unitCost + m["hortifruti-salada"].unitCost + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "baguet-22",
      name: "#22 Baguet de Carne",
      categoryLabel: "Baguets & Lanches",
      salePrice: 26.9,
      compositionText: "Pão Baguet + Carne 130g + Mussarela + Salada + Molho + Emb.",
      calcCost: (m) => m["pao-baguet"].unitCost + 1.3 * m["carne-blend"].unitCost + m["queijo-mussarela"].unitCost + m["hortifruti-salada"].unitCost + m["molhos-especiais"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "baguet-23",
      name: "#23 Baguet de Frango",
      categoryLabel: "Baguets & Lanches",
      salePrice: 25.0,
      compositionText: "Pão Baguet + Frango + Mussarela + Cheddar + Salada + Molho + Emb.",
      calcCost: (m) => m["pao-baguet"].unitCost + 1.3 * m["frango-file"].unitCost + m["queijo-mussarela"].unitCost + m["queijo-cheddar"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "lanche-24",
      name: "#24 Bauru",
      categoryLabel: "Baguets & Lanches",
      salePrice: 11.0,
      compositionText: "Pão Bola + Carne + Ovo + Mussarela + Presunto + Salada + Emb.",
      calcCost: (m) => m["pao-tradicional"].unitCost + 0.65 * m["carne-blend"].unitCost + 0.6 * m["queijo-mussarela"].unitCost + 0.6 * m["presunto-fatiado"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "lanche-25",
      name: "#25 X-Bacon",
      categoryLabel: "Baguets & Lanches",
      salePrice: 17.3,
      compositionText: "Pão Bola + Carne + Bacon + Ovo + Queijo + Presunto + Salada + Emb.",
      calcCost: (m) => m["pao-tradicional"].unitCost + 0.8 * m["carne-blend"].unitCost + 0.8 * m["bacon-fatiado"].unitCost + 0.7 * m["queijo-mussarela"].unitCost + 0.6 * m["presunto-fatiado"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "lanche-26",
      name: "#26 X-Salada",
      categoryLabel: "Baguets & Lanches",
      salePrice: 10.0,
      compositionText: "Pão Bola + Carne + Queijo + Salada + Maionese + Emb.",
      calcCost: (m) => m["pao-tradicional"].unitCost + 0.65 * m["carne-blend"].unitCost + 0.6 * m["queijo-mussarela"].unitCost + m["hortifruti-salada"].unitCost + m["emb-burger"].unitCost
    },
    {
      productId: "pastel-frango",
      name: "Pastel Frito (Média P / G)",
      categoryLabel: "Pastel Frito",
      salePrice: 10.0,
      compositionText: "Massa + Recheio + Óleo + Embalagem",
      calcCost: (m) => m["massa-pastel"].unitCost + 0.8 * m["frango-file"].unitCost + 0.6 * m["oleo-fritura"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "acai-300",
      name: "Açaí & Cremes 300 ml (#63)",
      categoryLabel: "Açaí e Cremes",
      salePrice: 17.0,
      compositionText: "Copo 300ml + Cremes + 4 Complementos + 1 Cobertura + Colher",
      calcCost: (m) => 1.5 * m["creme-acai"].unitCost + 2.2 * m["complementos-acai"].unitCost + m["coberturas-sorvete"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "acai-500",
      name: "Açaí & Cremes 500 ml (#65)",
      categoryLabel: "Açaí e Cremes",
      salePrice: 26.0,
      compositionText: "Copo 500ml + Cremes + 4 Complementos + 1 Cobertura + Colher",
      calcCost: (m) => 2.5 * m["creme-acai"].unitCost + 3.0 * m["complementos-acai"].unitCost + 1.3 * m["coberturas-sorvete"].unitCost + m["emb-petisco-copo"].unitCost
    },
    {
      productId: "shake-66",
      name: "#66 Milk Shake Maltine",
      categoryLabel: "Energéticos & Shakes",
      salePrice: 17.0,
      compositionText: "Sorvete Base + Leite + Ovomaltine + Calda + Copo",
      calcCost: (m) => 2.5 * m["coberturas-sorvete"].unitCost + m["leite-integral"].unitCost + 1.5 * m["complementos-acai"].unitCost + m["emb-petisco-copo"].unitCost
    }
  ];

  function computeMenuCosts(customCosts) {
    const resolved = getResolvedSupplies(customCosts);
    const map = {};
    resolved.forEach((s) => {
      map[s.id] = s;
    });

    return MENU_RECIPES.map((r) => {
      const cmv = Number(r.calcCost(map).toFixed(2));
      const profit = Number((r.salePrice - cmv).toFixed(2));
      const marginPct = r.salePrice > 0 ? (profit / r.salePrice) * 100 : 0;
      return { ...r, cmv, profit, marginPct };
    });
  }

  function estimateOrderItemCmv(orderItem, menuCostMap) {
    if (!orderItem) return 0;
    const qty = Math.max(1, Number(orderItem.qty || 1));
    const unitPrice = Number(orderItem.unitPrice || 0);
    const pid = String(orderItem.productId || "");
    const basePid = pid.replace(/-(p|g|agua|leite)$/i, "");

    const recipe = menuCostMap[pid] || menuCostMap[basePid];
    if (!recipe) {
      return Number((unitPrice * 0.42 * qty).toFixed(2));
    }

    const extrasDelta = Math.max(0, unitPrice - recipe.salePrice);
    const unitCmv = recipe.cmv + extrasDelta * 0.4;
    return Number((unitCmv * qty).toFixed(2));
  }

  return {
    SUPPLY_CATEGORIES,
    DEFAULT_SUPPLIES,
    MENU_RECIPES,
    getSupplyEffective,
    getResolvedSupplies,
    computeMenuCosts,
    estimateOrderItemCmv
  };
})();
