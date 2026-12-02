/* ==========================================================================
   1. BASE DE DADOS DO SITE (ARRAY DE OBJETOS)
   ========================================================================== */

// 'const jogos = [...]' cria uma lista (Array) constante chamada 'jogos'.
// Este arquivo funciona como o "banco de dados" estático da aplicação, que será
// lido pelo 'script.js' para montar os cards e os filtros na tela.
const jogos = [

  /* ------------------------------------------------------------------------
     2. ESTRUTURA DE CADA ITEM (OBJETO DO JOGO)
     Cada par de chaves { ... } representa um jogo individual no catálogo,
     contendo suas propriedades (chave: valor).
     ------------------------------------------------------------------------ */
  {
    id: 1, // Identificador numérico único (usado pelo JS para abrir a aba de preços certa)
    nome: "Grand Theft Auto V", // Título do jogo exibido no card e usado na barra de busca
    categoria: "Ação", // Gênero usado para alimentar o menu de filtro (<select>) automaticamente
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg", // Link (URL) da capa do jogo
    
    // Lista interna (Array aninhado) com as ofertas disponíveis em cada loja.
    // Cada oferta também é um objeto com o nome da loja e o valor numérico (usando ponto para centavos).
    precos: [
      { loja: "Epic games", valor: 79.90 },
      { loja: "Steam", valor: 89.90 },
      { loja: "Play station store", valor: 99.90 }
    ]
  }, // A vírgula separa um objeto (jogo) do próximo dentro da lista

  /* ------------------------------------------------------------------------
     3. DEMAIS JOGOS DO CATÁLOGO
     Seguem exatamente o mesmo padrão de propriedades acima.
     ------------------------------------------------------------------------ */
  {
    id: 2,
    nome: "Cyberpunk 2077",
    categoria: "RPG",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg",
    precos: [
      { loja: "Epic games", valor: 119.90 },
      { loja: "Steam", valor: 139.90 },
      { loja: "Play station store", valor: 129.90 }
    ]
  },
  {
    id: 3,
    nome: "Elden Ring",
    categoria: "RPG",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/1245620/header.jpg",
    precos: [
      { loja: "Steam", valor: 159.90 },
      { loja: "Epic games", valor: 179.90 },
      { loja: "Play station store", valor: 169.90 }
    ]
  },
  {
    id: 4,
    nome: "Hogwarts Legacy",
    categoria: "Aventura",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/990080/header.jpg",
    precos: [
      { loja: "Epic games", valor: 99.90 },
      { loja: "Steam", valor: 109.90 },
      { loja: "Play station store", valor: 119.90 }
    ]
  },
  {
    id: 5,
    nome: "Red Dead Redemption 2",
    categoria: "Ação",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/1174180/header.jpg",
    precos: [
      { loja: "Epic games", valor: 89.90 },
      { loja: "Steam", valor: 99.90 },
      { loja: "Play station store", valor: 109.90 }
    ]
  },
  {
    id: 6,
    nome: "Stardew Valley",
    categoria: "Simulação",
    imagem: "https://cdn.akamai.steamstatic.com/steam/apps/413150/header.jpg",
    precos: [
      { loja: "Epic games", valor: 24.90 },
      { loja: "Steam", valor: 29.90 },
      { loja: "Play station store", valor: 34.90 }
    ]
  }
]; // Fecha a lista principal 'jogos'
