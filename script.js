"use strict";

/*
  =====================================================================
  ARQUIVO: script.js  ->  O COMPORTAMENTO do site GGPRICE
  =====================================================================
  O QUE É O JAVASCRIPT: é o "cérebro" do site. Ele reage ao que a pessoa
  faz (clicar, digitar, enviar formulário) e muda a página.

  COMO ESTE ARQUIVO SE ENCAIXA NO PROJETO:
    data.js    -> entrega as listas LOJAS, CATEGORIAS e PRODUTOS
    index.html -> tem os "espaços" vazios (ex.: <div id="gradePopulares">)
    script.js  -> lê os dados e PREENCHE os espaços com HTML pronto

  O PADRÃO QUE SE REPETE NO ARQUIVO INTEIRO (decore estes 3 passos):
    1. ACHAR um elemento:        $("#gradePopulares")
    2. MUDAR o conteúdo:         elemento.innerHTML = "<p>olá</p>"
    3. REAGIR a um evento:       elemento.addEventListener("click", função)

  PALAVRAS QUE APARECEM MUITO:
    const / let   -> criam uma variável (const não muda, let pode mudar)
    function nome(){} -> cria uma função (um "comando" que podemos chamar)
    (x) => ...    -> outra forma de escrever função ("arrow function")
    `texto ${x}`  -> texto com variável no meio (template string)
    .map(...)     -> transforma cada item de uma lista em outra coisa
    .filter(...)  -> mantém só os itens que passam em um teste
    .find(...)    -> acha o primeiro item que passa em um teste
    localStorage  -> memória do navegador (dados ficam salvos ao fechar)

  ÍNDICE (procure o nome entre colchetes; o HTML e o CSS usam os mesmos):
     1. UTILIDADES                [utilidades]
     2. ROTEADOR (trocar páginas) [roteador]
     3. PESQUISA                  [busca]
     4. FILTROS E ORDENAÇÃO       [filtros]
     5. CARDS                     [cards]
     6. COMPARAÇÃO DE PREÇOS      [comparacao]
     7. FAVORITOS                 [favoritos]
     8. HISTÓRICO DE PESQUISAS    [historico]
     9. ALERTAS DE PREÇO          [alertas]
    10. LOGIN, CADASTRO, PERFIL   [login]
    11. TEMA CLARO/ESCURO         [temas]
    12. TAMANHO DA FONTE          [acessibilidade]
    13. CARROSSEL                 [carrossel]
    14. FORMULÁRIOS (VALIDAÇÃO)   [formularios]
    15. GRÁFICO DE HISTÓRICO      [graficos]
    16. DESENHO DAS PÁGINAS       [paginas]
    17. INÍCIO DO SITE            [inicializacao]
*/


/* ============================================================ */
/* 1. UTILIDADES [utilidades]                                    */
/* Funções pequenas que são usadas em todo o projeto.            */
/* ============================================================ */

// Atalhos para achar elementos do HTML.
//   $("#menu")  -> o elemento com id="menu"      (devolve 1 elemento)
//   $$(".card") -> todos com class="card"        (devolve uma lista)
const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => Array.from(raiz.querySelectorAll(seletor));

// Nomes das "gavetas" do localStorage (a memória do navegador).
// Cada gaveta guarda uma informação que continua salva ao fechar o site.
const CHAVES = {
  favoritos: "ggprice_favoritos",   // lista de ids dos produtos favoritos
  historico: "ggprice_historico",   // últimas pesquisas
  alertas: "ggprice_alertas",       // alertas de preço criados
  usuarios: "ggprice_usuarios",     // contas cadastradas
  sessao: "ggprice_sessao",         // quem está logado agora
  config: "ggprice_config",         // tema, tamanho da fonte, ordenação
  mensagens: "ggprice_mensagens"    // mensagens do formulário de contato
};

// LER da memória. O localStorage só guarda TEXTO, então usamos JSON.parse
// para transformar o texto de volta em lista/objeto.
// O try/catch evita que o site quebre se o navegador bloquear a memória.
function lerArmazenamento(chave, valorPadrao) {
  try {
    const texto = localStorage.getItem(chave);
    return texto === null ? valorPadrao : JSON.parse(texto);
  } catch (erro) {
    return valorPadrao;
  }
}

// GRAVAR na memória (JSON.stringify transforma lista/objeto em texto).
function salvarArmazenamento(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    mostrarAviso("Não foi possível salvar os dados neste navegador.", "erro");
  }
}

// Transforma 1899 em "R$ 1.899,00"
function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Segurança: troca < > & " ' por códigos, para que um texto digitado pela
// pessoa (ex.: o nome dela) nunca seja executado como HTML.
function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Deixa o texto minúsculo e sem acento, para a pesquisa ignorar isso
// (assim "memoria" encontra "Memória").
function normalizarTexto(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Achar um item de uma lista pelo id
function buscarProdutoPorId(id) { return PRODUTOS.find((p) => p.id === id); }
function buscarLoja(id) { return LOJAS.find((l) => l.id === id); }
function buscarCategoria(id) { return CATEGORIAS.find((c) => c.id === id); }

// Monta um endereço de página com parâmetros.
//   montarUrl("/resultados", { q: "ssd" })  ->  "/resultados?q=ssd"
function montarUrl(caminho, parametros = {}) {
  const consulta = new URLSearchParams();
  Object.entries(parametros).forEach(([chave, valor]) => {
    if (valor) consulta.set(chave, valor);   // ignora parâmetros vazios
  });
  const texto = consulta.toString();
  return texto ? `${caminho}?${texto}` : caminho;
}

// Mensagem temporária no canto da tela. "tipo" muda a cor da borda:
// "info" (azul), "sucesso" (verde) ou "erro" (vermelho).
function mostrarAviso(mensagem, tipo = "info") {
  const aviso = document.createElement("div");   // cria um <div> novo
  aviso.className = `aviso aviso--${tipo}`;
  aviso.textContent = mensagem;
  $("#avisos").appendChild(aviso);               // coloca dentro da área de avisos
  setTimeout(() => aviso.remove(), 4500);        // some depois de 4,5 segundos
}

// Preferências da pessoa (guardadas em CHAVES.config).
// "...lerArmazenamento" mistura o que está salvo por cima dos valores padrão.
const CONFIG_PADRAO = { tema: "dark", fonte: 100, ordenacao: "menor-preco" };
function lerConfig() { return { ...CONFIG_PADRAO, ...lerArmazenamento(CHAVES.config, {}) }; }
function salvarConfig(parcial) { salvarArmazenamento(CHAVES.config, { ...lerConfig(), ...parcial }); }


/* ============================================================ */
/* 2. ROTEADOR (TROCA DE PÁGINAS) [roteador]                     */
/*                                                               */
/* O site tem UMA página HTML só. Cada "página" é uma <section   */
/* class="pagina"> escondida. O endereço depois do # diz qual    */
/* mostrar:                                                      */
/*   index.html#/ofertas            -> página de ofertas         */
/*   index.html#/produto/rtx-4060   -> produto "rtx-4060"        */
/*   index.html#/resultados?q=ssd   -> pesquisa por "ssd"        */
/* Quando o # muda, o navegador avisa (evento "hashchange") e a  */
/* função renderizarRota() mostra a página certa.                */
/* ============================================================ */
const PAGINAS = ["home", "resultados", "categorias", "produto", "ofertas", "favoritos", "alertas", "login", "perfil", "contato"];

// Título que aparece na aba do navegador, para cada página
const TITULOS = {
  home: "Comparador de preços gamer", resultados: "Comparar preços", categorias: "Categorias",
  produto: "Produto", ofertas: "Ofertas", favoritos: "Favoritos", alertas: "Alertas de preço",
  login: "Entrar ou cadastrar", perfil: "Meu perfil", contato: "Contato"
};

// Lê o endereço atual e separa em partes.
// Ex.: "#/produto/rtx-4060" -> { pagina: "produto", parametro: "rtx-4060", consulta: ... }
// Ex.: "#/resultados?q=ssd" -> consulta.get("q") devolve "ssd"
function lerRota() {
  const hash = location.hash.replace(/^#\/?/, "");          // tira o "#/" do início
  const [caminho, textoConsulta = ""] = hash.split("?");    // separa o que vem antes/depois do "?"
  const [pagina, ...resto] = caminho.split("/");
  return { pagina: pagina || "home", parametro: resto.join("/"), consulta: new URLSearchParams(textoConsulta) };
}

// Vai para outra página. Se já estamos nela, apenas redesenha.
function navegar(destino) {
  if (location.hash === "#" + destino) renderizarRota();
  else location.hash = destino;     // mudar o hash dispara "hashchange"
}

// Cada página tem uma função que "desenha" o conteúdo dela (seção 16).
// Este objeto liga o nome da página à função dela.
function executarRenderizador(rota) {
  const renderizadores = {
    home: renderizarHome, resultados: renderizarResultados, categorias: renderizarCategorias,
    produto: renderizarProduto, ofertas: renderizarOfertas, favoritos: renderizarFavoritos,
    alertas: renderizarAlertas, login: renderizarLogin, perfil: renderizarPerfil, contato: () => {}
  };
  const pagina = PAGINAS.includes(rota.pagina) ? rota.pagina : "home";   // rota inválida volta para home
  renderizadores[pagina](rota);
}

// Redesenha a página atual sem rolar a tela (usado depois de favoritar etc.)
function atualizarPaginaAtual() {
  executarRenderizador(lerRota());
}

// Mostra a página certa. Roda quando o site abre e sempre que o # muda.
function renderizarRota() {
  const rota = lerRota();
  const pagina = PAGINAS.includes(rota.pagina) ? rota.pagina : "home";

  // 1) Esconde todas as páginas, menos a escolhida
  $$(".pagina").forEach((secao) => { secao.hidden = secao.id !== "pagina-" + pagina; });

  // 2) Marca o link da página atual no menu (o CSS destaca aria-current)
  $$("[data-pagina]").forEach((link) => {
    const atual = link.dataset.pagina === pagina || (pagina === "perfil" && link.dataset.pagina === "login");
    if (atual) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  fecharMenuMobile();
  executarRenderizador(rota);                    // 3) desenha o conteúdo
  document.title = `${TITULOS[pagina]} — GGPRICE`;
  window.scrollTo(0, 0);                         // volta ao topo
  $("#conteudo").focus({ preventScroll: true }); // leitor de tela percebe a troca de página
}

// Menu do celular (botão ☰): liga/desliga a classe "menu--aberto"
function alternarMenuMobile() {
  const aberto = $("#menuPrincipal").classList.toggle("menu--aberto");
  $("#botaoMenu").setAttribute("aria-expanded", String(aberto));
}
function fecharMenuMobile() {
  $("#menuPrincipal").classList.remove("menu--aberto");
  $("#botaoMenu").setAttribute("aria-expanded", "false");
}


/* ============================================================ */
/* 3. PESQUISA DE PRODUTOS [busca]                               */
/* ============================================================ */

// Devolve os produtos que combinam com o texto digitado.
// Regra: TODAS as palavras digitadas precisam aparecer no nome, marca,
// modelo ou categoria. Ex.: "rtx 4060" acha "RTX 4060".
function buscarProdutos(termo, categoria = "") {
  const palavras = normalizarTexto(termo).split(/\s+/).filter(Boolean);
  return PRODUTOS.filter((produto) => {
    const nomeCategoria = buscarCategoria(produto.categoria).nome;
    const texto = normalizarTexto(`${produto.nome} ${produto.marca} ${produto.modelo} ${nomeCategoria}`);
    const combinaTexto = palavras.every((palavra) => texto.includes(palavra));
    const combinaCategoria = !categoria || produto.categoria === categoria;
    return combinaTexto && combinaCategoria;
  });
}

// Roda quando QUALQUER formulário de pesquisa é enviado
function tratarEnvioPesquisa(evento) {
  evento.preventDefault();   // impede a página de recarregar (comportamento padrão do formulário)
  const campo = $("input[type='search']", evento.currentTarget);
  const termo = campo.value.trim();

  if (!termo) {              // campo vazio: avisa em vez de pesquisar
    mostrarAviso("Digite o nome de um produto para pesquisar.", "erro");
    campo.focus();
    return;
  }
  salvarPesquisaNoHistorico(termo);
  navegar(montarUrl("/resultados", { q: termo }));
}

// Lista de sugestões que aparece ao digitar (<datalist> do HTML)
function preencherSugestoes() {
  $("#sugestoesProdutos").innerHTML = PRODUTOS.map((p) => `<option value="${escaparHtml(p.nome)}"></option>`).join("");
}


/* ============================================================ */
/* 4. FILTROS E ORDENAÇÃO [filtros]                              */
/* ============================================================ */

// Devolve uma NOVA lista ordenada. "a - b" negativo = a vem antes de b.
function ordenarProdutos(lista, ordem) {
  const criterios = {
    "menor-preco": (a, b) => a.menorPreco - b.menorPreco,
    "maior-preco": (a, b) => b.menorPreco - a.menorPreco,
    "maior-desconto": (a, b) => b.descontoPercentual - a.descontoPercentual,
    "maior-economia": (a, b) => b.economiaMaxima - a.economiaMaxima,
    "nome": (a, b) => a.nome.localeCompare(b.nome, "pt-BR")
  };
  return [...lista].sort(criterios[ordem] || criterios["menor-preco"]);
}

// Coloca as categorias dentro de um <select>
function preencherSelectCategorias(select, selecionada = "") {
  select.innerHTML =
    `<option value="">Todas as categorias</option>` +
    CATEGORIAS.map((c) => `<option value="${c.id}">${c.nome}</option>`).join("");
  select.value = selecionada;
}

// Ao mudar um filtro, vamos para o mesmo endereço com os novos parâmetros.
// (Assim o botão "voltar" do navegador também funciona.)
function aplicarFiltrosResultados() {
  navegar(montarUrl("/resultados", {
    q: lerRota().consulta.get("q") || "",
    cat: $("#filtroCategoriaResultados").value,
    ordem: $("#ordemResultados").value
  }));
}
function aplicarFiltrosOfertas() {
  navegar(montarUrl("/ofertas", {
    cat: $("#filtroCategoriaOfertas").value,
    ordem: $("#ordemOfertas").value
  }));
}


/* ============================================================ */
/* 5. CARDS DE PRODUTO [cards]                                   */
/* Estas funções DEVOLVEM um texto HTML. Quem chama coloca esse  */
/* texto na página com innerHTML.                                */
/* ============================================================ */
function criarCardProduto(produto) {
  const loja = buscarLoja(produto.precos[0].lojaId);   // precos[0] = loja mais barata
  const categoria = buscarCategoria(produto.categoria);

  // Os ${...} abaixo são trocados pelos valores reais do produto
  return `
    <article class="card">
      <div class="card__imagem">
        <img src="${produto.imagem}" alt="Imagem ilustrativa de ${produto.nome}" width="400" height="300" loading="lazy">
        <span class="selo selo--desconto">-${produto.descontoPercentual}%</span>
      </div>
      <div class="card__corpo">
        <p class="card__categoria">${categoria.nome}</p>
        <h3 class="card__titulo"><a href="#/produto/${produto.id}">${produto.nome}</a></h3>
        <p class="card__marca">${produto.marca} · ${produto.modelo}</p>
        <p class="card__precos">
          <span class="preco-antigo"><span class="sr-only">Preço anterior (fictício): </span>${formatarPreco(produto.precoAnterior)}</span>
          <span class="preco-atual"><span class="sr-only">Menor preço: </span>${formatarPreco(produto.menorPreco)}</span>
        </p>
        <p class="card__loja">Menor preço em <strong>${loja.nome}</strong></p>
        <div class="card__acoes">
          <a class="botao botao--primario" href="#/produto/${produto.id}">Comparar preços</a>
          ${criarBotaoFavorito(produto, false)}
        </div>
      </div>
    </article>`;
}

// Junta vários cards em um só texto
function criarGradeProdutos(lista) {
  return lista.map(criarCardProduto).join("");
}

// Card de categoria (ícone + nome + quantidade de produtos)
function criarCardCategoria(categoria, atual = false) {
  const quantidade = PRODUTOS.filter((p) => p.categoria === categoria.id).length;
  return `
    <a class="card-categoria" href="#/categorias?cat=${categoria.id}" ${atual ? 'aria-current="true"' : ""}>
      <span class="card-categoria__icone" aria-hidden="true">${categoria.icone}</span>
      <span>${categoria.nome}</span>
      <span class="card-categoria__quantidade">${quantidade} produtos</span>
    </a>`;
}


/* ============================================================ */
/* 6. COMPARAÇÃO DE PREÇOS [comparacao]                          */
/* ============================================================ */

// Tabela com UMA LINHA POR LOJA. A loja mais barata recebe o selo
// "MENOR PREÇO". As lojas já vêm ordenadas do data.js (barata -> cara).
function criarTabelaComparacao(produto) {
  const menor = produto.menorPreco;

  const linhas = produto.precos.map((oferta) => {
    const loja = buscarLoja(oferta.lojaId);
    const ehMenor = oferta.preco === menor;
    const diferenca = oferta.preco - menor;                    // quanto é mais cara que a melhor
    const percentual = (diferenca / menor) * 100;
    const textoDiferenca = ehMenor
      ? "—"
      : `+ ${formatarPreco(diferenca)} (+${percentual.toFixed(1).replace(".", ",")}%)`;

    return `
      <tr class="${ehMenor ? "linha-menor" : ""}">
        <td class="loja">${loja.nome} ${ehMenor ? '<span class="selo selo--menor">MENOR PREÇO</span>' : ""}</td>
        <td class="num preco-tabela">${formatarPreco(oferta.preco)}</td>
        <td class="num diferenca">${textoDiferenca}</td>
        <td class="num">
          <a class="botao ${ehMenor ? "botao--primario" : ""}" href="${loja.url}" target="_blank" rel="noopener noreferrer">
            Ver oferta<span class="sr-only"> de ${produto.nome} na ${loja.nome} (abre em nova aba)</span>
          </a>
        </td>
      </tr>`;
  }).join("");

  return `
    <div class="tabela-rolagem">
      <table class="tabela-precos">
        <caption class="sr-only">Preços fictícios de ${produto.nome} em cada loja, do menor para o maior</caption>
        <thead>
          <tr>
            <th scope="col">Loja</th>
            <th scope="col" class="num">Preço</th>
            <th scope="col" class="num">Diferença</th>
            <th scope="col" class="num"><span class="sr-only">Link da oferta</span></th>
          </tr>
        </thead>
        <tbody>${linhas}</tbody>
      </table>
    </div>`;
}

// Um item da página de resultados: imagem + características + tabela
function criarResultadoComparacao(produto) {
  return `
    <article class="resultado">
      <div class="resultado__imagem">
        <img src="${produto.imagem}" alt="Imagem ilustrativa de ${produto.nome}" width="400" height="300" loading="lazy">
      </div>
      <div class="resultado__conteudo">
        <h2 class="resultado__titulo"><a href="#/produto/${produto.id}">${produto.nome}</a></h2>
        <p class="card__marca">${produto.marca} · Modelo ${produto.modelo} · ${buscarCategoria(produto.categoria).nome}</p>
        <ul class="lista-specs">${produto.specs.map((s) => `<li>${s}</li>`).join("")}</ul>
        ${criarTabelaComparacao(produto)}
        <p class="diferenca" style="margin-top:.75rem">
          Diferença entre a loja mais cara e a mais barata: <strong>${formatarPreco(produto.economiaMaxima)}</strong>.
        </p>
        <div class="card__acoes" style="max-width:380px">
          <a class="botao botao--primario" href="#/produto/${produto.id}">Ver página do produto</a>
          ${criarBotaoFavorito(produto, false)}
        </div>
      </div>
    </article>`;
}


/* ============================================================ */
/* 7. FAVORITOS [favoritos]                                      */
/* Guardamos só os IDS dos produtos favoritos (ex.: ["rtx-4060"])*/
/* na memória do navegador. Eles continuam ao recarregar.        */
/* ============================================================ */
function lerFavoritos() { return lerArmazenamento(CHAVES.favoritos, []); }
function ehFavorito(id) { return lerFavoritos().includes(id); }

// Botão de coração. aria-pressed="true" = favoritado (o CSS pinta de roxo).
// "comTexto" decide se mostra só o ícone ou ícone + palavra.
function criarBotaoFavorito(produto, comTexto) {
  const ativo = ehFavorito(produto.id);
  return `
    <button type="button" class="botao ${comTexto ? "" : "botao--icone"} botao-favorito" data-favorito="${produto.id}"
            aria-pressed="${ativo}" aria-label="Favoritar ${produto.nome}">
      <span class="botao-favorito__icone" aria-hidden="true">${ativo ? "♥" : "♡"}</span>
      ${comTexto ? `<span class="botao-favorito__texto">${ativo ? "Favoritado" : "Favoritar"}</span>` : ""}
    </button>`;
}

// Adiciona o produto aos favoritos, ou remove se já estava
function alternarFavorito(id) {
  const favoritos = lerFavoritos();
  const produto = buscarProdutoPorId(id);

  if (favoritos.includes(id)) {
    salvarArmazenamento(CHAVES.favoritos, favoritos.filter((f) => f !== id));   // remove
    mostrarAviso(`Removido dos favoritos: ${produto.nome}`);
  } else {
    salvarArmazenamento(CHAVES.favoritos, [...favoritos, id]);                  // adiciona
    mostrarAviso(`Adicionado aos favoritos: ${produto.nome}`, "sucesso");
  }
  atualizarBotoesFavorito();
  // Nas páginas que LISTAM favoritos, redesenha para o card sumir/aparecer
  const pagina = lerRota().pagina;
  if (pagina === "favoritos" || pagina === "perfil") atualizarPaginaAtual();
}

// Atualiza o coração de TODOS os botões na tela e o número no menu
function atualizarBotoesFavorito() {
  $$("[data-favorito]").forEach((botao) => {
    const ativo = ehFavorito(botao.dataset.favorito);    // dataset.favorito = o data-favorito do HTML
    botao.setAttribute("aria-pressed", String(ativo));
    const icone = $(".botao-favorito__icone", botao);
    const texto = $(".botao-favorito__texto", botao);
    if (icone) icone.textContent = ativo ? "♥" : "♡";
    if (texto) texto.textContent = ativo ? "Favoritado" : "Favoritar";
  });
  const total = lerFavoritos().length;
  $("#contadorFavoritos").textContent = total;
  $("#contadorFavoritos").setAttribute("aria-label", `${total} ${total === 1 ? "favorito" : "favoritos"}`);
}


/* ============================================================ */
/* 8. HISTÓRICO DE PESQUISAS [historico]                         */
/* ============================================================ */
function lerHistorico() { return lerArmazenamento(CHAVES.historico, []); }

// Guarda as 10 últimas pesquisas, sem repetir (a mais nova vem primeiro)
function salvarPesquisaNoHistorico(termo) {
  const historico = lerHistorico().filter((t) => normalizarTexto(t) !== normalizarTexto(termo));
  historico.unshift(termo);                                   // unshift = coloca no início
  salvarArmazenamento(CHAVES.historico, historico.slice(0, 10));
}

function limparHistorico() {
  salvarArmazenamento(CHAVES.historico, []);
  mostrarAviso("Histórico de pesquisas apagado.");
  atualizarPaginaAtual();
}

// Cada pesquisa antiga vira um "chip" (botãozinho) que repete a busca
function criarChipsHistorico() {
  return lerHistorico().map((termo) =>
    `<li><a class="chip" href="#/resultados?q=${encodeURIComponent(termo)}">${escaparHtml(termo)}</a></li>`
  ).join("");
}


/* ============================================================ */
/* 9. ALERTAS DE PREÇO (DEMONSTRATIVO) [alertas]                 */
/* Não existe servidor: o alerta fica salvo no navegador e o     */
/* "aviso" é só uma mensagem na tela. O botão "Simular queda"    */
/* finge que o preço caiu, para dar para ver o alerta funcionando.*/
/* ============================================================ */
function lerAlertas() { return lerArmazenamento(CHAVES.alertas, []); }

// Verifica se o preço desejado já foi atingido
function calcularStatusAlerta(alerta) {
  const produto = buscarProdutoPorId(alerta.produtoId);
  // precoSimulado só existe depois de clicar em "Simular queda de preço"
  const precoAtual = Math.min(produto.menorPreco, alerta.precoSimulado ?? Infinity);
  return { produto, precoAtual, atingido: precoAtual <= alerta.precoDesejado };
}

// Lista de alertas. "comAcoes" mostra os botões Simular/Remover.
function criarListaAlertas(alertas, comAcoes) {
  if (!alertas.length) {
    return `<div class="vazio"><p>Nenhum alerta cadastrado.</p></div>`;
  }
  return alertas.map((alerta) => {
    const status = calcularStatusAlerta(alerta);
    return `
      <article class="alerta-item ${status.atingido ? "alerta-item--atingido" : ""}">
        <h3><a href="#/produto/${status.produto.id}">${status.produto.nome}</a></h3>
        <div class="alerta-item__dados">
          <span>Preço atual: <strong>${formatarPreco(status.precoAtual)}</strong></span>
          <span>Preço desejado: <strong>${formatarPreco(alerta.precoDesejado)}</strong></span>
          <span>${status.atingido
            ? '<span class="selo selo--ok">PREÇO ATINGIDO</span>'
            : '<span class="selo selo--info">Monitorando</span>'}</span>
        </div>
        ${comAcoes ? `
          <div class="alerta-item__acoes">
            ${status.atingido ? "" : `<button type="button" class="botao" data-simular-alerta="${alerta.id}">Simular queda de preço</button>`}
            <button type="button" class="botao botao--perigo" data-remover-alerta="${alerta.id}">Remover alerta</button>
          </div>` : ""}
      </article>`;
  }).join("");
}

// Mostra o preço atual do produto escolhido no formulário
function atualizarPrecoAtualDoFormulario() {
  const produto = buscarProdutoPorId($("#alertaProduto").value);
  $("#alertaPrecoAtual").textContent = produto ? formatarPreco(produto.menorPreco) : "—";
}

function criarAlerta(evento) {
  evento.preventDefault();
  const campoProduto = $("#alertaProduto");
  const campoPreco = $("#alertaPreco");
  const produto = buscarProdutoPorId(campoProduto.value);
  const preco = parseFloat(campoPreco.value);

  // Validação: cada verificação mostra uma mensagem de erro (seção 14)
  let ok = true;
  ok = verificar(campoProduto, !!produto, "Escolha um produto.") && ok;
  if (!produto) verificar(campoPreco, true, "");     // sem produto: limpa erro antigo do preço
  if (produto) {
    ok = verificar(campoPreco, preco > 0, "Informe um preço desejado maior que zero.") &&
         verificar(campoPreco, preco < produto.menorPreco,
           `O preço desejado deve ser menor que o preço atual (${formatarPreco(produto.menorPreco)}).`) && ok;
  }
  if (!ok) return focarPrimeiroErro(evento.currentTarget);

  const alertas = lerAlertas();
  alertas.push({ id: "a" + Date.now(), produtoId: produto.id, precoDesejado: preco });   // Date.now() = id único
  salvarArmazenamento(CHAVES.alertas, alertas);
  campoPreco.value = "";
  mostrarAviso(`Alerta criado! Você seria avisado quando ${produto.nome} chegar a ${formatarPreco(preco)}.`, "sucesso");
  atualizarPaginaAtual();
}

// Demonstração: finge que o preço caiu até o valor desejado
function simularQuedaDePreco(idAlerta) {
  const alertas = lerAlertas();
  const alerta = alertas.find((a) => a.id === idAlerta);
  if (!alerta) return;
  alerta.precoSimulado = alerta.precoDesejado;
  salvarArmazenamento(CHAVES.alertas, alertas);
  mostrarAviso(`🔔 (simulação) ${buscarProdutoPorId(alerta.produtoId).nome} chegou a ${formatarPreco(alerta.precoDesejado)}!`, "sucesso");
  atualizarPaginaAtual();
}

function removerAlerta(idAlerta) {
  salvarArmazenamento(CHAVES.alertas, lerAlertas().filter((a) => a.id !== idAlerta));
  mostrarAviso("Alerta removido.");
  atualizarPaginaAtual();
}


/* ============================================================ */
/* 10. LOGIN, CADASTRO E PERFIL (DEMONSTRATIVO) [login]          */
/* ATENÇÃO: isto NÃO é seguro! As contas ficam no navegador.     */
/* Num site de verdade, o login é feito por um SERVIDOR com      */
/* banco de dados e senhas criptografadas.                       */
/* ============================================================ */
function lerUsuarios() { return lerArmazenamento(CHAVES.usuarios, []); }
function lerSessao() { return lerArmazenamento(CHAVES.sessao, null); }   // null = ninguém logado

// Não guardamos a senha "pura". btoa() só embaralha o texto (base64) —
// serve para mostrar a ideia, mas NÃO é criptografia de verdade.
function codificarSenha(senha) { return btoa(encodeURIComponent(senha)); }

// Confere se o e-mail tem o formato nome@site.com
function emailValido(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email); }

function cadastrarUsuario(evento) {
  evento.preventDefault();
  const formulario = evento.currentTarget;
  const campoNome = $("#cadNome"), campoEmail = $("#cadEmail"), campoSenha = $("#cadSenha"), campoConfirma = $("#cadConfirma");
  const nome = campoNome.value.trim();
  const email = campoEmail.value.trim().toLowerCase();

  // Cada linha confere uma regra. "ok" vira false se QUALQUER regra falhar.
  let ok = true;
  ok = verificar(campoNome, nome.length >= 2, "Informe seu nome (mínimo de 2 letras).") && ok;
  ok = verificar(campoEmail, emailValido(email), "Informe um e-mail válido, como nome@exemplo.com.") && ok;
  if (emailValido(email)) {
    ok = verificar(campoEmail, !lerUsuarios().some((u) => u.email === email), "Este e-mail já está cadastrado.") && ok;
  }
  ok = verificar(campoSenha, campoSenha.value.length >= 8, "A senha deve ter no mínimo 8 caracteres.") && ok;
  ok = verificar(campoConfirma, campoConfirma.value !== "" && campoConfirma.value === campoSenha.value, "As senhas não coincidem.") && ok;
  if (!ok) return focarPrimeiroErro(formulario);

  const usuarios = lerUsuarios();
  usuarios.push({ nome, email, senha: codificarSenha(campoSenha.value), criadoEm: new Date().toISOString() });
  salvarArmazenamento(CHAVES.usuarios, usuarios);
  salvarArmazenamento(CHAVES.sessao, { nome, email });      // já deixa a pessoa logada
  formulario.reset();
  atualizarMenuConta();
  mostrarAviso(`Conta criada! Bem-vindo(a), ${nome}.`, "sucesso");
  navegar("/perfil");
}

function entrarNaConta(evento) {
  evento.preventDefault();
  const formulario = evento.currentTarget;
  const campoEmail = $("#entrarEmail"), campoSenha = $("#entrarSenha");
  const email = campoEmail.value.trim().toLowerCase();

  let ok = true;
  ok = verificar(campoEmail, emailValido(email), "Informe um e-mail válido.") && ok;
  ok = verificar(campoSenha, campoSenha.value !== "", "Informe sua senha.") && ok;
  if (!ok) return focarPrimeiroErro(formulario);

  // Procura um usuário com esse e-mail E essa senha
  const usuario = lerUsuarios().find((u) => u.email === email && u.senha === codificarSenha(campoSenha.value));
  if (!usuario) {
    verificar(campoSenha, false, "E-mail ou senha incorretos.");
    return campoSenha.focus();
  }
  salvarArmazenamento(CHAVES.sessao, { nome: usuario.nome, email: usuario.email });
  formulario.reset();
  atualizarMenuConta();
  mostrarAviso(`Olá, ${usuario.nome}!`, "sucesso");
  navegar("/perfil");
}

function recuperarSenha(evento) {
  evento.preventDefault();
  const campo = $("#recEmail");
  if (!verificar(campo, emailValido(campo.value.trim()), "Informe um e-mail válido.")) return campo.focus();
  mostrarAviso("Demonstração: nenhum e-mail é enviado de verdade. Em um site real, você receberia um link de redefinição.", "sucesso");
  evento.currentTarget.reset();
}

function sairDaConta() {
  localStorage.removeItem(CHAVES.sessao);    // apaga a "sessão": ninguém mais logado
  atualizarMenuConta();
  mostrarAviso("Você saiu da conta.");
  navegar("/home");
}

// No menu, troca "Entrar" por "Olá, Nome" quando há alguém logado
function atualizarMenuConta() {
  const sessao = lerSessao();
  const link = $("#linkConta");
  link.textContent = sessao ? `Olá, ${sessao.nome.split(" ")[0]}` : "Entrar";
  link.setAttribute("href", sessao ? "#/perfil" : "#/login");
}

// Abas Entrar / Cadastrar / Recuperar: mostra um painel e esconde os outros
function mostrarAba(nome) {
  ["entrar", "cadastrar", "recuperar"].forEach((aba) => { $(`#painel-${aba}`).hidden = aba !== nome; });
  ["entrar", "cadastrar"].forEach((aba) => {
    $(`#aba-${aba}`).setAttribute("aria-selected", String(aba === nome));
  });
}

function renderizarLogin(rota) {
  mostrarAba(rota.consulta.get("aba") || "entrar");
}

// Página de perfil: dados da conta, favoritos, alertas, histórico e preferências
function renderizarPerfil() {
  const sessao = lerSessao();
  const alvo = $("#conteudoPerfil");

  if (!sessao) {    // ninguém logado: convida a entrar
    alvo.innerHTML = `
      <div class="vazio" style="margin-top:2rem">
        <h1 class="pagina__titulo" style="margin-top:0">Meu perfil</h1>
        <p>Entre na sua conta para ver seu perfil.</p>
        <a class="botao botao--primario" href="#/login">Entrar ou cadastrar</a>
      </div>`;
    return;
  }

  const usuario = lerUsuarios().find((u) => u.email === sessao.email);
  const desde = usuario ? new Date(usuario.criadoEm).toLocaleDateString("pt-BR") : "—";
  const config = lerConfig();
  const favoritos = lerFavoritos().map(buscarProdutoPorId).filter(Boolean);
  const historico = lerHistorico();

  alvo.innerHTML = `
    <div class="perfil__cabecalho">
      <div class="perfil__avatar" aria-hidden="true">${escaparHtml(sessao.nome.charAt(0).toUpperCase())}</div>
      <div>
        <h1 class="pagina__titulo" style="margin:0">${escaparHtml(sessao.nome)}</h1>
        <p class="secao__texto" style="margin:0">${escaparHtml(sessao.email)} · Membro desde ${desde}</p>
      </div>
      <button type="button" class="botao" data-sair style="margin-left:auto">Sair da conta</button>
    </div>

    <section class="bloco" aria-labelledby="tPerfFav">
      <h2 id="tPerfFav">Produtos favoritos</h2>
      ${favoritos.length ? `<div class="grade">${criarGradeProdutos(favoritos)}</div>` : '<div class="vazio"><p>Nenhum favorito ainda.</p></div>'}
    </section>

    <section class="bloco" aria-labelledby="tPerfAlertas">
      <h2 id="tPerfAlertas">Alertas de preço cadastrados</h2>
      ${criarListaAlertas(lerAlertas(), true)}
    </section>

    <section class="bloco" aria-labelledby="tPerfHist">
      <h2 id="tPerfHist">Histórico de pesquisas</h2>
      ${historico.length
        ? `<ul class="recentes__lista" style="justify-content:flex-start">${criarChipsHistorico()}</ul>
           <p><button type="button" class="botao-link" data-limpar-historico>Limpar histórico</button></p>`
        : '<div class="vazio"><p>Você ainda não pesquisou nada.</p></div>'}
    </section>

    <section class="bloco" aria-labelledby="tPerfPref">
      <h2 id="tPerfPref">Preferências</h2>
      <div class="preferencias cartao">
        <div class="campo">
          <label for="prefTema">Tema</label>
          <select id="prefTema" data-preferencia="tema">
            <option value="dark" ${config.tema === "dark" ? "selected" : ""}>Escuro</option>
            <option value="light" ${config.tema === "light" ? "selected" : ""}>Claro</option>
          </select>
        </div>
        <div class="campo">
          <label for="prefFonte">Tamanho da fonte</label>
          <select id="prefFonte" data-preferencia="fonte">
            ${TAMANHOS_FONTE.map((t) => `<option value="${t}" ${config.fonte === t ? "selected" : ""}>${t}%</option>`).join("")}
          </select>
        </div>
        <div class="campo">
          <label for="prefOrdenacao">Ordenação padrão dos resultados</label>
          <select id="prefOrdenacao" data-preferencia="ordenacao">
            <option value="menor-preco" ${config.ordenacao === "menor-preco" ? "selected" : ""}>Menor preço</option>
            <option value="maior-economia" ${config.ordenacao === "maior-economia" ? "selected" : ""}>Maior economia entre lojas</option>
            <option value="nome" ${config.ordenacao === "nome" ? "selected" : ""}>Nome (A–Z)</option>
          </select>
        </div>
      </div>
    </section>`;
}

// Salva uma preferência escolhida no perfil
function salvarPreferencia(campo) {
  const tipo = campo.dataset.preferencia;
  if (tipo === "tema") aplicarTema(campo.value);
  if (tipo === "fonte") aplicarTamanhoFonte(parseFloat(campo.value));
  if (tipo === "ordenacao") salvarConfig({ ordenacao: campo.value });
  mostrarAviso("Preferência salva.", "sucesso");
}


/* ============================================================ */
/* 11. TEMA CLARO / ESCURO [temas]                               */
/* O tema é um atributo na tag <html>: data-theme="dark" ou      */
/* "light". O CSS (seção 13) troca as cores a partir dele.       */
/* ============================================================ */
function aplicarTema(tema) {
  document.documentElement.setAttribute("data-theme", tema);   // documentElement = a tag <html>
  salvarConfig({ tema });                                       // lembra a escolha
  const claro = tema === "light";
  const botao = $("#botaoTema");
  botao.setAttribute("aria-pressed", String(claro));
  botao.setAttribute("aria-label", claro ? "Ativar modo escuro" : "Ativar modo claro");
  $("#iconeTema").textContent = claro ? "☾" : "☀";
}

function alternarTema() {
  aplicarTema(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
}


/* ============================================================ */
/* 12. TAMANHO DA FONTE (ACESSIBILIDADE) [acessibilidade]        */
/* Todo o CSS usa "rem", que é proporcional ao tamanho da letra  */
/* da tag <html>. Mudando esse tamanho, o site INTEIRO cresce    */
/* ou diminui junto (WCAG: texto ampliável).                     */
/* ============================================================ */
const TAMANHOS_FONTE = [87.5, 100, 112.5, 125, 150];   // % disponíveis

function aplicarTamanhoFonte(porcentagem) {
  document.documentElement.style.fontSize = porcentagem + "%";
  salvarConfig({ fonte: porcentagem });
  const indice = TAMANHOS_FONTE.indexOf(porcentagem);
  $("#botaoFonteMenos").disabled = indice <= 0;                          // já no menor: desativa A−
  $("#botaoFonteMais").disabled = indice >= TAMANHOS_FONTE.length - 1;   // já no maior: desativa A+
}

// passo = -1 (diminuir) ou +1 (aumentar): anda uma posição na lista
function mudarTamanhoFonte(passo) {
  const atual = TAMANHOS_FONTE.indexOf(lerConfig().fonte);
  const novoIndice = Math.min(Math.max((atual === -1 ? 1 : atual) + passo, 0), TAMANHOS_FONTE.length - 1);
  aplicarTamanhoFonte(TAMANHOS_FONTE[novoIndice]);
  mostrarAviso(`Tamanho da fonte: ${TAMANHOS_FONTE[novoIndice]}%`);
}


/* ============================================================ */
/* 13. CARROSSEL DE DESTAQUES [carrossel]                        */
/* Mostra um produto por vez. Tem: botões anterior/próximo,      */
/* bolinhas, passagem automática, botão de PAUSA e setas do      */
/* teclado. (A pausa é exigência de acessibilidade: movimento    */
/* automático precisa poder ser parado.)                         */
/* ============================================================ */
// Estado do carrossel: qual slide aparece, quantos existem e o "relógio"
const carrossel = { indice: 0, total: 0, temporizador: null, pausado: false };

function criarSlideCarrossel(produto, posicao, total) {
  const loja = buscarLoja(produto.precos[0].lojaId);
  return `
    <article class="carrossel__slide" role="group" aria-roledescription="slide" aria-label="${posicao + 1} de ${total}">
      <div class="carrossel__imagem">
        <img src="${produto.imagem}" alt="Imagem ilustrativa de ${produto.nome}" width="400" height="300">
      </div>
      <div>
        <span class="selo selo--destaque">DESTAQUE</span>
        <h3 class="carrossel__titulo">${produto.nome}</h3>
        <p class="carrossel__preco">${formatarPreco(produto.menorPreco)}</p>
        <p class="carrossel__loja">Menor preço em ${loja.nome} · <span class="selo selo--desconto">-${produto.descontoPercentual}%</span></p>
        <div class="carrossel__acoes">
          <a class="botao botao--primario" href="#/produto/${produto.id}">Comparar preços</a>
          ${criarBotaoFavorito(produto, true)}
        </div>
      </div>
    </article>`;
}

// Vai para o slide número "indice". O "%" faz dar a volta: depois do
// último vem o primeiro, e antes do primeiro vem o último.
function mostrarSlide(indice) {
  carrossel.indice = (indice + carrossel.total) % carrossel.total;
  // Desliza o trilho: slide 0 -> 0%, slide 1 -> -100%, slide 2 -> -200%...
  $("#carrosselTrilho").style.transform = `translateX(-${carrossel.indice * 100}%)`;

  $$(".carrossel__slide").forEach((slide, i) => {
    const ativo = i === carrossel.indice;
    slide.setAttribute("aria-hidden", String(!ativo));   // leitor de tela ignora slides escondidos
    slide.inert = !ativo;                                  // e o TAB também não entra neles
  });
  $$(".carrossel__ponto").forEach((ponto, i) => {
    if (i === carrossel.indice) ponto.setAttribute("aria-current", "true");   // bolinha cheia
    else ponto.removeAttribute("aria-current");
  });
}

// Passagem automática: troca de slide a cada 6000 ms (6 segundos)
function iniciarRotacaoAutomatica() {
  pararRotacaoAutomatica();
  if (carrossel.pausado) return;
  carrossel.temporizador = setInterval(() => mostrarSlide(carrossel.indice + 1), 6000);
}
function pararRotacaoAutomatica() {
  clearInterval(carrossel.temporizador);
  carrossel.temporizador = null;
}

// Botão de pausa ❚❚ / ▶
function alternarPausaCarrossel() {
  carrossel.pausado = !carrossel.pausado;
  const botao = $("#carrosselPausa");
  botao.textContent = carrossel.pausado ? "▶" : "❚❚";
  botao.setAttribute("aria-label", carrossel.pausado ? "Retomar rotação automática" : "Pausar rotação automática");
  if (carrossel.pausado) pararRotacaoAutomatica(); else iniciarRotacaoAutomatica();
}

// Monta o carrossel (roda uma vez, quando o site abre)
function iniciarCarrossel() {
  const destaques = PRODUTOS.filter((p) => p.destaque);     // só produtos com destaque: true
  carrossel.total = destaques.length;
  $("#carrosselTrilho").innerHTML = destaques.map((p, i) => criarSlideCarrossel(p, i, destaques.length)).join("");
  $("#carrosselPontos").innerHTML = destaques
    .map((_, i) => `<button type="button" class="carrossel__ponto" data-slide="${i}" aria-label="Ir para o destaque ${i + 1}"></button>`)
    .join("");

  // Botões. Depois de clicar, reiniciamos o relógio dos 6 segundos.
  $("#carrosselAnterior").addEventListener("click", () => { mostrarSlide(carrossel.indice - 1); iniciarRotacaoAutomatica(); });
  $("#carrosselProximo").addEventListener("click", () => { mostrarSlide(carrossel.indice + 1); iniciarRotacaoAutomatica(); });
  $("#carrosselPausa").addEventListener("click", alternarPausaCarrossel);
  $("#carrosselPontos").addEventListener("click", (e) => {
    const ponto = e.target.closest("[data-slide]");
    if (ponto) { mostrarSlide(Number(ponto.dataset.slide)); iniciarRotacaoAutomatica(); }
  });

  // Pausa enquanto o mouse ou o foco estão no carrossel (dá tempo de ler)
  const area = $("#carrossel");
  area.addEventListener("mouseenter", pararRotacaoAutomatica);
  area.addEventListener("mouseleave", iniciarRotacaoAutomatica);
  area.addEventListener("focusin", pararRotacaoAutomatica);
  area.addEventListener("focusout", iniciarRotacaoAutomatica);
  area.addEventListener("keydown", (e) => {           // setas do teclado
    if (e.key === "ArrowLeft") mostrarSlide(carrossel.indice - 1);
    if (e.key === "ArrowRight") mostrarSlide(carrossel.indice + 1);
  });

  // Quem pediu "menos animação" no sistema começa com o carrossel pausado
  carrossel.pausado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (carrossel.pausado) {
    $("#carrosselPausa").textContent = "▶";
    $("#carrosselPausa").setAttribute("aria-label", "Retomar rotação automática");
  }
  mostrarSlide(0);
  iniciarRotacaoAutomatica();
}


/* ============================================================ */
/* 14. FORMULÁRIOS: VALIDAÇÃO E CONTATO [formularios]            */
/*                                                               */
/* Todos os formulários usam o mesmo esquema de erros:           */
/*   - cada campo tem um <p class="campo__erro" id="erro-IDDOCAMPO">*/
/*   - verificar(campo, condição, mensagem) escreve a mensagem   */
/*     ali quando a condição é falsa                             */
/*   - aria-describedby no HTML liga o campo à mensagem, para o  */
/*     leitor de tela ler o erro junto com o campo (WCAG).       */
/* ============================================================ */

// Confere UMA regra. Se "condicao" for verdadeira: limpa o erro e devolve true.
// Se for falsa: mostra a mensagem, marca o campo como inválido e devolve false.
function verificar(campo, condicao, mensagem) {
  const elementoErro = document.getElementById("erro-" + campo.id);
  campo.setAttribute("aria-invalid", condicao ? "false" : "true");   // o CSS pinta a borda de vermelho
  if (elementoErro) elementoErro.textContent = condicao ? "" : mensagem;
  return condicao;
}

// Leva o cursor para o primeiro campo com erro
function focarPrimeiroErro(formulario) {
  const campo = $('[aria-invalid="true"]', formulario);
  if (campo) campo.focus();
}

function enviarContato(evento) {
  evento.preventDefault();
  const formulario = evento.currentTarget;
  $("#contatoSucesso").hidden = true;

  const nome = $("#contatoNome"), email = $("#contatoEmail"), assunto = $("#contatoAssunto"), mensagem = $("#contatoMensagem");

  let ok = true;
  ok = verificar(nome, nome.value.trim().length >= 2, "Informe seu nome.") && ok;
  ok = verificar(email, emailValido(email.value.trim()), "Informe um e-mail válido.") && ok;
  ok = verificar(assunto, assunto.value !== "", "Escolha um assunto.") && ok;
  ok = verificar(mensagem, mensagem.value.trim().length >= 10, "A mensagem deve ter pelo menos 10 caracteres.") && ok;
  if (!ok) return focarPrimeiroErro(formulario);

  // Sem servidor: a mensagem fica guardada no navegador
  const mensagens = lerArmazenamento(CHAVES.mensagens, []);
  mensagens.push({ nome: nome.value.trim(), email: email.value.trim(), assunto: assunto.value, mensagem: mensagem.value.trim(), data: new Date().toISOString() });
  salvarArmazenamento(CHAVES.mensagens, mensagens);

  formulario.reset();
  $("#contatoSucesso").textContent = "Mensagem enviada! (Demonstração: ela foi salva apenas neste navegador.)";
  $("#contatoSucesso").hidden = false;
}


/* ============================================================ */
/* 15. GRÁFICO DE HISTÓRICO DE PREÇOS [graficos]                 */
/* O gráfico é um SVG (desenho feito de código) criado aqui, sem */
/* nenhuma biblioteca. Os dados são FICTÍCIOS.                   */
/* ============================================================ */
const PERIODOS_GRAFICO = [
  { dias: 7, rotulo: "Últimos 7 dias" },
  { dias: 30, rotulo: "Últimos 30 dias" },
  { dias: 90, rotulo: "Últimos 3 meses" },
  { dias: 180, rotulo: "Últimos 6 meses" }
];

// Cria 180 dias de preços fictícios. A ideia: o preço antigo era mais alto
// e foi caindo até o preço de hoje, com pequenas ondas no caminho.
// Math.sin() cria essas ondas, sem números aleatórios: assim o gráfico é
// sempre igual para o mesmo produto.
function gerarHistoricoPreco(produto) {
  const fase = textoParaNumero(produto.id) % 10;     // muda a "onda" de cada produto
  const hoje = new Date();
  const pontos = [];

  for (let dia = 0; dia < 180; dia++) {               // dia 0 = mais antigo, dia 179 = hoje
    const restante = 1 - dia / 179;                   // 1 no começo, 0 hoje
    const onda = (Math.sin(dia / 9 + fase) + 1) / 2;  // vai e volta entre 0 e 1
    const valor = produto.menorPreco * (1 + restante * (0.06 + 0.04 * onda));   // hoje: restante = 0 -> preço atual

    const data = new Date(hoje);
    data.setDate(hoje.getDate() - (179 - dia));       // data de cada ponto
    pontos.push({ data, valor: Math.round(valor * 100) / 100 });
  }
  return pontos;
}

function formatarDataCurta(data) {
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

// Desenha o gráfico dentro de "container" usando a lista de "pontos"
function desenharGrafico(container, pontos) {
  // Tamanho do desenho e margens (espaço para os números do lado)
  const largura = 640, altura = 260;
  const margem = { esq: 82, dir: 16, topo: 16, base: 30 };
  const larguraUtil = largura - margem.esq - margem.dir;
  const alturaUtil = altura - margem.topo - margem.base;

  // Menor e maior valor, com uma folga de 8% para a linha não encostar nas bordas
  const valores = pontos.map((p) => p.valor);
  const menor = Math.min(...valores), maior = Math.max(...valores);
  const folga = (maior - menor) * 0.08 || 1;
  const minimo = menor - folga, maximo = maior + folga;

  // Convertem "número do ponto" e "preço" em posição X e Y no desenho.
  // (No SVG o Y cresce para BAIXO, por isso o preço maior fica com Y menor.)
  const posX = (i) => margem.esq + (i * larguraUtil) / (pontos.length - 1);
  const posY = (valor) => margem.topo + ((maximo - valor) / (maximo - minimo)) * alturaUtil;

  // A linha: "M x y" = começa aqui; "L x y" = traça uma reta até aqui
  const caminho = pontos.map((p, i) => `${i ? "L" : "M"}${posX(i).toFixed(1)} ${posY(p.valor).toFixed(1)}`).join(" ");
  const fundoY = margem.topo + alturaUtil;
  // A área colorida embaixo: a mesma linha, fechada pelo fundo do gráfico
  const area = `${caminho} L${posX(pontos.length - 1).toFixed(1)} ${fundoY} L${posX(0).toFixed(1)} ${fundoY} Z`;

  // 4 linhas horizontais de grade, cada uma com seu preço
  let grade = "";
  for (let k = 0; k < 4; k++) {
    const valor = maximo - (k * (maximo - minimo)) / 3;
    const y = posY(valor).toFixed(1);
    grade += `<line class="grafico__grade" x1="${margem.esq}" x2="${largura - margem.dir}" y1="${y}" y2="${y}"/>` +
             `<text class="grafico__texto" x="${margem.esq - 8}" y="${Number(y) + 4}" text-anchor="end">${formatarPreco(valor)}</text>`;
  }

  // Números do resumo embaixo do gráfico
  const media = valores.reduce((soma, v) => soma + v, 0) / valores.length;
  const variacao = ((valores[valores.length - 1] - valores[0]) / valores[0]) * 100;
  const descricao = `Gráfico de linha do histórico de preços (dados fictícios). Menor valor ${formatarPreco(menor)}, maior valor ${formatarPreco(maior)}.`;

  container.innerHTML = `
    <svg class="grafico__svg" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="${descricao}">
      <defs>
        <linearGradient id="gradienteGrafico" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--roxo)" stop-opacity="0.35"/>
          <stop offset="1" stop-color="var(--roxo)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${grade}
      <path class="grafico__area" d="${area}"/>
      <path class="grafico__linha" d="${caminho}"/>
      <text class="grafico__texto" x="${margem.esq}" y="${altura - 8}">${formatarDataCurta(pontos[0].data)}</text>
      <text class="grafico__texto" x="${largura - margem.dir}" y="${altura - 8}" text-anchor="end">${formatarDataCurta(pontos[pontos.length - 1].data)}</text>
      <g id="graficoInterativo" style="visibility:hidden">
        <line class="grafico__guia" id="graficoGuia" y1="${margem.topo}" y2="${fundoY}"/>
        <circle class="grafico__ponto" id="graficoPonto" r="5"/>
      </g>
    </svg>
    <p class="grafico__leitura" id="graficoLeitura">Passe o mouse (ou toque) no gráfico para ver o preço de cada dia.</p>
    <dl class="grafico__resumo">
      <div><dt>Menor preço no período</dt><dd>${formatarPreco(menor)}</dd></div>
      <div><dt>Maior preço no período</dt><dd>${formatarPreco(maior)}</dd></div>
      <div><dt>Preço médio</dt><dd>${formatarPreco(media)}</dd></div>
      <div><dt>Variação no período</dt><dd>${variacao >= 0 ? "+" : ""}${variacao.toFixed(1).replace(".", ",")}%</dd></div>
    </dl>
    <p class="grafico__nota">Histórico <strong>demonstrativo</strong>: dados fictícios gerados pelo site.</p>`;

  // INTERAÇÃO: ao passar o mouse, descobre o ponto mais próximo e mostra o valor.
  const svg = $(".grafico__svg", container);
  const camada = $("#graficoInterativo", svg);

  const mostrarPonto = (evento) => {
    // Posição do mouse dentro do gráfico (convertida para a escala 640x260)
    const caixa = svg.getBoundingClientRect();
    const x = ((evento.clientX - caixa.left) / caixa.width) * largura;
    // Qual ponto da lista fica mais perto desse X?
    let i = Math.round(((x - margem.esq) / larguraUtil) * (pontos.length - 1));
    i = Math.min(Math.max(i, 0), pontos.length - 1);          // mantém entre 0 e o último

    // Move a linha guia e a bolinha para esse ponto
    $("#graficoGuia", svg).setAttribute("x1", posX(i));
    $("#graficoGuia", svg).setAttribute("x2", posX(i));
    $("#graficoPonto", svg).setAttribute("cx", posX(i));
    $("#graficoPonto", svg).setAttribute("cy", posY(pontos[i].valor));
    camada.style.visibility = "visible";

    $("#graficoLeitura", container).textContent = `${formatarDataCurta(pontos[i].data)} · ${formatarPreco(pontos[i].valor)}`;
  };
  svg.addEventListener("pointermove", mostrarPonto);   // pointer = mouse E toque
  svg.addEventListener("pointerdown", mostrarPonto);
  svg.addEventListener("pointerleave", () => { camada.style.visibility = "hidden"; });
}

// Desenha o gráfico da página do produto para o período escolhido
// (os últimos "dias" pontos da lista de 180)
function mostrarGraficoDoProduto(produto, dias) {
  desenharGrafico($("#areaGrafico"), gerarHistoricoPreco(produto).slice(-dias));
  $$("[data-periodo]").forEach((botao) => {
    botao.setAttribute("aria-pressed", String(Number(botao.dataset.periodo) === dias));   // botão do período ativo
  });
}


/* ============================================================ */
/* 16. DESENHO DAS PÁGINAS [paginas]                             */
/* Cada função "renderizar..." preenche o HTML de uma página.    */
/* É chamada pelo roteador (seção 2) quando a página é aberta.   */
/* ============================================================ */

// HOME. As vitrines não mudam, então são montadas só uma vez (inicializar).
function renderizarHome() {
  const historico = lerHistorico();
  $("#pesquisasRecentesHome").hidden = historico.length === 0;     // só aparece se houver histórico
  $("#listaPesquisasRecentes").innerHTML = criarChipsHistorico();
  atualizarBotoesFavorito();
}

function montarVitrinesDaHome() {
  $("#gradeCategoriasHome").innerHTML = CATEGORIAS.map((c) => criarCardCategoria(c)).join("");
  $("#gradePopulares").innerHTML = criarGradeProdutos(PRODUTOS.filter((p) => p.popular).slice(0, 8));      // .slice(0, 8) = só os 8 primeiros
  $("#gradeMelhoresOfertas").innerHTML = criarGradeProdutos(ordenarProdutos(PRODUTOS, "maior-economia").slice(0, 4));
  $("#gradeMaioresDescontos").innerHTML = criarGradeProdutos(ordenarProdutos(PRODUTOS, "maior-desconto").slice(0, 4));
  $("#gradeLancamentos").innerHTML = criarGradeProdutos(PRODUTOS.filter((p) => p.lancamento));
}

// RESULTADOS DA PESQUISA (#/resultados?q=...&cat=...&ordem=...)
function renderizarResultados(rota) {
  const termo = (rota.consulta.get("q") || "").trim();
  const categoria = rota.consulta.get("cat") || "";
  const ordem = rota.consulta.get("ordem") || lerConfig().ordenacao;

  // Deixa os campos da página iguais ao que está no endereço
  $("#campoPesquisaResultados").value = termo;
  preencherSelectCategorias($("#filtroCategoriaResultados"), categoria);
  $("#ordemResultados").value = ordem;

  const lista = ordenarProdutos(buscarProdutos(termo, categoria), ordem);
  $("#resumoResultados").textContent = termo
    ? `${lista.length} ${lista.length === 1 ? "produto encontrado" : "produtos encontrados"} para "${termo}".`
    : `${lista.length} produtos listados.`;

  if (lista.length) {
    $("#listaResultados").innerHTML = lista.map(criarResultadoComparacao).join("");
  } else {     // nada encontrado: mensagem + sugestões (heurística de Nielsen: ajudar o usuário)
    $("#listaResultados").innerHTML = `
      <div class="vazio"><p>Nenhum produto encontrado. Tente outro nome, marca ou modelo.</p></div>
      <h2 class="secao__titulo">Produtos populares</h2>
      <div class="grade">${criarGradeProdutos(PRODUTOS.filter((p) => p.popular).slice(0, 4))}</div>`;
  }
}

// CATEGORIAS (#/categorias ou #/categorias?cat=monitores)
function renderizarCategorias(rota) {
  const escolhida = rota.consulta.get("cat") || "";
  $("#gradeCategorias").innerHTML = CATEGORIAS.map((c) => criarCardCategoria(c, c.id === escolhida)).join("");

  // Se há uma categoria escolhida, mostra só ela; senão, mostra todas
  const exibidas = escolhida ? CATEGORIAS.filter((c) => c.id === escolhida) : CATEGORIAS;
  $("#conteudoCategorias").innerHTML =
    (escolhida ? `<p style="margin-top:1.5rem"><a href="#/categorias">← Ver todas as categorias</a></p>` : "") +
    exibidas.map((categoria) => `
      <section class="bloco-categoria" aria-labelledby="cat-${categoria.id}">
        <h2 class="secao__titulo" id="cat-${categoria.id}">${categoria.icone} ${categoria.nome}</h2>
        <div class="grade">${criarGradeProdutos(PRODUTOS.filter((p) => p.categoria === categoria.id))}</div>
      </section>`).join("");
}

// PÁGINA DO PRODUTO (#/produto/ID)
function renderizarProduto(rota) {
  const produto = buscarProdutoPorId(rota.parametro);    // rota.parametro = o ID que veio no endereço
  const alvo = $("#conteudoProduto");

  if (!produto) {    // ID que não existe
    alvo.innerHTML = `
      <div class="vazio" style="margin-top:2rem">
        <h1>Produto não encontrado</h1>
        <p>O endereço pode estar incorreto.</p>
        <a class="botao botao--primario" href="#/home">Voltar ao início</a>
      </div>`;
    return;
  }

  const categoria = buscarCategoria(produto.categoria);
  const lojaMenor = buscarLoja(produto.precos[0].lojaId);
  const similares = PRODUTOS.filter((p) => p.categoria === produto.categoria && p.id !== produto.id).slice(0, 4);

  alvo.innerHTML = `
    <nav class="migalhas" aria-label="Você está aqui">
      <a href="#/home">Início</a> / <a href="#/categorias?cat=${categoria.id}">${categoria.nome}</a> / <span aria-current="page">${produto.nome}</span>
    </nav>

    <div class="produto__topo">
      <div class="produto__imagem">
        <img src="${produto.imagem}" alt="Imagem ilustrativa de ${produto.nome}" width="400" height="300">
      </div>
      <div class="produto__info">
        <p class="card__categoria">${categoria.nome}</p>
        <h1>${produto.nome}</h1>
        <p class="card__marca">${produto.marca} · Modelo ${produto.modelo}</p>
        <p>${produto.nome} é um produto da marca ${produto.marca} (modelo ${produto.modelo}) na categoria ${categoria.nome}.
           Compare abaixo os preços em ${produto.precos.length} lojas e acompanhe o histórico de preços.</p>

        <div class="destaque-preco">
          <p class="destaque-preco__rotulo">Menor preço encontrado (dado fictício)</p>
          <p class="destaque-preco__valor">${formatarPreco(produto.menorPreco)}</p>
          <p style="margin:0">Na <strong>${lojaMenor.nome}</strong> ·
             <span class="selo selo--desconto">-${produto.descontoPercentual}%</span> sobre ${formatarPreco(produto.precoAnterior)} (preço anterior fictício)</p>
        </div>

        <div class="produto__botoes">
          ${criarBotaoFavorito(produto, true)}
          <a class="botao" href="#/alertas?produto=${produto.id}">🔔 Criar alerta de preço</a>
          <a class="botao botao--primario" href="${lojaMenor.url}" target="_blank" rel="noopener noreferrer">
            Ir para a ${lojaMenor.nome}<span class="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </div>
    </div>

    <section class="bloco" aria-labelledby="tCarac">
      <h2 id="tCarac">Características técnicas</h2>
      <dl class="dados-produto">
        <div><dt>Marca</dt><dd>${produto.marca}</dd></div>
        <div><dt>Modelo</dt><dd>${produto.modelo}</dd></div>
        <div><dt>Categoria</dt><dd>${categoria.nome}</dd></div>
      </dl>
      <ul class="lista-caracteristicas">${produto.specs.map((s) => `<li>${s}</li>`).join("")}</ul>
    </section>

    <section class="bloco" aria-labelledby="tComparacao">
      <h2 id="tComparacao">Comparação de preços</h2>
      ${criarTabelaComparacao(produto)}
    </section>

    <section class="bloco" aria-labelledby="tHistorico">
      <h2 id="tHistorico">Histórico de preços</h2>
      <div class="grafico">
        <div class="periodos" role="group" aria-label="Período do gráfico">
          ${PERIODOS_GRAFICO.map((p) => `<button type="button" class="botao" data-periodo="${p.dias}" aria-pressed="false">${p.rotulo}</button>`).join("")}
        </div>
        <div id="areaGrafico"></div>
      </div>
    </section>

    <section class="bloco" aria-labelledby="tSimilares">
      <h2 id="tSimilares">Produtos semelhantes</h2>
      <div class="grade">${criarGradeProdutos(similares)}</div>
    </section>`;

  alvo.dataset.produto = produto.id;       // guarda qual produto está aberto (usado nos botões de período)
  mostrarGraficoDoProduto(produto, 30);    // gráfico começa com 30 dias
}

// OFERTAS (#/ofertas)
function renderizarOfertas(rota) {
  const categoria = rota.consulta.get("cat") || "";
  const ordem = rota.consulta.get("ordem") || "maior-desconto";

  preencherSelectCategorias($("#filtroCategoriaOfertas"), categoria);
  $("#ordemOfertas").value = ordem;

  const lista = ordenarProdutos(PRODUTOS.filter((p) => !categoria || p.categoria === categoria), ordem);
  $("#resumoOfertas").textContent = `${lista.length} ${lista.length === 1 ? "oferta" : "ofertas"} (dados demonstrativos).`;
  $("#gradeOfertas").innerHTML = criarGradeProdutos(lista);
}

// FAVORITOS (#/favoritos)
function renderizarFavoritos() {
  const produtos = lerFavoritos().map(buscarProdutoPorId).filter(Boolean);   // ids -> produtos
  $("#gradeFavoritos").innerHTML = produtos.length
    ? criarGradeProdutos(produtos)
    : `<div class="vazio" style="grid-column:1/-1">
         <p>Você ainda não favoritou nenhum produto.</p>
         <a class="botao botao--primario" href="#/categorias">Explorar produtos</a>
       </div>`;
}

// ALERTAS (#/alertas ou #/alertas?produto=ID)
function renderizarAlertas(rota) {
  const seletor = $("#alertaProduto");
  const preSelecionado = rota.consulta.get("produto") || seletor.value;    // vem do botão "Criar alerta" do produto
  seletor.innerHTML =
    `<option value="">Selecione um produto...</option>` +
    PRODUTOS.map((p) => `<option value="${p.id}">${escaparHtml(p.nome)}</option>`).join("");
  if (preSelecionado && buscarProdutoPorId(preSelecionado)) seletor.value = preSelecionado;

  atualizarPrecoAtualDoFormulario();
  $("#listaAlertas").innerHTML = criarListaAlertas(lerAlertas(), true);
}

// RODAPÉ (categorias, lojas e ano)
function renderizarRodape() {
  $("#rodapeCategorias").innerHTML = CATEGORIAS.slice(0, 6)
    .map((c) => `<li><a href="#/categorias?cat=${c.id}">${c.nome}</a></li>`).join("");
  $("#rodapeLojas").innerHTML = LOJAS.map((l) => `<li>${l.nome}</li>`).join("");
  $("#anoAtual").textContent = new Date().getFullYear();
}


/* ============================================================ */
/* 17. EVENTOS E INÍCIO DO SITE [inicializacao]                  */
/* Aqui ligamos cada botão e formulário à sua função, e depois   */
/* "ligamos o site" chamando inicializar().                      */
/* ============================================================ */
function registrarEventos() {
  // --- Menu e acessibilidade ---
  $("#botaoMenu").addEventListener("click", alternarMenuMobile);
  $("#botaoTema").addEventListener("click", alternarTema);
  $("#botaoFonteMenos").addEventListener("click", () => mudarTamanhoFonte(-1));
  $("#botaoFonteMais").addEventListener("click", () => mudarTamanhoFonte(1));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenuMobile(); });

  // --- Pesquisa (todos os formulários com o atributo data-pesquisa) ---
  $$("form[data-pesquisa]").forEach((f) => f.addEventListener("submit", tratarEnvioPesquisa));

  // --- Filtros ("change" = quando a pessoa escolhe outra opção) ---
  $("#filtroCategoriaResultados").addEventListener("change", aplicarFiltrosResultados);
  $("#ordemResultados").addEventListener("change", aplicarFiltrosResultados);
  $("#filtroCategoriaOfertas").addEventListener("change", aplicarFiltrosOfertas);
  $("#ordemOfertas").addEventListener("change", aplicarFiltrosOfertas);

  // --- Formulários ("submit" = quando a pessoa envia) ---
  $("#formAlerta").addEventListener("submit", criarAlerta);
  $("#alertaProduto").addEventListener("change", atualizarPrecoAtualDoFormulario);
  $("#formEntrar").addEventListener("submit", entrarNaConta);
  $("#formCadastro").addEventListener("submit", cadastrarUsuario);
  $("#formRecuperar").addEventListener("submit", recuperarSenha);
  $("#formContato").addEventListener("submit", enviarContato);

  // --- DELEGAÇÃO DE EVENTOS ---
  // Muitos botões (favoritar, simular alerta...) são criados DEPOIS pelo
  // JavaScript, então não dá para ligar um "click" em cada um logo no início.
  // Solução: UM único ouvinte no document inteiro. Quando alguém clica,
  // olhamos qual atributo data-* o botão clicado tem (closest = "o mais
  // próximo que tenha esse atributo") e chamamos a função certa.
  document.addEventListener("click", (e) => {
    const favorito = e.target.closest("[data-favorito]");
    if (favorito) return alternarFavorito(favorito.dataset.favorito);

    const periodo = e.target.closest("[data-periodo]");
    if (periodo) return mostrarGraficoDoProduto(buscarProdutoPorId($("#conteudoProduto").dataset.produto), Number(periodo.dataset.periodo));

    const simular = e.target.closest("[data-simular-alerta]");
    if (simular) return simularQuedaDePreco(simular.dataset.simularAlerta);

    const remover = e.target.closest("[data-remover-alerta]");
    if (remover) return removerAlerta(remover.dataset.removerAlerta);

    if (e.target.closest("[data-limpar-historico]")) return limparHistorico();
    if (e.target.closest("[data-sair]")) return sairDaConta();

    const aba = e.target.closest("[data-aba]");
    if (aba) return mostrarAba(aba.dataset.aba);
  });

  // Mudanças nos <select> de preferências do perfil (também criados depois)
  document.addEventListener("change", (e) => {
    const preferencia = e.target.closest("[data-preferencia]");
    if (preferencia) salvarPreferencia(preferencia);
  });

  // Quando o endereço (#) muda, mostra a página correspondente
  window.addEventListener("hashchange", renderizarRota);
}

// Roda UMA VEZ quando o site termina de carregar
function inicializar() {
  const config = lerConfig();
  aplicarTema(config.tema);                                                                  // lembra o tema
  aplicarTamanhoFonte(TAMANHOS_FONTE.includes(config.fonte) ? config.fonte : 100);          // lembra a fonte

  preencherSugestoes();
  montarVitrinesDaHome();
  iniciarCarrossel();
  renderizarRodape();
  atualizarMenuConta();
  atualizarBotoesFavorito();
  registrarEventos();
  renderizarRota();            // mostra a página do endereço atual
}

// DOMContentLoaded = o HTML terminou de carregar. Só então ligamos o site.
document.addEventListener("DOMContentLoaded", inicializar);
