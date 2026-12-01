/*
  =====================================================================
  ARQUIVO: data.js  ->  OS DADOS DO SITE (lojas, categorias e produtos)
  =====================================================================
  O QUE É: um "banco de dados" bem simples, escrito em JavaScript.
  PARA QUE SERVE: o script.js lê estas listas e monta as páginas sozinho.
                  Por isso NENHUM produto está escrito no HTML.

  ATENÇÃO: todos os preços e descontos são FICTÍCIOS (não existe ligação
  com as lojas de verdade).

  COMO ALTERAR:
   - Mudar um preço ........ edite o número dentro de "precos" do produto.
   - Adicionar um produto .. copie um bloco { ... } inteiro, cole no fim
                             da lista PRODUTOS e troque os valores.
   - Adicionar uma loja .... acrescente uma linha em LOJAS e use o "id"
                             dela dentro de "precos".

  COMO LER:
   - [ ... ]  é uma LISTA (vários itens).
   - { ... }  é um OBJETO (uma "ficha" com campos nome: valor).
   - // ...   é comentário (o computador ignora).
*/


/* ============================================================ */
/* 1. LOJAS                                                      */
/* Cada loja tem: id (nome curto usado no código), nome (o que   */
/* aparece na tela) e url (link da página inicial da loja).      */
/* ============================================================ */
const LOJAS = [
  { id: "kabum",        nome: "KaBuM!",         url: "https://www.kabum.com.br" },
  { id: "amazon",       nome: "Amazon",         url: "https://www.amazon.com.br" },
  { id: "mercadolivre", nome: "Mercado Livre",  url: "https://www.mercadolivre.com.br" },
  { id: "pichau",       nome: "Pichau",         url: "https://www.pichau.com.br" },
  { id: "terabyte",     nome: "TerabyteShop",   url: "https://www.terabyteshop.com.br" },
  { id: "magalu",       nome: "Magazine Luiza", url: "https://www.magazineluiza.com.br" },
  { id: "gkinfostore",  nome: "GK Infostore",   url: "https://www.gkinfostore.com.br" }
];


/* ============================================================ */
/* 2. CATEGORIAS                                                 */
/* icone = emoji que aparece no card da categoria.               */
/* ============================================================ */
const CATEGORIAS = [
  { id: "consoles",        nome: "Consoles",              icone: "🕹️" },
  { id: "jogos",           nome: "Jogos",                 icone: "💿" },
  { id: "placas-de-video", nome: "Placas de vídeo",       icone: "🎛️" },
  { id: "processadores",   nome: "Processadores",         icone: "🧠" },
  { id: "memorias-ram",    nome: "Memórias RAM",          icone: "💾" },
  { id: "ssds",            nome: "SSDs e armazenamento",  icone: "💽" },
  { id: "monitores",       nome: "Monitores",             icone: "🖥️" },
  { id: "teclados",        nome: "Teclados",              icone: "⌨️" },
  { id: "mouses",          nome: "Mouses",                icone: "🖱️" },
  { id: "headsets",        nome: "Headsets",              icone: "🎧" },
  { id: "controles",       nome: "Controles",             icone: "🎮" },
  { id: "acessorios",      nome: "Acessórios gamer",      icone: "🪑" }
];


/* ============================================================ */
/* 3. PRODUTOS (a lista que você mais vai editar)                */
/*                                                               */
/* Campos de cada produto:                                       */
/*   id          código único, sem espaços (vai na URL)          */
/*   nome, marca, modelo   textos mostrados no site              */
/*   categoria   precisa ser igual a um "id" de CATEGORIAS       */
/*   desconto    % de desconto fictício sobre um "preço anterior"*/
/*   popular     true = aparece em "Produtos populares"          */
/*   destaque    true = aparece no carrossel                     */
/*   lancamento  true = aparece em "Lançamentos"                 */
/*   precos      preço em cada loja (a chave é o id da loja)     */
/*   specs       lista de características                        */
/* ============================================================ */
const PRODUTOS_BASE = [

  // ---------- consoles ----------
  {
    id: "ps5-slim-digital",
    nome: "Console PlayStation 5 Slim Edição Digital 1TB",
    marca: "Sony", modelo: "CFI-2000",
    categoria: "consoles",
    desconto: 9, popular: true, destaque: true,
    precos: { amazon: 3399, magalu: 3519.9, gkinfostore: 3625.9, terabyte: 3742.9 },
    specs: [
      "SSD de 1TB",
      "Sem leitor de disco",
      "Saída 4K até 120 fps",
      "Controle DualSense incluso"
    ]
  },
  {
    id: "xbox-series-s",
    nome: "Console Xbox Series S 512GB",
    marca: "Microsoft", modelo: "Series S",
    categoria: "consoles",
    desconto: 11, popular: true,
    precos: { mercadolivre: 2299, amazon: 2398.9, terabyte: 2472.9, kabum: 2474.9, magalu: 2589.9 },
    specs: [
      "SSD de 512GB",
      "Jogos em 1440p",
      "Até 120 fps",
      "Compacto e silencioso"
    ]
  },
  {
    id: "switch-oled",
    nome: "Console Nintendo Switch OLED 64GB",
    marca: "Nintendo", modelo: "HEG-001",
    categoria: "consoles",
    desconto: 7,
    precos: { pichau: 2399, gkinfostore: 2505.9, terabyte: 2585.9, kabum: 2632.9, amazon: 2685.9, magalu: 2760.9 },
    specs: [
      "Tela OLED de 7 polegadas",
      "64GB de armazenamento",
      "Modo portátil e TV",
      "Base com porta LAN"
    ]
  },

  // ---------- jogos ----------
  {
    id: "god-of-war-ragnarok",
    nome: "God of War Ragnarök - PS5",
    marca: "Sony", modelo: "Mídia física",
    categoria: "jogos",
    desconto: 18, popular: true,
    precos: { terabyte: 199.9, gkinfostore: 205.9, amazon: 210.9, kabum: 216.9, pichau: 224.9, mercadolivre: 230.9 },
    specs: [
      "Plataforma PlayStation 5",
      "Ação e aventura",
      "Legendado em português",
      "Mídia física"
    ]
  },
  {
    id: "elden-ring-ps5",
    nome: "Elden Ring - PS5",
    marca: "Bandai Namco", modelo: "Mídia física",
    categoria: "jogos",
    desconto: 22,
    precos: { mercadolivre: 169.9, magalu: 175.9, gkinfostore: 177.9, pichau: 183.9, amazon: 190.9 },
    specs: [
      "Plataforma PlayStation 5",
      "RPG de ação",
      "Mundo aberto",
      "Mídia física"
    ]
  },
  {
    id: "last-of-us-2",
    nome: "The Last of Us Part II Remastered - PS5",
    marca: "Sony", modelo: "Mídia física",
    categoria: "jogos",
    desconto: 15,
    precos: { terabyte: 149.9, kabum: 153.9, gkinfostore: 160.9, magalu: 161.9, pichau: 167.9, amazon: 171.9 },
    specs: [
      "Plataforma PlayStation 5",
      "Ação e sobrevivência",
      "Modo sem retorno",
      "Mídia física"
    ]
  },

  // ---------- placas-de-video ----------
  {
    id: "rtx-4060",
    nome: "Placa de Vídeo NVIDIA GeForce RTX 4060 8GB GDDR6",
    marca: "NVIDIA", modelo: "RTX 4060",
    categoria: "placas-de-video",
    desconto: 14, popular: true, destaque: true,
    precos: { pichau: 1899, terabyte: 1962.9, magalu: 2008.9, amazon: 2078.9, gkinfostore: 2097.9 },
    specs: [
      "8GB GDDR6",
      "DLSS 3 e Ray Tracing",
      "Barramento 128 bits",
      "Consumo aproximado de 115W"
    ]
  },
  {
    id: "rx-7600",
    nome: "Placa de Vídeo AMD Radeon RX 7600 8GB",
    marca: "AMD", modelo: "RX 7600",
    categoria: "placas-de-video",
    desconto: 12,
    precos: { terabyte: 1549, amazon: 1602.9, magalu: 1654.9, mercadolivre: 1709.9, pichau: 1749.9, gkinfostore: 1777.9 },
    specs: [
      "8GB GDDR6",
      "Arquitetura RDNA 3",
      "Ótima para 1080p",
      "FSR 3 compatível"
    ]
  },
  {
    id: "rtx-4070-super",
    nome: "Placa de Vídeo NVIDIA GeForce RTX 4070 SUPER 12GB",
    marca: "NVIDIA", modelo: "RTX 4070 SUPER",
    categoria: "placas-de-video",
    desconto: 8, lancamento: true,
    precos: { mercadolivre: 4299, terabyte: 4479.9, pichau: 4603.9, magalu: 4648.9 },
    specs: [
      "12GB GDDR6X",
      "DLSS 3",
      "Ideal para 1440p",
      "Barramento 192 bits"
    ]
  },

  // ---------- processadores ----------
  {
    id: "ryzen-5-5600",
    nome: "Processador AMD Ryzen 5 5600 3.5GHz (4.4GHz Turbo) AM4",
    marca: "AMD", modelo: "Ryzen 5 5600",
    categoria: "processadores",
    desconto: 16, popular: true,
    precos: { pichau: 749, amazon: 774.9, mercadolivre: 787.9, terabyte: 823.9, magalu: 837.9, kabum: 859.9 },
    specs: [
      "6 núcleos e 12 threads",
      "Soquete AM4",
      "Cooler incluso",
      "Cache de 35MB"
    ]
  },
  {
    id: "ryzen-7-7800x3d",
    nome: "Processador AMD Ryzen 7 7800X3D 4.2GHz AM5",
    marca: "AMD", modelo: "Ryzen 7 7800X3D",
    categoria: "processadores",
    desconto: 10, destaque: true,
    precos: { gkinfostore: 2399, mercadolivre: 2467.9, pichau: 2536.9, terabyte: 2649.9 },
    specs: [
      "8 núcleos e 16 threads",
      "Soquete AM5",
      "Tecnologia 3D V-Cache",
      "Sem cooler incluso"
    ]
  },
  {
    id: "i5-12400f",
    nome: "Processador Intel Core i5-12400F 2.5GHz LGA1700",
    marca: "Intel", modelo: "Core i5-12400F",
    categoria: "processadores",
    desconto: 13,
    precos: { pichau: 679, magalu: 699.9, kabum: 727.9, amazon: 743.9, mercadolivre: 763.9 },
    specs: [
      "6 núcleos e 12 threads",
      "Soquete LGA1700",
      "Cooler incluso",
      "Sem vídeo integrado"
    ]
  },

  // ---------- memorias-ram ----------
  {
    id: "kingston-fury-16-ddr4",
    nome: "Memória RAM Kingston Fury Beast 16GB 3200MHz DDR4",
    marca: "Kingston", modelo: "KF432C16BB/16",
    categoria: "memorias-ram",
    desconto: 19, popular: true,
    precos: { pichau: 229, terabyte: 239.9, amazon: 244.9, kabum: 248.9 },
    specs: [
      "16GB (1x16GB)",
      "DDR4 3200MHz",
      "Latência CL16",
      "Perfil XMP"
    ]
  },
  {
    id: "corsair-vengeance-32-ddr5",
    nome: "Memória RAM Corsair Vengeance 32GB (2x16GB) 6000MHz DDR5",
    marca: "Corsair", modelo: "CMK32GX5M2B6000C30",
    categoria: "memorias-ram",
    desconto: 12, lancamento: true,
    precos: { mercadolivre: 699, pichau: 733.9, amazon: 735.9, gkinfostore: 763.9, magalu: 777.9, terabyte: 805.9 },
    specs: [
      "32GB (2x16GB)",
      "DDR5 6000MHz",
      "Latência CL30",
      "Perfil EXPO/XMP"
    ]
  },

  // ---------- ssds ----------
  {
    id: "kingston-nv2-1tb",
    nome: "SSD Kingston NV2 1TB M.2 NVMe",
    marca: "Kingston", modelo: "SNV2S/1000G",
    categoria: "ssds",
    desconto: 20, popular: true,
    precos: { magalu: 389, terabyte: 403.9, pichau: 410.9, kabum: 425.9, mercadolivre: 437.9 },
    specs: [
      "1TB",
      "NVMe PCIe 4.0",
      "Leitura até 3.500 MB/s",
      "Formato M.2 2280"
    ]
  },
  {
    id: "wd-black-sn850x-1tb",
    nome: "SSD WD Black SN850X 1TB M.2 NVMe",
    marca: "Western Digital", modelo: "WDS100T2X0E",
    categoria: "ssds",
    desconto: 11,
    precos: { gkinfostore: 749, terabyte: 773.9, amazon: 790.9, kabum: 811.9, mercadolivre: 833.9, pichau: 846.9 },
    specs: [
      "1TB",
      "NVMe PCIe 4.0",
      "Leitura até 7.300 MB/s",
      "Voltado para jogos"
    ]
  },

  // ---------- monitores ----------
  {
    id: "lg-ultragear-27",
    nome: "Monitor Gamer LG UltraGear 27'' Full HD 165Hz IPS",
    marca: "LG", modelo: "27GS60F",
    categoria: "monitores",
    desconto: 17, popular: true,
    precos: { terabyte: 1199, amazon: 1241.9, pichau: 1264.9, mercadolivre: 1288.9, magalu: 1343.9 },
    specs: [
      "27 polegadas",
      "Full HD (1920x1080)",
      "165Hz e 1ms",
      "Painel IPS"
    ]
  },
  {
    id: "samsung-odyssey-g5",
    nome: "Monitor Gamer Samsung Odyssey G5 27'' QHD 144Hz Curvo",
    marca: "Samsung", modelo: "LS27CG552",
    categoria: "monitores",
    desconto: 9, lancamento: true,
    precos: { pichau: 1499, gkinfostore: 1571.9, mercadolivre: 1597.9, terabyte: 1615.9 },
    specs: [
      "27 polegadas",
      "QHD (2560x1440)",
      "144Hz e 1ms",
      "Tela curva 1000R"
    ]
  },
  {
    id: "aoc-hero-24",
    nome: "Monitor Gamer AOC Hero 24'' Full HD 144Hz",
    marca: "AOC", modelo: "24G2",
    categoria: "monitores",
    desconto: 14,
    precos: { terabyte: 749, gkinfostore: 788.9, magalu: 793.9, mercadolivre: 811.9, amazon: 830.9 },
    specs: [
      "24 polegadas",
      "Full HD",
      "144Hz e 1ms",
      "FreeSync"
    ]
  },

  // ---------- teclados ----------
  {
    id: "redragon-kumara",
    nome: "Teclado Mecânico Gamer Redragon Kumara K552 RGB",
    marca: "Redragon", modelo: "K552",
    categoria: "teclados",
    desconto: 21, popular: true,
    precos: { kabum: 189.9, amazon: 195.9, pichau: 200.9, gkinfostore: 207.9, magalu: 210.9, terabyte: 214.9 },
    specs: [
      "Formato TKL (sem numérico)",
      "Switch Outemu Blue",
      "Iluminação RGB",
      "ABNT2"
    ]
  },
  {
    id: "logitech-g413-se",
    nome: "Teclado Mecânico Logitech G413 SE",
    marca: "Logitech", modelo: "G413 SE",
    categoria: "teclados",
    desconto: 10,
    precos: { terabyte: 299, amazon: 311.9, gkinfostore: 321.9, kabum: 322.9, mercadolivre: 329.9 },
    specs: [
      "Switch tátil",
      "Estrutura em alumínio",
      "Iluminação branca",
      "ABNT2"
    ]
  },
  {
    id: "hyperx-alloy-origins-60",
    nome: "Teclado Mecânico HyperX Alloy Origins 60",
    marca: "HyperX", modelo: "Alloy Origins 60",
    categoria: "teclados",
    desconto: 12, lancamento: true,
    precos: { magalu: 449, pichau: 470.9, amazon: 481.9, terabyte: 483.9, gkinfostore: 496.9, kabum: 513.9 },
    specs: [
      "Formato 60%",
      "Switch HyperX Red",
      "RGB personalizável",
      "Cabo USB-C"
    ]
  },

  // ---------- mouses ----------
  {
    id: "logitech-g203",
    nome: "Mouse Gamer Logitech G203 Lightsync RGB 8.000 DPI",
    marca: "Logitech", modelo: "G203",
    categoria: "mouses",
    desconto: 25, popular: true,
    precos: { kabum: 99.9, pichau: 102.9, magalu: 104.9, amazon: 107.9 },
    specs: [
      "8.000 DPI",
      "6 botões",
      "RGB Lightsync",
      "Com fio"
    ]
  },
  {
    id: "razer-deathadder-essential",
    nome: "Mouse Gamer Razer DeathAdder Essential 6.400 DPI",
    marca: "Razer", modelo: "DeathAdder Essential",
    categoria: "mouses",
    desconto: 20,
    precos: { pichau: 119.9, gkinfostore: 124.9, amazon: 128.9, magalu: 131.9 },
    specs: [
      "6.400 DPI",
      "5 botões",
      "Sensor óptico",
      "Com fio"
    ]
  },
  {
    id: "logitech-g502-hero",
    nome: "Mouse Gamer Logitech G502 HERO 25.600 DPI",
    marca: "Logitech", modelo: "G502 HERO",
    categoria: "mouses",
    desconto: 16,
    precos: { pichau: 219, amazon: 228.9, kabum: 231.9, mercadolivre: 240.9, magalu: 245.9 },
    specs: [
      "25.600 DPI",
      "11 botões programáveis",
      "Pesos ajustáveis",
      "Com fio"
    ]
  },

  // ---------- headsets ----------
  {
    id: "razer-blackshark-v2x",
    nome: "Headset Gamer Razer BlackShark V2 X",
    marca: "Razer", modelo: "BlackShark V2 X",
    categoria: "headsets",
    desconto: 18, popular: true,
    precos: { amazon: 299, magalu: 313.9, mercadolivre: 314.9, gkinfostore: 329.9, terabyte: 332.9, kabum: 339.9 },
    specs: [
      "Drivers de 50mm",
      "Som surround 7.1",
      "Microfone cardioide",
      "Conexão P2"
    ]
  },
  {
    id: "logitech-g435",
    nome: "Headset Gamer Sem Fio Logitech G435 Lightspeed",
    marca: "Logitech", modelo: "G435",
    categoria: "headsets",
    desconto: 13, lancamento: true,
    precos: { amazon: 279, gkinfostore: 289.9, terabyte: 300.9, magalu: 305.9 },
    specs: [
      "Sem fio Lightspeed e Bluetooth",
      "Peso de 165g",
      "Microfones embutidos",
      "Bateria de até 18h"
    ]
  },

  // ---------- controles ----------
  {
    id: "dualsense-ps5",
    nome: "Controle Sony DualSense PS5 Branco",
    marca: "Sony", modelo: "CFI-ZCT1W",
    categoria: "controles",
    desconto: 12, popular: true, destaque: true,
    precos: { kabum: 349.9, amazon: 379.9, mercadolivre: 399, pichau: 419.9 },
    specs: [
      "Conexão sem fio Bluetooth",
      "Gatilhos adaptativos",
      "Feedback háptico",
      "Bateria recarregável via USB-C"
    ]
  },
  {
    id: "xbox-controller-carbon",
    nome: "Controle Sem Fio Xbox Carbon Black",
    marca: "Microsoft", modelo: "Series X|S",
    categoria: "controles",
    desconto: 10,
    precos: { pichau: 399, magalu: 416.9, amazon: 427.9, mercadolivre: 437.9, gkinfostore: 442.9 },
    specs: [
      "Bluetooth e USB-C",
      "Compatível com PC e Xbox",
      "Botão de compartilhar",
      "Usa 2 pilhas AA"
    ]
  },
  {
    id: "8bitdo-ultimate",
    nome: "Controle 8BitDo Ultimate 2.4G com Base de Carregamento",
    marca: "8BitDo", modelo: "Ultimate 2.4G",
    categoria: "controles",
    desconto: 8,
    precos: { kabum: 449, terabyte: 472.9, mercadolivre: 474.9, gkinfostore: 487.9 },
    specs: [
      "Sem fio 2.4GHz",
      "Compatível com PC",
      "Base de carregamento",
      "Analógicos Hall Effect"
    ]
  },

  // ---------- acessorios ----------
  {
    id: "cadeira-thunderx3",
    nome: "Cadeira Gamer ThunderX3 EC3 Preta",
    marca: "ThunderX3", modelo: "EC3",
    categoria: "acessorios",
    desconto: 15, popular: true,
    precos: { gkinfostore: 1099, amazon: 1134.9, magalu: 1160.9, mercadolivre: 1213.9 },
    specs: [
      "Reclinável até 180°",
      "Suporta até 150kg",
      "Apoio de braço 2D",
      "Revestimento em couro sintético"
    ]
  },
  {
    id: "razer-gigantus-xxl",
    nome: "Mousepad Gamer Razer Gigantus V2 XXL",
    marca: "Razer", modelo: "Gigantus V2 XXL",
    categoria: "acessorios",
    desconto: 18,
    precos: { mercadolivre: 189, amazon: 198.9, pichau: 202.9, magalu: 205.9, gkinfostore: 212.9, kabum: 216.9 },
    specs: [
      "Tamanho 940x410mm",
      "Base antiderrapante",
      "Superfície de tecido",
      "Espessura de 4mm"
    ]
  },
  {
    id: "logitech-c920",
    nome: "Webcam Logitech C920s Full HD 1080p",
    marca: "Logitech", modelo: "C920s",
    categoria: "acessorios",
    desconto: 12,
    precos: { pichau: 349, kabum: 364.9, terabyte: 374.9, magalu: 377.9, gkinfostore: 388.9, amazon: 401.9 },
    specs: [
      "Full HD 1080p",
      "30 fps",
      "Microfone estéreo",
      "Protetor de privacidade"
    ]
  }
];


/* ============================================================ */
/* 4. IMAGEM ILUSTRATIVA                                         */
/* Em vez de baixar fotos (que poderiam quebrar), o site desenha */
/* uma imagem SVG com o emoji da categoria e o nome da marca.    */
/* ============================================================ */

// Transforma um texto em um número. Serve só para dar uma cor
// diferente (matiz) para cada produto: o mesmo id dá sempre a mesma cor.
function textoParaNumero(texto) {
  let numero = 0;
  for (let i = 0; i < texto.length; i++) {
    numero = (numero * 31 + texto.charCodeAt(i)) >>> 0;
  }
  return numero;
}

// Devolve o endereço de uma imagem SVG pronta (data URI) para usar em <img src="...">
function gerarImagemProduto(produto) {
  const categoria = CATEGORIAS.find((c) => c.id === produto.categoria);
  const matiz = (textoParaNumero(produto.id) % 60) + 250; // tons de azul/roxo
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="hsl(${matiz},70%,24%)"/>` +
    `<stop offset="1" stop-color="hsl(${matiz - 40},80%,8%)"/></linearGradient></defs>` +
    `<rect width="400" height="300" fill="url(#g)"/>` +
    `<circle cx="200" cy="130" r="82" fill="none" stroke="hsl(${matiz},90%,65%)" stroke-opacity=".55" stroke-width="2"/>` +
    `<text x="200" y="162" font-size="84" text-anchor="middle">${categoria.icone}</text>` +
    `<text x="200" y="258" font-size="22" fill="#e9d5ff" text-anchor="middle" ` +
    `font-family="Arial,sans-serif" font-weight="bold" letter-spacing="3">${produto.marca.toUpperCase()}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}


/* ============================================================ */
/* 5. MONTAGEM FINAL DOS PRODUTOS                                */
/* Pega cada produto de PRODUTOS_BASE e CALCULA os campos extras */
/* (menor preço, preço anterior etc.), criando a lista PRODUTOS  */
/* que o script.js realmente usa.                                */
/* ============================================================ */
function montarProduto(base) {
  // "precos" no base é { loja: valor }. Aqui vira uma lista
  // [{ lojaId, preco }] ordenada do mais barato para o mais caro.
  const precos = Object.entries(base.precos)
    .map(([lojaId, preco]) => ({ lojaId, preco }))
    .sort((a, b) => a.preco - b.preco);

  const menorPreco = precos[0].preco;                      // primeiro = o mais barato
  const maiorPreco = precos[precos.length - 1].preco;      // último = o mais caro

  // Preço anterior fictício: o valor que, com o desconto, resulta no menor preço
  const precoAnterior = Math.round(menorPreco / (1 - base.desconto / 100)) - 0.1;

  return {
    ...base,                                   // copia todos os campos do produto base
    precos,
    menorPreco,
    maiorPreco,
    economiaMaxima: maiorPreco - menorPreco,   // quanto se economiza escolhendo a loja certa
    precoAnterior,
    descontoPercentual: Math.round((1 - menorPreco / precoAnterior) * 100),
    imagem: gerarImagemProduto(base)
  };
}

// A lista final: um produto montado para cada item de PRODUTOS_BASE
const PRODUTOS = PRODUTOS_BASE.map(montarProduto);
