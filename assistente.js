"use strict";
/* Assistente de dúvidas. Perguntas comuns têm resposta pronta, sem custo.
   O resto vai para a IA em /api/assistente, se a chave estiver configurada na Vercel. */
(function () {
  var historico = [], iaLigada = true, ocupado = false;
  function p(ids) { return ids.filter(porId); }

  var RESPOSTAS = [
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
  var VAZIAS = /^(tem|voces|vcs|quero|queria|preco|quanto|custa|valor|para|com|uma?|qual|quais|sobre|produto|produtos|esse|essa|esta|disponivel|gostaria|saber|comprar|ainda|voce)$/;

  function automatica(pergunta) {
    var t = normal(pergunta);
    if (/^(oi|ola|bom dia|boa tarde|boa noite|opa|e ai)\W*$/.test(t)) return { texto: "Oi! Você procura pallet para revender ou um produto para você?", produtos: ["pallet", "toalhas12"] };
    var palavras = t.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 && !VAZIAS.test(w); }).map(function (w) { return w.length > 4 ? w.replace(/s$/, "") : w; });
    var achados = palavras.length ? PRODUTOS.filter(function (x) {
      var alvo = normal(x.titulo).split(/[^a-z0-9]+/);
      return x.cat !== "pallets" && palavras.some(function (w) { return alvo.some(function (a) { return a === w || a === w + "s" || (w.length > 4 && a.indexOf(w) === 0); }); });
    }) : [];
    var regra = RESPOSTAS.find(function (r) { return r[0].test(t); });
    var geral = regra && RESPOSTAS.indexOf(regra) >= 8;
    if (achados.length && (!regra || geral)) return { texto: achados.length === 1 ? "Temos este. Ponha na sacola ou chame a loja para confirmar se ainda está disponível." : "Encontrei estes. Qual você quer levar?", produtos: achados.slice(0, 4).map(function (x) { return x.id; }) };
    if (!regra) return null;
    var texto = regra[1] || (acaoAtiva ? "Na ação de " + ACAO.periodo + ", 1 produto da bancada sai por " + brl(ACAO.preco1) + " e " + ACAO.qtd + " por " + brl(ACAO.precoQtd) + ". Veja também:" : "A próxima ação sai primeiro no Instagram @drreversa. Enquanto isso, veja estes preços:");
    return { texto: texto, produtos: p(regra[2]).concat(achados.map(function (x) { return x.id; })).slice(0, 4), wpp: regra[3], rota: regra[4] === "rota" };
  }

  function perguntarIA(pergunta) {
    if (!iaLigada || location.protocol === "file:") return Promise.resolve(null);
    var corte = new AbortController(), t = setTimeout(function () { corte.abort(); }, 25000);
    return fetch("/api/assistente", { method: "POST", headers: { "Content-Type": "application/json" }, signal: corte.signal,
      body: JSON.stringify({ mensagens: historico.slice(-8).concat({ de: "cliente", texto: pergunta }) }) })
      .then(function (r) { if (r.status === 503 || r.status === 404) iaLigada = false; return r.ok ? r.json() : null; })
      .then(function (j) { return j && j.resposta ? { texto: j.resposta, produtos: p(j.produtos || []) } : null; })
      .catch(function () { return null; })
      .finally(function () { clearTimeout(t); });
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
  function perguntar(texto) {
    if (ocupado) return; ocupado = true;
    bolha(texto, true);
    var pronta = automatica(texto), curta = texto.trim().split(/\s+/).length <= 7;
    var espera = pronta && curta ? null : bolha("Procurando para você…");
    (pronta && curta ? Promise.resolve(pronta) : perguntarIA(texto).then(function (r) { return r || pronta; })).then(function (r) {
      if (espera) espera.remove();
      r = r || { texto: "Essa a loja responde melhor. Toque abaixo e sua pergunta já vai escrita no WhatsApp.", produtos: [] };
      mostrar(r, texto);
      historico.push({ de: "cliente", texto: texto }, { de: "loja", texto: r.texto });
    }).finally(function () { ocupado = false; });
  }

  $("#sugestoes").innerHTML = ["Quais pallets vocês têm?", "O que tem em promoção?", "Como pago?", "Vocês entregam?", "Onde fica a loja?"].map(function (s) { return '<button type="button">' + s + "</button>"; }).join("");
  $("#sugestoes").addEventListener("click", function (e) { if (e.target.tagName === "BUTTON") perguntar(e.target.textContent); });
  $("#formChat").addEventListener("submit", function (e) { e.preventDefault(); var c = e.target.p, t = c.value.trim(); if (t && !ocupado) { c.value = ""; perguntar(t); } });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-chat]")) {
      if (!$("#msgs").children.length) bolha("Oi! Eu ajudo você a achar o produto e fechar a compra rápido. O que você procura?");
      $("#chat").showModal();
    }
  });
})();
