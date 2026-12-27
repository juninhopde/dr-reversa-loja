"use strict";
/* Assistente gratuito: roda no aparelho do cliente, sem chave, sem servidor e sem custo.
   Só responde com o que está em dados.js e nas RESPOSTAS abaixo. */
(function () {
    function p(ids) { return ids.filter(porId); }

  var RESPOSTAS = [
    [/sex ?shop|adulto|erotic/, "Temos um lote fechado de sex shop por R$ 10.000. A venda é só para maiores de 18 anos.", ["lote-adulto"]],
    [/descont|negoci|menor preco|faz por|abaix|mais barato por/, "Preço e condição quem fecha é a loja. Diga o que quer levar e a quantidade, que a equipe responde no WhatsApp.", [], "Olá! Quero fechar uma compra. Qual a melhor condição para: "],
    [/reserv|guarda(r)? para|segura(r)? para/, "A reserva é combinada com a loja. Chame agora com o nome do produto para saber se dá para separar.", [], "Olá! Quero reservar este produto: "],
    [/onibus|prefeitura|evento/, "O Ônibus do Garimpo atende eventos e cidades. Conte a cidade e a data para a equipe.", [], "Olá! Quero levar o Ônibus do Garimpo para minha cidade: "],
    [/robo|voce e (uma )?(ia|pessoa|real)|quem e voce/, "Sou o assistente automático da Dr. Reversa. Ajudo a achar o produto e, para fechar, passo você para a equipe.", ["pallet", "toalhas12"]],
    [/atendente|humano|pessoa|falar com|whats|telefone/, "Claro! A equipe atende pelo WhatsApp (11) 98300-5755. É só tocar abaixo.", []],
    [/\bgrupo\b|avis(a|e|o)|lote novo|novidade/, "No grupo você recebe os lotes assim que chegam. Toque abaixo e peça para entrar.", [], "Olá! Quero entrar no grupo da Dr. Reversa para receber os lotes novos."],
    [/garantia|troca|devol|defeito|testad|avaria|funciona(ndo)?\b|estado/, "É mercadoria de logística reversa: pode haver avaria ou item sem teste. Peça à loja fotos, o estado de cada item e a condição de troca antes de pagar. Diga qual produto quer e já vai na mensagem.", [], "Olá! Quero comprar e preciso saber o estado, se foi testado e como funciona a troca."],
    [/original|falso|falsific|autentic|nota fiscal/, "Essa confirmação é da loja, antes do pagamento. Peça fotos do produto, da caixa e da procedência pelo WhatsApp.", [], "Olá! Antes de comprar, quero confirmar a procedência e a nota do produto."],
    [/pagamento|pagar|\bpag(o|a|amos)\b|pix|cartao|parcel|boleto/, "O pagamento é combinado direto com a loja pelo WhatsApp. Ponha o que quer na sacola e envie: a resposta já vem com o total e a forma de pagar.", [], "Olá! Quero comprar. Quais são as formas de pagamento?"],
    [/entrega|frete|envia|envio|retira|correio|transport/, "Você pode ver e comprar na loja, em Atibaia-SP. Para entrega ou frete de pallet, a loja confirma pelo WhatsApp. Mande a sua cidade para agilizar.", [], "Olá! Quero comprar e saber da entrega. Minha cidade é: "],
    [/endereco|onde fica|localiza|como chegar|atibaia|\bmapa\b/, "Rod. Fernão Dias, Km 40, ao lado do Spani, em Atibaia-SP. Aberto todos os dias, das 10h às 18h.", [], null, "rota"],
    [/horario|que horas|aberto|abre|fecha|domingo|sabado/, "O horário normal é de segunda a domingo, das 10h às 18h. Em feriado, confirme antes pelo WhatsApp.", [], null, "rota"],
    [/60 mil|28\.?900|lote fechado/, "Este é o lote com mais de R$ 60 mil em produtos, por R$ 28.900. Peça a lista de itens para fechar com segurança.", ["lote"]],
    [/pal+et|palete|lote|revend|atacado|margem|renda extra/, "Temos o pallet de eletroportáteis por R$ 2.500 e o lote com mais de R$ 60 mil em produtos por R$ 28.900. Os outros mudam toda semana. Qual combina com o que você vende?", ["pallet", "lote", "pallet-eletronicos"]],
    [/bancada|promo|oferta|acao|barato|hoje|reposi/, null, ["bancada-" + ACAO.inicio, "oculos", "toalhas12", "pallet"]],
    [/comprar|como funciona|como faco/, "São três passos: ponha na sacola, envie pelo WhatsApp e combine pagamento e retirada com a loja. Comece por um destes:", ["pallet", "toalhas12", "ventilador"]]
  ];
  var VAZIAS = /^(tem|voces|vcs|quero|queria|preco|quanto|custa|valor|para|com|uma?|qual|quais|sobre|produto|produtos|esse|essa|esta|disponivel|gostaria|saber|comprar|ainda|voce|que|reais|ate|menos|algum|alguma|coisa|meu|minha|dos|das|por|mais|legal|bom|boa|loja|site|vende|vendem|procuro|procurando|preciso|cada|varias|marcas|selecionados)$/;
  /* palavra do cliente -> termos dos títulos */
  var SINONIMOS = { fone: "audio", som: "audio", mic: "microfone", laptop: "notebook", computador: "notebook notebook", cooler: "base", gamer: "controle base", jogo: "controle base", videogame: "controle", joystick: "controle", camera: "camera drone", filmar: "camera drone", tenis: "calcado", sapato: "calcado", sandalia: "calcado", fritadeira: "fryer", airfryer: "fryer", bebe: "bebe babador infantil", crianca: "infantil", nenem: "bebe babador infantil", filho: "infantil", filha: "infantil", roupa: "roupa camiseta", blusa: "camiseta roupa", vestir: "roupa", cinema: "projetor", capa: "capinha", iphone: "capinha", calor: "ventilador", mergulhar: "mergulho", leitura: "livro", banho: "toalha", movel: "estante", cozinha: "forno fryer", gimbal: "estabilizador", relogio: "relogio", oculo: "oculos" };

  function radical(w) { return w.length > 4 ? w.replace(/s$/, "") : w; }
  /* aceita uma letra trocada, a mais, a menos ou invertida */
  function parecida(a, b) {
    if (a === b) return true;
    if (a.length < 5 || b.length < 5 || a[0] !== b[0]) return false;
    if (b.indexOf(a) === 0) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0; while (i < a.length && a[i] === b[i]) i++;
    var x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  function procurar(t) {
    var termos = [];
    t.split(/[^a-z0-9]+/).forEach(function (w) {
      if (w.length < 3 || VAZIAS.test(w)) return;
      termos = termos.concat((SINONIMOS[w] || SINONIMOS[radical(w)] || radical(w)).split(" "));
    });
    return PRODUTOS.filter(function (x) { return x.cat !== "pallets"; }).map(function (x) {
      var titulo = normal(x.titulo).split(/[^a-z0-9]+/).map(radical), cat = normal(CATEGORIAS.find(function (c) { return c[0] === x.cat; })[1]).split(" ").map(radical);
      return { x: x, n: termos.reduce(function (n, w) { return n + (titulo.some(function (a) { return a.length > 2 && !VAZIAS.test(a) && parecida(w, a); }) ? 2 : cat.some(function (a) { return a.length > 2 && parecida(w, a); }) ? 1 : 0); }, 0) };
    }).filter(function (r) { return r.n; }).sort(function (a, b) { return b.n - a.n || !!b.x.foto - !!a.x.foto; }).map(function (r) { return r.x; });
  }
  function teto(t) {
    var m = t.match(/(?:ate|menos de|abaixo de|maximo|tenho|com|gastar)\s*(?:r\$)?\s*(\d[\d.]*)(?:,\d+)?\s*(mil)?/);
    return m ? Number(m[1].replace(/\./g, "")) * (m[2] ? 1000 : 1) : 0;
  }

  function automatica(pergunta) {
    var t = normal(pergunta);
    if (/^(oi|ola|bom dia|boa tarde|boa noite|opa|e ai)\W*$/.test(t)) return { texto: "Oi! Você procura pallet para revender ou um produto para você?", produtos: ["pallet", "toalhas12"] };
    if (/^(muito )?(obrigad|valeu|brigad)/.test(t)) return { texto: "Eu que agradeço! Se já escolheu, é só enviar pelo WhatsApp para a loja confirmar.", produtos: [] };
    var achados = procurar(t), max = teto(t), pal = /pal+et|lote|revend/.test(t);
    if (max) {
      var cabem = (achados.length ? achados : PRODUTOS.filter(function (x) { return pal ? x.cat === "pallets" && x.id !== "lote-adulto" : x.cat !== "pallets"; }))
        .filter(function (x) { return x.preco !== null && x.preco <= max; });
      if (!achados.length) cabem.sort(function (a, b) { return b.preco - a.preco; });
      if (cabem.length) return { texto: "Até " + brl(max) + ", eu iria nestes:", produtos: cabem.slice(0, 4).map(function (x) { return x.id; }) };
      return { texto: "Nesse valor não achei no site. A loja recebe lote novo toda semana: diga quanto quer gastar e a equipe mostra o que tem.", produtos: [], wpp: "Olá! Quero gastar até " + brl(max) + ". O que vocês têm? Procuro: " + pergunta };
    }
    var regra = RESPOSTAS.find(function (r) { return r[0].test(t); });
    var geral = regra && RESPOSTAS.indexOf(regra) >= 13;
    if (achados.length && (!regra || geral)) return { texto: achados.length === 1 ? "Temos este. Ponha na sacola ou chame a loja para confirmar se ainda está disponível." : "Encontrei estes. Qual você quer levar?", produtos: achados.slice(0, 4).map(function (x) { return x.id; }) };
    if (!regra && /presente|natal|aniversario/.test(t)) return { texto: "Para presente, estes chamam atenção:", produtos: ["drone", "projetor", "cosmox", "prime"] };
    if (!regra) return { texto: "Essa a loja responde melhor. Toque abaixo e sua pergunta já vai escrita no WhatsApp. Enquanto isso, veja estes:", produtos: ["pallet", "drone", "toalhas12"] };
    var texto = regra[1] || (acaoAtiva ? "Na ação de " + ACAO.periodo + ", 1 produto da bancada sai por " + brl(ACAO.preco1) + " e " + ACAO.qtd + " por " + brl(ACAO.precoQtd) + ". Veja também:" : "A próxima ação sai primeiro no Instagram @drreversa. Enquanto isso, veja estes preços:");
    return { texto: texto, produtos: p(regra[2]).concat(achados.map(function (x) { return x.id; })).slice(0, 4), wpp: regra[3], rota: regra[4] === "rota" };
  }

  function bolha(texto, eu) {
    var d = document.createElement("div"); d.className = "msg" + (eu ? " eu" : ""); d.textContent = texto;
    $("#msgs").appendChild(d); $("#msgs").scrollTop = 1e6; return d;
  }
  function mostrar(r, pergunta) {
    bolha(r.texto);
    r.produtos.forEach(function (id) {
      var x = porId(id), d = document.createElement("div"); d.className = "msg-prod";
      d.innerHTML = '<span class="mini">' + (x.foto ? '<img src="img/' + x.foto + '.webp" alt="">' : icone(x.icone)) + "</span><span>" + x.titulo + "<b>" + (x.preco === null ? "Consulte o preço" : brl(x.preco)) + '</b></span><button type="button" data-add="' + id + '">Comprar</button>';
      $("#msgs").appendChild(d);
    });
    var a = document.createElement("a"); a.className = "btn " + (r.rota ? "laranja" : "verde");
    if (r.rota) { a.textContent = "Traçar rota"; externo(a, "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(LOJA.endereco)); }
    else { a.innerHTML = icone("wpp") + "Fechar pelo WhatsApp"; externo(a, contato(r.wpp || "Olá! Estou no site e quero comprar. Minha dúvida: " + pergunta)); }
    $("#msgs").appendChild(a);
    $("#msgs").scrollTop = 1e6;
  }
  function perguntar(texto) { bolha(texto, true); mostrar(automatica(texto), texto); }

  $("#sugestoes").innerHTML = ["Quais pallets vocês têm?", "O que tem em promoção?", "Como pago?", "Vocês entregam?", "Onde fica a loja?"].map(function (s) { return '<button type="button">' + s + "</button>"; }).join("");
  $("#sugestoes").addEventListener("click", function (e) { if (e.target.tagName === "BUTTON") perguntar(e.target.textContent); });
  $("#formChat").addEventListener("submit", function (e) { e.preventDefault(); var c = e.target.p, t = c.value.trim(); if (t) { c.value = ""; perguntar(t); } });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-chat]")) {
      if (!$("#msgs").children.length) bolha("Oi! Eu ajudo você a achar o produto e fechar a compra rápido. O que você procura?");
      $("#chat").showModal();
    }
  });
})();
