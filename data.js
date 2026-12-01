/*
  =====================================================================
  ARQUIVO: data.js  ->  DADOS DOS PRODUTOS (todos FICTÍCIOS)
  =====================================================================
  Aqui ficam as informações que o script.js usa para montar o site.
  Para ADICIONAR um produto, copie um bloco { ... } da lista PRODUTOS
  e mude os valores. Não precisa mexer no HTML nem no CSS.
*/

/* ------------- CATEGORIAS (viram as ABAS de filtro) ------------- */
const CATEGORIAS = ["Consoles", "Jogos", "Placas de vídeo", "Processadores", "Monitores", "Acessórios"];

/* ------------- MESES do gráfico de histórico ------------- */
const MESES = ["Jun", "Jul", "Ago", "Set", "Out", "Nov"];

/* ------------- LOJAS (nome + link da página inicial) ------------- */
const LOJAS = {
  kabum: { nome: "KaBuM!", url: "https://www.kabum.com.br" },
  amazon: { nome: "Amazon", url: "https://www.amazon.com.br" },
  ml: { nome: "Mercado Livre", url: "https://www.mercadolivre.com.br" },
  pichau: { nome: "Pichau", url: "https://www.pichau.com.br" },
  magalu: { nome: "Magazine Luiza", url: "https://www.magazineluiza.com.br" }
};

/* ------------- PRODUTOS -------------
   id            : número único
   nome          : nome mostrado no card
   categoria     : precisa ser igual a um item de CATEGORIAS
   icone         : emoji que faz o papel de imagem
   precoAnterior : preço "de" (usado para calcular o desconto)
   lojas         : lista com o preço em cada loja
   historico     : 6 preços (um por mês em MESES)
*/
const PRODUTOS = [
  {
    id: 1, nome: "Console PlayStation 5 Slim", categoria: "Consoles", icone: "🎮", precoAnterior: 3999,
    lojas: [{ loja: "kabum", preco: 3599 }, { loja: "amazon", preco: 3649 }, { loja: "magalu", preco: 3799 }],
    historico: [3999, 3899, 3799, 3750, 3650, 3599]
  },
  {
    id: 2, nome: "Console Xbox Series S", categoria: "Consoles", icone: "🕹️", precoAnterior: 2499,
    lojas: [{ loja: "amazon", preco: 2199 }, { loja: "ml", preco: 2249 }, { loja: "kabum", preco: 2299 }],
    historico: [2499, 2450, 2399, 2350, 2250, 2199]
  },
  {
    id: 3, nome: "EA Sports FC 26 (PS5)", categoria: "Jogos", icone: "⚽", precoAnterior: 349,
    lojas: [{ loja: "amazon", preco: 279 }, { loja: "magalu", preco: 299 }, { loja: "ml", preco: 289 }],
    historico: [349, 339, 319, 309, 289, 279]
  },
  {
    id: 4, nome: "Placa de vídeo RTX 4060 8GB", categoria: "Placas de vídeo", icone: "🖥️", precoAnterior: 2399,
    lojas: [{ loja: "pichau", preco: 1999 }, { loja: "kabum", preco: 2049 }, { loja: "amazon", preco: 2099 }],
    historico: [2399, 2299, 2199, 2150, 2049, 1999]
  },
  {
    id: 5, nome: "Processador Ryzen 5 5600", categoria: "Processadores", icone: "🧠", precoAnterior: 899,
    lojas: [{ loja: "kabum", preco: 749 }, { loja: "pichau", preco: 769 }, { loja: "ml", preco: 789 }],
    historico: [899, 869, 829, 799, 769, 749]
  },
  {
    id: 6, nome: "Monitor Gamer 24\" 144Hz", categoria: "Monitores", icone: "🖵", precoAnterior: 1099,
    lojas: [{ loja: "amazon", preco: 899 }, { loja: "kabum", preco: 929 }, { loja: "magalu", preco: 949 }],
    historico: [1099, 1049, 999, 969, 929, 899]
  },
  {
    id: 7, nome: "Headset Gamer HyperX Cloud", categoria: "Acessórios", icone: "🎧", precoAnterior: 399,
    lojas: [{ loja: "ml", preco: 329 }, { loja: "amazon", preco: 339 }, { loja: "pichau", preco: 359 }],
    historico: [399, 389, 369, 359, 339, 329]
  },
  {
    id: 8, nome: "Controle sem fio DualSense", categoria: "Acessórios", icone: "🎮", precoAnterior: 499,
    lojas: [{ loja: "kabum", preco: 389 }, { loja: "amazon", preco: 399 }, { loja: "magalu", preco: 429 }],
    historico: [499, 479, 449, 429, 409, 389]
  }
];
