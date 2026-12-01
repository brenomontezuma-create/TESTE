/*
  =====================================================================
  ARQUIVO: script.js  ->  COMPORTAMENTO do GGPRICE (o que acontece ao clicar)
  =====================================================================
  Usa os dados de data.js (PRODUTOS, CATEGORIAS, LOJAS, MESES).
  Padrão usado quase sempre:
     1. pegar um elemento:        document.getElementById("id")
     2. reagir a um evento:       elemento.addEventListener("click", funcao)
  Este arquivo é usado pelo index.html E pelo login.html. Por isso, antes de
  mexer em um elemento, o código confere se ele existe ("if (elemento)").

  ÍNDICE:
   1. FUNÇÕES AUXILIARES
   2. TEMA CLARO/ESCURO
   3. TAMANHO DA FONTE
   4. MENU MOBILE
   5. CARDS DE PRODUTO
   6. PRODUTOS E ABAS (+ PESQUISA)
   7. DETALHE (COMPARAÇÃO + GRÁFICO)
   8. OFERTAS
   9. FAVORITOS
  10. ALERTAS
  11. CARROSSEL
  12. CARTÕES EXPLICATIVOS
  13. FORMULÁRIO DE CONTATO
  14. LOGIN E CADASTRO
*/


/* =====================================================================
   1. FUNÇÕES AUXILIARES
   ===================================================================== */
function $(id) { return document.getElementById(id); }

// Guardar/ler no navegador (localStorage). Valores viram texto (JSON).
// O try/catch evita erro se o navegador bloquear o armazenamento.
function salvar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { }
}
function ler(chave, padrao) {
  try {
    const v = localStorage.getItem(chave);
    return v === null ? padrao : JSON.parse(v);
  } catch (e) { return padrao; }
}

// 3599 -> "R$ 3.599,00"
function moeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Menor preço entre as lojas de um produto
function menorPreco(produto) {
  return Math.min(...produto.lojas.map(function (l) { return l.preco; }));
}

// Desconto em % comparando o preço anterior com o menor preço atual
function desconto(produto) {
  return Math.round((1 - menorPreco(produto) / produto.precoAnterior) * 100);
}

// Acha um produto pelo id
function achar(id) {
  return PRODUTOS.find(function (p) { return p.id === id; });
}

// Validação simples de e-mail: algo@algo.algo
function emailValido(e) { return /^\S+@\S+\.\S+$/.test(e); }

const html = document.documentElement;   // a tag <html> (onde ligamos o tema)


/* =====================================================================
   2. TEMA CLARO/ESCURO
   ===================================================================== */
let tema = ler("ggprice_tema", "escuro");

function aplicarTema() {
  html.setAttribute("data-tema", tema);
  salvar("ggprice_tema", tema);
  if ($("btn-tema")) $("btn-tema").textContent = tema === "escuro" ? "☀" : "☾";
}
if ($("btn-tema")) {
  $("btn-tema").addEventListener("click", function () {
    tema = tema === "escuro" ? "claro" : "escuro";
    aplicarTema();
  });
}
aplicarTema();


/* =====================================================================
   3. TAMANHO DA FONTE (em %; 100 = normal)
   ===================================================================== */
let fonte = ler("ggprice_fonte", 100);

function aplicarFonte() {
  fonte = Math.max(80, Math.min(160, fonte));     // limita entre 80% e 160%
  html.style.setProperty("--tamanho-base", fonte + "%");
  salvar("ggprice_fonte", fonte);
}
if ($("fonte-mais")) $("fonte-mais").addEventListener("click", function () { fonte += 10; aplicarFonte(); });
if ($("fonte-menos")) $("fonte-menos").addEventListener("click", function () { fonte -= 10; aplicarFonte(); });
aplicarFonte();


/* =====================================================================
   4. MENU MOBILE
   ===================================================================== */
if ($("btn-menu")) {
  $("btn-menu").addEventListener("click", function () {
    const aberto = $("menu").classList.toggle("aberto");   // liga/desliga a classe
    $("btn-menu").setAttribute("aria-expanded", aberto);
  });
}


/* =====================================================================
   5. CARDS DE PRODUTO
   Esta função devolve o HTML de UM card. É usada em Produtos, Ofertas e Favoritos.
   ===================================================================== */
function criarCard(p) {
  const favorito = ler("ggprice_favoritos", []).includes(p.id);
  const desc = desconto(p);
  return '<article class="card">' +
    '<div class="card-icone" aria-hidden="true">' + p.icone + '</div>' +
    '<h3>' + p.nome + '</h3>' +
    '<p class="card-cat">' + p.categoria + '</p>' +
    '<p class="card-preco">' + moeda(menorPreco(p)) + ' <span class="selo">MENOR PREÇO</span></p>' +
    '<p class="card-antigo">' + moeda(p.precoAnterior) + ' (−' + desc + '%)</p>' +
    '<div class="card-acoes">' +
    '<button class="btn" data-ver="' + p.id + '">Ver preços</button>' +
    '<button class="btn-fav" data-fav="' + p.id + '" aria-pressed="' + favorito + '">' +
    (favorito ? '♥ Favorito' : '♡ Favoritar') + '</button>' +
    '</div></article>';
}

// "Delegação de eventos": um único listener no documento trata TODOS os botões
// dos cards (inclusive os criados depois pelo JS).
document.addEventListener("click", function (e) {
  const btnVer = e.target.closest("[data-ver]");
  const btnFav = e.target.closest("[data-fav]");
  if (btnVer) abrirDetalhe(Number(btnVer.dataset.ver));
  if (btnFav) alternarFavorito(Number(btnFav.dataset.fav));
});


/* =====================================================================
   6. PRODUTOS E ABAS (+ PESQUISA)
   Dois filtros juntos: a categoria da aba + o texto digitado.
   ===================================================================== */
let categoriaAtual = "Todos";
let textoBusca = "";

function desenharProdutos() {
  const lista = PRODUTOS.filter(function (p) {
    const catOk = categoriaAtual === "Todos" || p.categoria === categoriaAtual;
    const textoOk = p.nome.toLowerCase().includes(textoBusca.toLowerCase());
    return catOk && textoOk;
  });

  $("grade-produtos").innerHTML = lista.map(criarCard).join("");
  // Mensagem de retorno ao usuário (heurística de Nielsen: visibilidade do estado)
  $("info-resultados").textContent = lista.length === 0
    ? "Nenhum produto encontrado. Tente outra palavra ou categoria."
    : lista.length + " produto(s) encontrado(s).";
}

function desenharAbas() {
  const nomes = ["Todos"].concat(CATEGORIAS);
  $("abas").innerHTML = nomes.map(function (n) {
    const ativa = n === categoriaAtual;
    return '<button class="aba' + (ativa ? ' ativa' : '') + '" role="tab" aria-selected="' + ativa +
      '" data-cat="' + n + '">' + n + '</button>';
  }).join("");
}

if ($("grade-produtos")) {
  desenharAbas();
  desenharProdutos();

  // clique em uma aba
  $("abas").addEventListener("click", function (e) {
    const aba = e.target.closest("[data-cat]");
    if (!aba) return;
    categoriaAtual = aba.dataset.cat;
    desenharAbas();
    desenharProdutos();
  });

  // barra de pesquisa do topo: filtra e rola até os produtos
  $("form-busca").addEventListener("submit", function (e) {
    e.preventDefault();
    textoBusca = $("busca").value.trim();
    categoriaAtual = "Todos";
    desenharAbas();
    desenharProdutos();
    $("produtos").scrollIntoView();
  });
  // também filtra enquanto digita
  $("busca").addEventListener("input", function () {
    textoBusca = $("busca").value.trim();
    desenharProdutos();
  });
}


/* =====================================================================
   7. DETALHE (COMPARAÇÃO DE PREÇOS + GRÁFICO DE HISTÓRICO)
   ===================================================================== */
function abrirDetalhe(id) {
  const p = achar(id);
  const menor = menorPreco(p);

  $("det-nome").textContent = p.nome;

  // Tabela: lojas em ordem do mais barato para o mais caro
  const ordenadas = p.lojas.slice().sort(function (a, b) { return a.preco - b.preco; });
  $("det-tabela").innerHTML = ordenadas.map(function (l) {
    const melhor = l.preco === menor;
    return '<tr' + (melhor ? ' class="melhor"' : '') + '>' +
      '<td>' + LOJAS[l.loja].nome + (melhor ? ' <span class="selo">MENOR PREÇO</span>' : '') + '</td>' +
      '<td>' + moeda(l.preco) + '</td>' +
      '<td><a href="' + LOJAS[l.loja].url + '" target="_blank" rel="noopener">Ir à loja</a></td></tr>';
  }).join("");

  $("det-grafico").innerHTML = criarGrafico(p.historico);
  $("detalhe").hidden = false;
  $("detalhe").scrollIntoView();
}

if ($("det-fechar")) {
  $("det-fechar").addEventListener("click", function () { $("detalhe").hidden = true; });
}

// Gráfico de linha em SVG (desenhado com código, sem biblioteca).
// Cada ponto do histórico vira uma coordenada (x, y) dentro de 600x240.
function criarGrafico(valores) {
  const L = 600, A = 240, margem = 40;
  const min = Math.min(...valores), max = Math.max(...valores);
  let pontos = "", circulos = "", rotulos = "";

  valores.forEach(function (v, i) {
    const x = margem + i * ((L - 2 * margem) / (valores.length - 1));
    // y invertido: valor maior fica mais em cima
    const y = A - margem - ((v - min) / (max - min || 1)) * (A - 2 * margem);
    pontos += x + "," + y + " ";
    circulos += '<circle class="ponto-g" cx="' + x + '" cy="' + y + '" r="5"><title>' + MESES[i] + ': ' + moeda(v) + '</title></circle>';
    rotulos += '<text x="' + x + '" y="' + (A - 12) + '" text-anchor="middle">' + MESES[i] + '</text>' +
      '<text x="' + x + '" y="' + (y - 10) + '" text-anchor="middle">' + moeda(v) + '</text>';
  });

  return '<svg class="grafico" viewBox="0 0 ' + L + ' ' + A + '" role="img" aria-label="Gráfico do histórico de preços: de ' +
    moeda(valores[0]) + ' para ' + moeda(valores[valores.length - 1]) + '">' +
    '<polyline class="linha" points="' + pontos + '"/>' + circulos + rotulos + '</svg>';
}


/* =====================================================================
   8. OFERTAS (os 4 produtos com maior desconto)
   ===================================================================== */
if ($("grade-ofertas")) {
  const maiores = PRODUTOS.slice().sort(function (a, b) { return desconto(b) - desconto(a); }).slice(0, 4);
  $("grade-ofertas").innerHTML = maiores.map(criarCard).join("");
}


/* =====================================================================
   9. FAVORITOS (salvos no localStorage)
   ===================================================================== */
function alternarFavorito(id) {
  let favs = ler("ggprice_favoritos", []);
  if (favs.includes(id)) favs = favs.filter(function (f) { return f !== id; });   // remove
  else favs.push(id);                                                              // adiciona
  salvar("ggprice_favoritos", favs);
  redesenharTudo();
}

function desenharFavoritos() {
  const favs = ler("ggprice_favoritos", []);
  $("contador-fav").textContent = "(" + favs.length + ")";
  $("sem-fav").hidden = favs.length > 0;
  $("grade-fav").innerHTML = favs.map(function (id) { return criarCard(achar(id)); }).join("");
}

// Atualiza todas as áreas que mostram cards (para o ♥ aparecer em todas)
function redesenharTudo() {
  desenharProdutos();
  $("grade-ofertas").innerHTML = PRODUTOS.slice()
    .sort(function (a, b) { return desconto(b) - desconto(a); }).slice(0, 4).map(criarCard).join("");
  desenharFavoritos();
}
if ($("grade-fav")) desenharFavoritos();


/* =====================================================================
   10. ALERTAS DE PREÇO
   ===================================================================== */
function desenharAlertas() {
  const alertas = ler("ggprice_alertas", []);
  $("lista-alertas").innerHTML = alertas.map(function (a) {
    const p = achar(a.id);
    const atingido = menorPreco(p) <= a.preco;
    // Texto + cor: o estado "atingido" não depende só da cor (WCAG)
    return '<li>' + p.nome + ' — avisar em ' + moeda(a.preco) + ': ' +
      (atingido ? '<span class="ok">ATINGIDO! Preço atual ' + moeda(menorPreco(p)) + '</span>'
        : 'aguardando (atual ' + moeda(menorPreco(p)) + ')') + '</li>';
  }).join("");
}

if ($("form-alerta")) {
  // preenche o <select> com os produtos
  $("alerta-produto").innerHTML = PRODUTOS.map(function (p) {
    return '<option value="' + p.id + '">' + p.nome + '</option>';
  }).join("");

  $("form-alerta").addEventListener("submit", function (e) {
    e.preventDefault();
    const preco = Number($("alerta-preco").value);
    if (!preco || preco <= 0) { $("erro-alerta").textContent = "Digite um preço válido."; return; }
    $("erro-alerta").textContent = "";

    const alertas = ler("ggprice_alertas", []);
    alertas.push({ id: Number($("alerta-produto").value), preco: preco });
    salvar("ggprice_alertas", alertas);
    $("alerta-preco").value = "";
    desenharAlertas();
  });
  desenharAlertas();
}


/* =====================================================================
   11. CARROSSEL (produtos em destaque)
   ===================================================================== */
if ($("slides")) {
  const destaques = PRODUTOS.slice(0, 4);     // usa os 4 primeiros (MUDE AQUI)
  const TEMPO = 5000;                         // 5000 ms = 5 s entre slides
  let atual = 0;
  let timer = null;

  // Cria um slide e uma bolinha para cada destaque
  $("slides").innerHTML = destaques.map(function (p) {
    return '<div class="slide"><div class="card-icone" aria-hidden="true">' + p.icone + '</div>' +
      '<h3>' + p.nome + '</h3>' +
      '<p class="card-preco">' + moeda(menorPreco(p)) + ' <span class="selo">MENOR PREÇO</span></p>' +
      '<button class="btn" data-ver="' + p.id + '">Ver preços</button></div>';
  }).join("");
  $("pontos").innerHTML = destaques.map(function (p, i) {
    return '<button class="ponto" data-i="' + i + '" aria-label="Ir para o destaque ' + (i + 1) + '"></button>';
  }).join("");

  const slides = document.querySelectorAll(".slide");
  const pontos = document.querySelectorAll(".ponto");

  function mostrar(i) {
    atual = (i + slides.length) % slides.length;     // volta ao início ao passar do fim
    slides.forEach(function (s, n) {
      s.classList.toggle("ativo", n === atual);
      pontos[n].classList.toggle("ativo", n === atual);
    });
  }

  function iniciar() {
    parar();
    timer = setInterval(function () { mostrar(atual + 1); }, TEMPO);
    $("car-pausa").textContent = "❚❚";
    $("car-pausa").setAttribute("aria-label", "Pausar passagem automática");
  }
  function parar() {
    clearInterval(timer);
    timer = null;
    $("car-pausa").textContent = "▶";
    $("car-pausa").setAttribute("aria-label", "Retomar passagem automática");
  }

  $("car-ant").addEventListener("click", function () { mostrar(atual - 1); });
  $("car-prox").addEventListener("click", function () { mostrar(atual + 1); });
  $("car-pausa").addEventListener("click", function () { timer ? parar() : iniciar(); });
  pontos.forEach(function (p) {
    p.addEventListener("click", function () { mostrar(Number(p.dataset.i)); });
  });

  mostrar(0);
  // Respeita quem pediu "menos animação" no sistema (WCAG 2.2.2)
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) parar(); else iniciar();
}


/* =====================================================================
   12. CARTÕES EXPLICATIVOS (abrir/fechar)
   ===================================================================== */
document.querySelectorAll(".explica-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const texto = btn.nextElementSibling;    // o <p> logo depois do botão
    texto.hidden = !texto.hidden;
    btn.setAttribute("aria-expanded", !texto.hidden);
  });
});


/* =====================================================================
   13. FORMULÁRIO DE CONTATO (validação simples, sem servidor)
   ===================================================================== */
if ($("form-contato")) {
  $("form-contato").addEventListener("submit", function (e) {
    e.preventDefault();                       // impede a página de recarregar
    let valido = true;

    if ($("nome").value.trim().length < 3) { $("erro-nome").textContent = "Digite seu nome (mín. 3 letras)."; valido = false; }
    else $("erro-nome").textContent = "";

    if (!emailValido($("email").value.trim())) { $("erro-email").textContent = "Digite um e-mail válido."; valido = false; }
    else $("erro-email").textContent = "";

    if ($("mensagem").value.trim().length < 10) { $("erro-mensagem").textContent = "Escreva pelo menos 10 caracteres."; valido = false; }
    else $("erro-mensagem").textContent = "";

    $("contato-ok").hidden = !valido;
    if (valido) $("form-contato").reset();
  });
}


/* =====================================================================
   14. LOGIN E CADASTRO (simulação com localStorage)
   ===================================================================== */
if ($("form-cadastro")) {

  // ABAS Entrar / Cadastrar: mostra um painel e esconde o outro
  document.querySelectorAll(".aba[data-painel]").forEach(function (aba) {
    aba.addEventListener("click", function () {
      document.querySelectorAll(".aba[data-painel]").forEach(function (a) {
        a.classList.remove("ativa");
        a.setAttribute("aria-selected", "false");
        $(a.dataset.painel).hidden = true;
      });
      aba.classList.add("ativa");
      aba.setAttribute("aria-selected", "true");
      $(aba.dataset.painel).hidden = false;
      $("msg-conta").hidden = true;
    });
  });

  // CADASTRO: valida e salva o usuário
  $("form-cadastro").addEventListener("submit", function (e) {
    e.preventDefault();
    const nome = $("c-nome").value.trim();
    const email = $("c-email").value.trim().toLowerCase();
    const senha = $("c-senha").value;
    const usuarios = ler("ggprice_usuarios", []);

    if (nome.length < 3) { $("erro-cadastro").textContent = "Digite seu nome (mín. 3 letras)."; return; }
    if (!emailValido(email)) { $("erro-cadastro").textContent = "Digite um e-mail válido."; return; }
    if (senha.length < 6) { $("erro-cadastro").textContent = "A senha precisa ter no mínimo 6 caracteres."; return; }
    if (usuarios.some(function (u) { return u.email === email; })) { $("erro-cadastro").textContent = "Este e-mail já está cadastrado."; return; }

    $("erro-cadastro").textContent = "";
    usuarios.push({ nome: nome, email: email, senha: senha });
    salvar("ggprice_usuarios", usuarios);
    $("form-cadastro").reset();
    $("msg-conta").hidden = false;
    $("msg-conta").textContent = "Conta criada! Agora entre na aba \"Entrar\".";
  });

  // LOGIN: procura o usuário salvo e confere a senha
  $("form-entrar").addEventListener("submit", function (e) {
    e.preventDefault();
    const email = $("l-email").value.trim().toLowerCase();
    const senha = $("l-senha").value;
    const usuario = ler("ggprice_usuarios", []).find(function (u) { return u.email === email && u.senha === senha; });

    if (!usuario) { $("erro-entrar").textContent = "E-mail ou senha incorretos."; return; }
    $("erro-entrar").textContent = "";
    $("msg-conta").hidden = false;
    $("msg-conta").textContent = "Bem-vindo(a), " + usuario.nome + "!";
  });
}
