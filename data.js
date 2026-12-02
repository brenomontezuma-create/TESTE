// Lista de jogos e preços usados no site.
// Para adicionar um jogo coloque o id, o nome, a categoria, e a imgem. e os pre;os da lojas,

const jogos = [
  {
    id: 1,
    nome: "Grand Theft Auto V",
    categoria: "Ação",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg",
    precos: [
      { loja: "Epic games", valor: 79.90 },
      { loja: "Steam", valor: 89.90 },
      { loja: "Play station store", valor: 99.90 }
    ]
  },
  {
    id: 2,
    nome: "Cyberpunk 2077",
    categoria: "RPG",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg",
    precos: [
      { loja: "Loja Gamer", valor: 119.90 },
      { loja: "Game Center", valor: 139.90 },
      { loja: "Play Store", valor: 129.90 }
    ]
  },
  {
    id: 3,
    nome: "Elden Ring",
    categoria: "RPG",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/1245620/header.jpg",
    precos: [
      { loja: "Loja Gamer", valor: 159.90 },
      { loja: "Game Center", valor: 179.90 },
      { loja: "Play Store", valor: 169.90 }
    ]
  },
  {
    id: 4,
    nome: "Hogwarts Legacy",
    categoria: "Aventura",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/990080/header.jpg",
    precos: [
      { loja: "Loja Gamer", valor: 99.90 },
      { loja: "Game Center", valor: 109.90 },
      { loja: "Play Store", valor: 119.90 }
    ]
  },
  {
    id: 5,
    nome: "Red Dead Redemption 2",
    categoria: "Ação",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/1174180/header.jpg",
    precos: [
      { loja: "Loja Gamer", valor: 89.90 },
      { loja: "Game Center", valor: 99.90 },
      { loja: "Play Store", valor: 109.90 }
    ]
  },
  {
    id: 6,
    nome: "Stardew Valley",
    categoria: "Simulação",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/413150/header.jpg",
    precos: [
      { loja: "Loja Gamer", valor: 24.90 },
      { loja: "Game Center", valor: 29.90 },
      { loja: "Play Store", valor: 34.90 }
    ]
  }
];
