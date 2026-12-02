// Seleciona os elementos que vamos usar no HTML.
const campoPesquisa = document.getElementById("campoPesquisa");
const botaoPesquisar = document.getElementById("botaoPesquisar");
const filtroCategoria = document.getElementById("filtroCategoria");
const listaJogos = document.getElementById("listaJogos");
const mensagemVazia = document.getElementById("mensagemVazia");

// Transforma um número em preço no formato brasileiro.
function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Encontra o menor preço de um jogo.
function encontrarMenorPreco(precos) {
  return Math.min(...precos.map(function(oferta) {
    return oferta.valor;
  }));
}

// Cria o HTML de um cartão de jogo.
function criarCartao(jogo) {
  const menorPreco = encontrarMenorPreco(jogo.precos);
  const melhorLoja = jogo.precos.find(function(oferta) {
    return oferta.valor === menorPreco;
  });

  return `
    <article class="jogo">
      <img src="${jogo.imagem}" alt="Capa do jogo ${jogo.nome}">
      <div class="jogo-info">
        <p class="categoria">${jogo.categoria}</p>
        <h3>${jogo.nome}</h3>
        <p class="preco">${formatarPreco(menorPreco)}</p>
        <p class="loja">Menor preço em: ${melhorLoja.loja}</p>
        <button class="botao-comparar" data-id="${jogo.id}">Comparar preços</button>
        <div class="comparacao" id="comparacao-${jogo.id}" hidden>
          ${criarListaPrecos(jogo, menorPreco)}
        </div>
      </div>
    </article>
  `;
}

// Monta a lista de preços das lojas.
function criarListaPrecos(jogo, menorPreco) {
  return jogo.precos.map(function(oferta) {
    const classe = oferta.valor === menorPreco ? "linha-preco menor" : "linha-preco";
    return `
      <div class="${classe}">
        <span>${oferta.loja}</span>
        <span>${formatarPreco(oferta.valor)}</span>
      </div>
    `;
  }).join("");
}

// Mostra os jogos na tela.
function mostrarJogos(lista) {
  listaJogos.innerHTML = lista.map(criarCartao).join("");
  mensagemVazia.hidden = lista.length !== 0;

  // Ativa o botão de comparação de cada cartão.
  const botoes = document.querySelectorAll(".botao-comparar");
  botoes.forEach(function(botao) {
    botao.addEventListener("click", function() {
      const id = Number(botao.dataset.id);
      const area = document.getElementById("comparacao-" + id);
      area.hidden = !area.hidden;
      botao.textContent = area.hidden ? "Comparar preços" : "Fechar comparação";
    });
  });
}

// Pesquisa pelo nome do jogo e filtra pela categoria escolhida.
function pesquisarJogos() {
  const texto = campoPesquisa.value.toLowerCase();
  const categoria = filtroCategoria.value;

  const resultado = jogos.filter(function(jogo) {
    const nomeCombina = jogo.nome.toLowerCase().includes(texto);
    const categoriaCombina = categoria === "Todas" || jogo.categoria === categoria;
    return nomeCombina && categoriaCombina;
  });

  mostrarJogos(resultado);
}

// Adiciona as categorias ao menu de seleção.
function carregarCategorias() {
  const categorias = [];

  jogos.forEach(function(jogo) {
    if (!categorias.includes(jogo.categoria)) {
      categorias.push(jogo.categoria);
    }
  });

  categorias.forEach(function(categoria) {
    const opcao = document.createElement("option");
    opcao.value = categoria;
    opcao.textContent = categoria;
    filtroCategoria.appendChild(opcao);
  });
}

// Eventos: executam funções quando o usuário interage.
botaoPesquisar.addEventListener("click", pesquisarJogos);
campoPesquisa.addEventListener("input", pesquisarJogos);
filtroCategoria.addEventListener("change", pesquisarJogos);

// Inicia o site.
carregarCategorias();
mostrarJogos(jogos);
