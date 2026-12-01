/*
  =====================================================================
  ARQUIVO: script.js  ->  COMPORTAMENTO do site (o que acontece ao clicar)
  =====================================================================
  Como funciona o padrão usado em quase todo o código:
    1. Pegamos um elemento do HTML:      document.getElementById("id")
    2. Dizemos o que fazer ao clicar:    elemento.addEventListener("click", function)

  ÍNDICE:
   1. FUNÇÕES AUXILIARES
   2. TEMA ESCURO / CLARO
   3. ACESSIBILIDADE (fonte, contraste, fonte legível)
   4. MENU MOBILE
   5. CARROSSEL
   6. PESQUISA E ABAS
   7. CARTÕES EXPLICATIVOS
   8. CALCULADORA DE CONTRASTE
   9. FORMULÁRIO DE CONTATO
  10. LOGIN
*/


/* =====================================================================
   1. FUNÇÕES AUXILIARES
   ===================================================================== */

// Atalho para pegar um elemento pelo id (menos texto para digitar)
function $(id) {
  return document.getElementById(id);
}

// Guarda uma configuração no navegador (para lembrar na próxima visita).
// O try/catch evita erro caso o navegador bloqueie o armazenamento.
function salvar(chave, valor) {
  try { localStorage.setItem(chave, valor); } catch (e) { }
}

// Lê uma configuração guardada
function ler(chave) {
  try { return localStorage.getItem(chave); } catch (e) { return null; }
}

// <html> é o elemento onde ligamos temas e modos (ver style.css, seção 1 e 16)
const html = document.documentElement;


/* =====================================================================
   2. TEMA ESCURO / CLARO
   ===================================================================== */

// Escolhe o tema inicial: o que o usuário salvou OU o do sistema dele
let tema = ler("tema");
if (!tema) {
  tema = window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

// Aplica o tema: muda o atributo data-tema no <html> e o ícone do botão
function aplicarTema(novoTema) {
  tema = novoTema;
  html.setAttribute("data-tema", tema);
  salvar("tema", tema);
  const btn = $("btn-tema");
  if (btn) btn.textContent = tema === "escuro" ? "☀️" : "🌙";
}

// Alterna entre claro e escuro
function alternarTema() {
  aplicarTema(tema === "escuro" ? "claro" : "escuro");
}

aplicarTema(tema);
if ($("btn-tema")) $("btn-tema").addEventListener("click", alternarTema);
if ($("acess-tema")) $("acess-tema").addEventListener("click", alternarTema);


/* =====================================================================
   3. ACESSIBILIDADE
   ===================================================================== */

// ---- Abrir / fechar o painel ----
const btnAcess = $("btn-acess");
const painel = $("painel-acess");

if (btnAcess && painel) {
  btnAcess.addEventListener("click", function () {
    const abrir = painel.hidden;      // se está escondido, vamos abrir
    painel.hidden = !abrir;
    btnAcess.setAttribute("aria-expanded", abrir);
  });
}

// ---- Tamanho da fonte (em porcentagem; 100 = normal) ----
let tamanhoFonte = parseInt(ler("fonte")) || 100;

function aplicarFonte() {
  // limita entre 80% e 160%
  tamanhoFonte = Math.max(80, Math.min(160, tamanhoFonte));
  html.style.setProperty("--tamanho-base", tamanhoFonte + "%");
  salvar("fonte", tamanhoFonte);
}

if ($("fonte-mais")) $("fonte-mais").addEventListener("click", function () { tamanhoFonte += 10; aplicarFonte(); });
if ($("fonte-menos")) $("fonte-menos").addEventListener("click", function () { tamanhoFonte -= 10; aplicarFonte(); });
if ($("fonte-normal")) $("fonte-normal").addEventListener("click", function () { tamanhoFonte = 100; aplicarFonte(); });
aplicarFonte();

// ---- Alto contraste ----
function aplicarContraste(ligado) {
  if (ligado) html.setAttribute("data-contraste", "alto");
  else html.removeAttribute("data-contraste");
  salvar("contraste", ligado ? "1" : "0");
  if ($("acess-contraste")) $("acess-contraste").setAttribute("aria-pressed", ligado);
}

if ($("acess-contraste")) {
  $("acess-contraste").addEventListener("click", function () {
    aplicarContraste(!html.hasAttribute("data-contraste"));
  });
}
aplicarContraste(ler("contraste") === "1");

// ---- Fonte legível ----
function aplicarLeitura(ligado) {
  if (ligado) html.setAttribute("data-fonte", "legivel");
  else html.removeAttribute("data-fonte");
  salvar("leitura", ligado ? "1" : "0");
  if ($("acess-fonte-leitura")) $("acess-fonte-leitura").setAttribute("aria-pressed", ligado);
}

if ($("acess-fonte-leitura")) {
  $("acess-fonte-leitura").addEventListener("click", function () {
    aplicarLeitura(!html.hasAttribute("data-fonte"));
  });
}
aplicarLeitura(ler("leitura") === "1");

// ---- Restaurar tudo ----
if ($("acess-reset")) {
  $("acess-reset").addEventListener("click", function () {
    tamanhoFonte = 100;
    aplicarFonte();
    aplicarContraste(false);
    aplicarLeitura(false);
  });
}

// Tecla ESC fecha o painel (acessibilidade por teclado)
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && painel && !painel.hidden) {
    painel.hidden = true;
    btnAcess.setAttribute("aria-expanded", false);
    btnAcess.focus();
  }
});


/* =====================================================================
   4. MENU MOBILE
   ===================================================================== */
const btnMenu = $("btn-menu");
const menu = $("menu");

if (btnMenu && menu) {
  btnMenu.addEventListener("click", function () {
    const aberto = menu.classList.toggle("aberto");   // liga/desliga a classe
    btnMenu.setAttribute("aria-expanded", aberto);
  });
}


/* =====================================================================
   5. CARROSSEL
   ===================================================================== */
const carrossel = document.querySelector(".carrossel");

if (carrossel) {
  const slides = carrossel.querySelectorAll(".slide");
  const areaPontos = carrossel.querySelector(".carrossel-pontos");
  const btnPausa = carrossel.querySelector(".carrossel-pausa");
  let atual = 0;            // posição do slide que está aparecendo
  let timer = null;         // guarda o "relógio" da passagem automática
  const TEMPO = 5000;       // 5000 ms = 5 segundos entre slides (MUDE AQUI)

  // Cria uma bolinha para cada slide
  const pontos = [];
  slides.forEach(function (slide, i) {
    const p = document.createElement("button");
    p.className = "ponto";
    p.setAttribute("aria-label", "Ir para a imagem " + (i + 1));
    p.addEventListener("click", function () { mostrar(i); });
    areaPontos.appendChild(p);
    pontos.push(p);
  });

  // Mostra o slide número "i"
  function mostrar(i) {
    slides[atual].classList.remove("ativo");
    pontos[atual].classList.remove("ativo");
    atual = (i + slides.length) % slides.length;   // volta ao início se passar do fim
    slides[atual].classList.add("ativo");
    pontos[atual].classList.add("ativo");
  }

  carrossel.querySelector(".anterior").addEventListener("click", function () { mostrar(atual - 1); });
  carrossel.querySelector(".proximo").addEventListener("click", function () { mostrar(atual + 1); });

  // Passagem automática (pausa para quem não consegue ler rápido - WCAG 2.2.2)
  function iniciar() {
    parar();
    timer = setInterval(function () { mostrar(atual + 1); }, TEMPO);
    btnPausa.textContent = "⏸";
    btnPausa.setAttribute("aria-label", "Pausar passagem automática");
  }
  function parar() {
    clearInterval(timer);
    timer = null;
    btnPausa.textContent = "▶";
    btnPausa.setAttribute("aria-label", "Retomar passagem automática");
  }
  btnPausa.addEventListener("click", function () { timer ? parar() : iniciar(); });

  // Setas do teclado funcionam quando o foco está no carrossel
  carrossel.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") mostrar(atual - 1);
    if (e.key === "ArrowRight") mostrar(atual + 1);
  });

  mostrar(0);
  // Só liga o automático se o usuário não pediu "menos animação" no sistema
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) iniciar();
  else parar();
}


/* =====================================================================
   6. PESQUISA E ABAS
   Dois filtros trabalham juntos: a aba escolhida + o texto digitado.
   ===================================================================== */
const campoBusca = $("busca");
const abas = document.querySelectorAll(".aba");
const cartoes = document.querySelectorAll("#grade-cartoes .cartao");
let filtroAtual = "todos";

function filtrar() {
  const texto = campoBusca.value.toLowerCase().trim();
  let encontrados = 0;

  cartoes.forEach(function (c) {
    const categoriaOk = filtroAtual === "todos" || c.dataset.categoria === filtroAtual;
    const textoOk = c.textContent.toLowerCase().includes(texto);
    const mostrar = categoriaOk && textoOk;
    c.hidden = !mostrar;
    if (mostrar) encontrados++;
  });

  // Se nenhum cartão apareceu, mostra a mensagem
  $("sem-resultado").hidden = encontrados > 0;
}

if (campoBusca) {
  campoBusca.addEventListener("input", filtrar);

  abas.forEach(function (aba) {
    aba.addEventListener("click", function () {
      abas.forEach(function (a) {
        a.classList.remove("ativa");
        a.setAttribute("aria-selected", "false");
      });
      aba.classList.add("ativa");
      aba.setAttribute("aria-selected", "true");
      filtroAtual = aba.dataset.filtro;     // lê o data-filtro do HTML
      filtrar();
    });
  });
}


/* =====================================================================
   7. CARTÕES EXPLICATIVOS (abrir/fechar)
   ===================================================================== */
document.querySelectorAll(".explica-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const texto = btn.nextElementSibling;          // a <div> logo depois do botão
    const abrir = texto.hidden;
    texto.hidden = !abrir;
    btn.setAttribute("aria-expanded", abrir);
  });
});


/* =====================================================================
   8. CALCULADORA DE CONTRASTE (fórmula oficial da WCAG)
   ===================================================================== */

// Converte "#RRGGBB" em luminância relativa (0 = preto, 1 = branco)
function luminancia(hex) {
  const r = parseInt(hex.substr(1, 2), 16) / 255;
  const g = parseInt(hex.substr(3, 2), 16) / 255;
  const b = parseInt(hex.substr(5, 2), 16) / 255;
  function ajustar(c) {
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  return 0.2126 * ajustar(r) + 0.7152 * ajustar(g) + 0.0722 * ajustar(b);
}

// Razão de contraste entre duas cores (de 1 a 21)
function razaoContraste(corA, corB) {
  const l1 = luminancia(corA);
  const l2 = luminancia(corB);
  const maior = Math.max(l1, l2);
  const menor = Math.min(l1, l2);
  return (maior + 0.05) / (menor + 0.05);
}

// Mostra "Passou" ou "Falhou" com a cor certa
function mostrarResultado(idElemento, textoBase, passou) {
  const el = $(idElemento);
  el.innerHTML = textoBase + '<span class="' + (passou ? "passou" : "falhou") + '">' +
    (passou ? "✔ Passou" : "✘ Falhou") + "</span>";
}

function atualizarContraste() {
  const cTexto = $("cor-texto").value;
  const cFundo = $("cor-fundo").value;
  const razao = razaoContraste(cTexto, cFundo);

  $("contraste-valor").textContent = razao.toFixed(2);
  $("contraste-previa").style.color = cTexto;
  $("contraste-previa").style.background = cFundo;

  mostrarResultado("res-aa", "AA (texto normal, mín. 4,5): ", razao >= 4.5);
  mostrarResultado("res-aaa", "AAA (texto normal, mín. 7): ", razao >= 7);
  mostrarResultado("res-grande", "AA (texto grande, mín. 3): ", razao >= 3);
}

if ($("cor-texto")) {
  $("cor-texto").addEventListener("input", atualizarContraste);
  $("cor-fundo").addEventListener("input", atualizarContraste);
  atualizarContraste();
}


/* =====================================================================
   9. FORMULÁRIO DE CONTATO (validação simples, sem servidor)
   ===================================================================== */
const formContato = $("form-contato");

if (formContato) {
  formContato.addEventListener("submit", function (e) {
    e.preventDefault();               // impede a página de recarregar
    let valido = true;

    const nome = $("nome").value.trim();
    const email = $("email").value.trim();
    const msg = $("mensagem").value.trim();

    // Nome
    if (nome.length < 3) { $("erro-nome").textContent = "Digite seu nome (mín. 3 letras)."; valido = false; }
    else $("erro-nome").textContent = "";

    // E-mail: precisa ter algo@algo.algo
    if (!/^\S+@\S+\.\S+$/.test(email)) { $("erro-email").textContent = "Digite um e-mail válido."; valido = false; }
    else $("erro-email").textContent = "";

    // Mensagem
    if (msg.length < 10) { $("erro-mensagem").textContent = "Escreva pelo menos 10 caracteres."; valido = false; }
    else $("erro-mensagem").textContent = "";

    $("form-ok").hidden = !valido;
    if (valido) formContato.reset();
  });
}


/* =====================================================================
   10. LOGIN (simulação - NÃO use assim em um site real!)
   Em sites reais a senha é conferida no servidor, nunca no JavaScript.
   ===================================================================== */
const formLogin = $("form-login");

if (formLogin) {
  // Mostrar/ocultar senha
  $("mostrar-senha").addEventListener("change", function () {
    $("login-senha").type = this.checked ? "text" : "password";
  });

  formLogin.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = $("login-email").value.trim();
    const senha = $("login-senha").value;
    const msg = $("login-msg");
    let valido = true;

    if (!/^\S+@\S+\.\S+$/.test(email)) { $("erro-login-email").textContent = "Digite um e-mail válido."; valido = false; }
    else $("erro-login-email").textContent = "";

    if (senha.length < 6) { $("erro-login-senha").textContent = "A senha tem no mínimo 6 caracteres."; valido = false; }
    else $("erro-login-senha").textContent = "";

    if (!valido) { msg.hidden = true; return; }

    // Usuário de teste
    msg.hidden = false;
    if (email === "aluno@teste.com" && senha === "123456") {
      msg.className = "ok";
      msg.textContent = "Login realizado com sucesso! Bem-vindo(a).";
    } else {
      msg.className = "erro";
      msg.textContent = "E-mail ou senha incorretos.";
    }
  });
}
