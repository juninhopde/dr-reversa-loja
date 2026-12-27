"use strict";
var $ = function (s) { return document.querySelector(s); };
var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

/* ---------- utilidades ---------- */
function brl(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
}
function normal(t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
function icone(n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
function ler(chave) { try { return JSON.parse(localStorage.getItem(chave)) || {}; } catch (e) { return {}; } }
function gravar(chave, v) { try { localStorage.setItem(chave, JSON.stringify(v)); } catch (e) { /* navegação privada */ } }
var URL_INSTA = "https://www.instagram.com/" + LOJA.instagram + "/";
function contato(texto) {
  return LOJA.whatsapp ? "https://wa.me/" + LOJA.whatsapp + "?text=" + encodeURIComponent(texto) : URL_INSTA;
}
function agoraSP() {
  var p = {};
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
  return { dia: p.year + "-" + p.month + "-" + p.day, hora: +p.hour };
}
var agora = agoraSP();
var acaoAtiva = agora.dia >= ACAO.inicio && agora.dia <= ACAO.fim;

if (acaoAtiva) {
  PRODUTOS.unshift({ id: "bancada-" + ACAO.inicio, titulo: "Produto da " + ACAO.titulo.toLowerCase(), cat: "achados", preco: ACAO.preco1,
    leve: [ACAO.qtd, ACAO.precoQtd], icone: "sacola", obs: "Ação de " + ACAO.periodo, atual: true });
}
function porId(id) { return PRODUTOS.find(function (p) { return p.id === id; }); }
function nomeCat(id) { var c = CATEGORIAS.find(function (x) { return x[0] === id; }); return c ? c[1] : ""; }

/* ---------- estado, sem itens que saíram do ar ---------- */
var sacola = ler("dr-sacola"), favoritos = ler("dr-favoritos");
[sacola, favoritos].forEach(function (o) { Object.keys(o).forEach(function (id) { if (!porId(id)) delete o[id]; }); });
var filtro = "todos", termo = "";

/* ---------- cartões ---------- */
function visual(p) {
  return p.foto ? '<img src="img/' + p.foto + '.webp" alt="' + p.titulo + '" loading="lazy">'
    : '<span class="desenho">' + icone(p.icone) + "<small>Foto em breve</small></span>";
}
function blocoPreco(p) {
  if (p.preco === null) return '<div class="preco consulta">Consulte o preço</div>';
  return (p.de ? "<s>" + (p.id === "lote" ? "mais de " : "") + brl(p.de) + "</s>" : "")
    + '<div class="preco">' + brl(p.preco) + (p.ate ? " <small>a " + brl(p.ate) + "</small>" : "")
    + "</div>"
    + (p.leve ? '<div class="leve">' + p.leve[0] + " por " + brl(p.leve[1]) + "</div>" : "");
}
function cartao(p) {
  var fav = !!favoritos[p.id];
  return '<article class="prod"><button class="foto" data-abrir="' + p.id + '" aria-label="Ver ' + p.titulo + '">' + visual(p)
    + (p.max === 1 ? '<span class="selo">Único</span>' : "") + (p.de ? '<span class="off">-' + Math.floor((1 - p.preco / p.de) * 100) + "%</span>" : "") + "</button>"
    + '<button class="fav" data-fav="' + p.id + '" aria-pressed="' + fav + '" aria-label="Favoritar ' + p.titulo + '">' + icone("coracao") + "</button>"
    + '<div class="info"><h3>' + p.titulo + "</h3>" + blocoPreco(p) + (p.obs ? '<p class="obs">' + p.obs + "</p>" : "")
    + '<button class="add" data-add="' + p.id + '">Comprar</button></div></article>';
}
function renderCatalogo() {
  var t = normal(termo);
  var lista = PRODUTOS.filter(function (p) {
    if (filtro === "favoritos" ? !favoritos[p.id] : filtro !== "todos" && p.cat !== filtro) return false;
    if (p.reservado && !t && filtro !== "favoritos") return false;
    if (filtro === "todos" && !t && (!p.foto || p.cat === "pallets")) return false;
    return !t || normal([p.titulo, p.obs || "", nomeCat(p.cat)].join(" ")).indexOf(t) >= 0;
  });
  var o = $("#ordenar").value;
  if (o) lista.sort(function (a, b) {
    if (a.preco === null || b.preco === null) return (a.preco === null) - (b.preco === null);
    return o === "menor" ? a.preco - b.preco : b.preco - a.preco;
  });
  $("#grade").innerHTML = lista.map(cartao).join("");
  $("#vazio").hidden = lista.length > 0;
  $("#catTitulo").textContent = termo ? 'Resultados para "' + termo + '"' : filtro === "todos" ? "Produtos com foto real" : filtro === "favoritos" ? "Seus favoritos" : nomeCat(filtro);
  $("#catSub").textContent = lista.length + (lista.length === 1 ? " produto" : " produtos");
  $$("#filtros button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cat === filtro); });
}
function renderTudo() {
  $('[data-lista="pallets"]').innerHTML = PRODUTOS.filter(function (p) { return p.cat === "pallets" && !p.reservado; }).map(cartao).join("");
  $("#listaBancada").innerHTML = PRODUTOS.filter(function (p) { return !p.foto; }).map(function (p) {
    return '<div class="linha-item"><span class="mini">' + icone(p.icone) + '</span><button class="tit" data-abrir="' + p.id + '">' + p.titulo + "</button><div>" + blocoPreco(p)
      + '</div><button class="mais" data-add="' + p.id + '" aria-label="Comprar ' + p.titulo + '">+</button></div>';
  }).join("");
  renderCatalogo();
}
function irPara(cat, busca) {
  filtro = cat; termo = busca || ""; $("#campoBusca").value = termo;
  renderCatalogo(); $("#catalogo").scrollIntoView();
}

/* ---------- WhatsApp: a mensagem leva o que a pessoa está querendo ---------- */
var textoSacola = "";
function mensagemPronta(tipo) {
  if (tipo !== "auto" && tipo !== "busca") return tipo;
  if (tipo === "auto" && textoSacola) return textoSacola;
  if (termo) return 'Olá! Procurei "' + termo + '" no site da Dr. Reversa. Vocês têm? Qual o preço?';
  var favs = Object.keys(favoritos).map(porId);
  if (favs.length) return "Olá! Gostei destes produtos no site:\n\n" + favs.map(function (p) { return "• " + p.titulo + (p.preco === null ? "" : " (" + brl(p.preco) + ")"); }).join("\n") + "\n\nAinda tem? Quero comprar.";
  if (filtro !== "todos" && filtro !== "favoritos") return "Olá! Estou no site vendo " + nomeCat(filtro) + ". O que tem disponível hoje e qual o preço?";
  return "Olá! Vim pelo site da Dr. Reversa e quero comprar. O que tem de pallets e produtos disponíveis hoje?";
}

/* ---------- sacola ---------- */
function subtotal(p, q) {
  return p.leve ? Math.floor(q / p.leve[0]) * p.leve[1] + (q % p.leve[0]) * p.preco : p.preco * q;
}
function mudar(id, delta) {
  var p = porId(id), q = (sacola[id] || 0) + delta;
  if (p.max && q > p.max) { aviso("É peça única e já está na sua sacola"); return false; }
  if (q > 0) sacola[id] = q; else delete sacola[id];
  gravar("dr-sacola", sacola); renderSacola(); return true;
}
function renderSacola() {
  var ids = Object.keys(sacola), total = 0, consultar = 0, faixa = false;
  var linhas = ids.map(function (id) {
    var p = porId(id), q = sacola[id], v = p.preco === null ? null : subtotal(p, q);
    if (v === null) consultar++; else total += v;
    if (p.ate) faixa = true;
    return { p: p, q: q, v: v };
  });
  total = Math.round(total * 100) / 100;
  $("#itens").innerHTML = linhas.map(function (l) {
    return '<div class="item"><span class="mini">' + (l.p.foto ? '<img src="img/' + l.p.foto + '.webp" alt="">' : icone(l.p.icone)) + "</span><div><b>" + l.p.titulo + "</b><p>"
      + (l.v === null ? "Preço a consultar" : (l.p.ate ? "a partir de " : "") + brl(l.v)) + '</p><div class="qtd"><button data-menos="' + l.p.id + '" aria-label="Tirar um">−</button><span>' + l.q
      + '</span><button data-mais="' + l.p.id + '" aria-label="Pôr mais um"' + (l.p.max && l.q >= l.p.max ? " disabled" : "") + ">+</button></div></div></div>";
  }).join("") || '<div class="sem">' + icone("sacola") + "<b>Sacola vazia</b><p>Escolha o que gostou e mande tudo de uma vez para a loja.</p></div>";
  var valor = total ? (faixa ? "a partir de " : "") + brl(total) : "";
  var extra = consultar ? consultar + (consultar === 1 ? " item a consultar" : " itens a consultar") : "";
  var resumo = [valor, extra].filter(Boolean).join(" + ");
  var texto = "Olá! Montei esta sacola no site:\n\n" + linhas.map(function (l) {
    return "• " + l.q + "x " + l.p.titulo + " (" + (l.v === null ? "preço a consultar" : (l.p.ate ? "a partir de " : "") + brl(l.v)) + ")";
  }).join("\n") + "\n\nEstimativa: " + resumo + "\nAinda tem? Qual o preço de hoje e como faço para comprar?";
  textoSacola = ids.length ? texto : "";
  $("#fimSacola").innerHTML = ids.length ? '<div class="total"><span>Estimativa</span><b>' + resumo + "</b></div>"
    + "<p>Calculada com os preços do site. A loja confirma o valor e se ainda tem.</p>"
    + '<a class="btn verde" target="_blank" rel="noopener" href="' + contato(texto) + '">' + icone("wpp") + "Enviar sacola para a loja</a>" : "";
  var n = ids.reduce(function (s, id) { return s + sacola[id]; }, 0);
  badge("sacola", n); badge("fav", Object.keys(favoritos).length);
}
function badge(tipo, n) { $$('[data-badge="' + tipo + '"]').forEach(function (b) { b.textContent = n; b.hidden = !n; }); }

function abrirProduto(id) {
  var p = porId(id), d = $("#produto");
  d.innerHTML = '<button class="fechar" data-fechar aria-label="Fechar">' + icone("x") + '</button><div class="foto">' + visual(p) + '</div><div class="detalhe"><small class="cat">' + nomeCat(p.cat) + "</small><h2>" + p.titulo + "</h2>"
    + blocoPreco(p) + (p.obs ? '<p class="obs">' + p.obs + "</p>" : "")
    + (p.galeria ? '<div class="galeria">' + p.galeria.map(function (g) { return '<img src="img/' + g + '.webp" alt="Produto deste lote">'; }).join("") + "</div>" : "")
    + '<ul><li>Mercadoria reversa: pergunte o estado e se foi testada.</li><li>' + (p.atual ? "Preço válido na ação de " + ACAO.periodo + "." : "Preço e estoque mudam a cada ação. A loja confirma.") + "</li><li>Loja em Atibaia-SP, ao lado do Spani.</li></ul>"
    + '<a class="btn laranja" target="_blank" rel="noopener" href="'
    + contato("Olá! Quero comprar: " + p.titulo + (p.preco === null ? "" : " (" + brl(p.preco) + ")") + ". Ainda tem? Qual o preço de hoje, o estado e como faço o pagamento?") + '">' + icone("wpp") + 'Comprar pelo WhatsApp</a><button class="btn contorno" data-add="' + p.id + '">Adicionar à sacola</button></div>';
  if (!d.open) d.showModal();
}
var tempo;
function aviso(m) { var t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tempo); tempo = setTimeout(function () { t.classList.remove("on"); }, 2600); }

/* ---------- cliques ---------- */
document.addEventListener("click", function (e) {
  if (e.target.tagName === "DIALOG") { e.target.close(); return; }
  var b = e.target.closest("[data-abrir],[data-fav],[data-add],[data-mais],[data-menos],[data-fechar],[data-sacola],[data-cat]");
  if (!b) return;
  var d = b.dataset;
  if (d.abrir) abrirProduto(d.abrir);
  else if (d.fav) {
    if (favoritos[d.fav]) delete favoritos[d.fav]; else favoritos[d.fav] = 1;
    gravar("dr-favoritos", favoritos); badge("fav", Object.keys(favoritos).length);
    $$('[data-fav="' + d.fav + '"]').forEach(function (x) { x.setAttribute("aria-pressed", !!favoritos[d.fav]); });
    if (filtro === "favoritos") renderCatalogo();
  }
  else if (d.add) { if (mudar(d.add, 1)) { if ($("#produto").open || $("#chat").open) { $("#produto").close(); $("#chat").close(); $("#sacola").showModal(); } else aviso("Está na sua sacola"); } }
  else if (d.mais) mudar(d.mais, 1);
  else if (d.menos) mudar(d.menos, -1);
  else if ("fechar" in d) b.closest("dialog").close();
  else if ("sacola" in d) $("#sacola").showModal();
  else if (d.cat) { e.preventDefault(); irPara(d.cat); }
});
$("#btFav").addEventListener("click", function () { irPara("favoritos"); });
$("#formBusca").addEventListener("submit", function (e) { e.preventDefault(); irPara("todos", $("#campoBusca").value.trim()); });
$("#ordenar").addEventListener("change", renderCatalogo);

/* ---------- calculadora e ônibus ---------- */
function calcular() {
  var f = $("#calc"), custo = +f.custo.value + +f.extra.value, venda = +f.venda.value, m = venda - custo;
  $("#calcSaida").innerHTML = !venda ? "Preencha quanto espera vender para ver o resultado."
    : "<span>" + (m >= 0 ? "Sobra antes de impostos" : "Prejuízo") + "</span><b>" + brl(Math.abs(m)) + "</b>" + (m >= 0 ? "<span>" + Math.round(m / venda * 100) + "% do que você vender</span>" : "");
}
$("#calc").addEventListener("input", calcular);
$("#calc").addEventListener("submit", function (e) { e.preventDefault(); });
$("#formOnibus").addEventListener("submit", function (e) {
  e.preventDefault(); var f = e.target;
  window.open(contato("Olá! Tenho interesse no Ônibus do Garimpo.\nNome: " + f.nome.value + "\nCidade: " + f.cidade.value + "\nEvento ou órgão: " + f.evento.value + "\nData prevista: " + (f.data.value || "a definir")), "_blank", "noopener");
});

/* ---------- montagem ---------- */
$("#heroTexto").innerHTML = acaoAtiva
  ? '<p class="data">Ação de ' + ACAO.periodo + "</p><h1>Mercadoria reversa <em>abaixo do preço de mercado</em></h1>"
    + '<div class="precos"><div><small>1 produto</small><b>' + brl(ACAO.preco1) + "</b></div><div><small>" + ACAO.qtd + " produtos</small><b>" + brl(ACAO.precoQtd) + "</b></div></div>"
    + '<div class="ctas"><a class="btn laranja" href="#catalogo">Ver produtos</a><a class="btn vazado" data-rota>Como chegar</a></div>'
  : '<p class="data">Próxima reposição</p><h1>Mercadoria reversa <em>abaixo do preço de mercado</em></h1><p>Dia, hora e preço da próxima ação saem primeiro no Instagram.</p>'
    + '<div class="ctas"><a class="btn laranja" data-insta>Ver ação de hoje</a><a class="btn vazado" data-rota>Como chegar</a></div>';
var frases = (acaoAtiva ? ["Ação de " + ACAO.periodo + ": <b>1 produto " + brl(ACAO.preco1) + "</b>, " + ACAO.qtd + " por <b>" + brl(ACAO.precoQtd) + "</b>"] : []).concat(LETREIRO);
var volta = frases.map(function (f) { return "<span>" + f + "</span>"; }).join("");
$("#letreiro").innerHTML = "<div>" + volta + '</div><div aria-hidden="true">' + volta + "</div>";
$("#aberto").textContent = agora.hora >= LOJA.abre && agora.hora < LOJA.fecha ? "Aberto agora pelo horário normal, até " + LOJA.fecha + "h" : "Todos os dias, " + LOJA.abre + "h às " + LOJA.fecha + "h";
$$("[data-insta-loja]").forEach(function (a) { externo(a, "https://www.instagram.com/" + LOJA.instagramLoja + "/"); });
$("#gradeCats").innerHTML = CATEGORIAS.map(function (c) { return '<button data-cat="' + c[0] + '">' + icone(c[2]) + "<b>" + c[1] + "</b></button>"; }).join("");
$("#filtros").innerHTML = [["todos", "Todos"]].concat(CATEGORIAS, [["favoritos", "Favoritos"]]).map(function (c) { return '<button data-cat="' + c[0] + '">' + c[1] + "</button>"; }).join("");
function externo(a, url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
$$("[data-wpp]").forEach(function (a) {
  function montar() { externo(a, contato(mensagemPronta(a.dataset.wpp))); }
  montar(); ["pointerdown", "focus", "click"].forEach(function (ev) { a.addEventListener(ev, montar); });
});
$$("[data-insta]").forEach(function (a) { externo(a, URL_INSTA); });
$$("[data-rota]").forEach(function (a) { externo(a, "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(LOJA.endereco)); });
if (!LOJA.whatsapp) $("#onibusNota").textContent = "Abre o Instagram da loja. O site não guarda seus dados.";
renderTudo(); renderSacola(); calcular();
