/* =====================================================================
   DADOS DA LOJA: é só este arquivo que muda no dia a dia.
   Regras: texto sempre entre aspas; preço sem R$ e com ponto (99.99);
   não apague as vírgulas no fim das linhas.
   ===================================================================== */
var LOJA = {
  whatsapp: "5511983005755",          /* Vazio ("") = botões levam ao Instagram */
  instagram: "drreversa",
  instagramLoja: "madamefulo.outlet",
  endereco: "Rod. Fernão Dias, Km 40, ao lado do Spani, Atibaia-SP",
  abre: 10, fecha: 18                 /* todos os dias */
};

/* AÇÃO DO DIA. Some sozinha do site depois da data "fim". */
var ACAO = {
  titulo: "Bancada do garimpo",
  inicio: "2026-12-26", fim: "2026-12-28", periodo: "26 a 28/12",
  preco1: 30, qtd: 2, precoQtd: 50    /* 1 por R$ 30, 2 por R$ 50 */
};

/* BARRA QUE PASSA NO TOPO. A ação do dia entra sozinha na frente enquanto estiver valendo.
   O texto entre <b> e </b> fica em laranja. */
var LETREIRO = [
  "Pallet de eletroportáteis por <b>R$ 2.500</b>",
  "Lote com <b>mais de R$ 60 mil</b> em produtos por <b>R$ 28.900</b>",
  "Relógios da Área Prime por <b>R$ 99</b>",
  "Armação de óculos: <b>3 por R$ 20</b>",
  "WhatsApp <b>(11) 98300-5755</b>",
  "Atibaia-SP, ao lado do Spani, <b>das 10h às 18h</b>"
];

/* PRODUTOS
   preco: null      -> aparece "Consulte o preço"
   de: 28000        -> preço de comparação, só se foi mesmo anunciado
   ate: 29.90       -> faixa de preço          leve: [3, 20] -> 3 por R$ 20
   max: 1           -> peça única              foto          -> nome do arquivo em img/, sem .webp
   icone            -> usado quando não há foto; o item aparece na lista "Garimpo da bancada" */
var PRODUTOS = [
  /* Pallets e lotes */
  {id:"lote", titulo:"Lote com mais de R$ 60 mil em produtos", cat:"pallets", preco:28900, de:60000, max:1, foto:"pallet-destaque", obs:"Eletrônicos, drone, projetor e mais", galeria:["drone-l600","projetor-xnano","gimbal-scorp-c"]},
  {id:"pallet", titulo:"Pallet de eletroportáteis: ventiladores, air fryers e utilidades", cat:"pallets", preco:2500, foto:"pallet-eletroportateis", obs:"Preço por pallet"},
  {id:"pallet-eletronicos", titulo:"Pallet de eletrônicos: monitores, drones e caixas de som", cat:"pallets", preco:null, foto:"pallet-eletronicos", obs:"Lote muda toda semana"},
  {id:"pallet-variados", titulo:"Pallet misto com produtos variados", cat:"pallets", preco:null, foto:"pallet-variados", obs:"Lote muda toda semana"},
  {id:"lote-adulto", titulo:"Lote fechado de produtos de sex shop (+18)", cat:"pallets", preco:10000, max:1, foto:"lote-adulto", obs:"Venda só para maiores de 18 anos"},

  /* Produtos com foto */
  {id:"toalhas12", titulo:"Pacote com 12 toalhas de banho", cat:"casa", preco:99.99, foto:"toalhas-pacote", obs:"Pacote fechado"},
  {id:"ventilador", titulo:"Ventilador de mesa, várias marcas", cat:"eletros", preco:49.90, foto:"prateleira", obs:"Preço de ação, escolha na loja"},
  {id:"gimbal", titulo:"Estabilizador para câmera FeiyuTech Scorp-C", cat:"eletronicos", preco:null, foto:"gimbal-scorp-c", obs:"Na caixa"},
  {id:"drone", titulo:"Drone LYZRC L600 Pro", cat:"eletronicos", preco:null, foto:"drone-l600", obs:"Na caixa"},
  {id:"projetor", titulo:"Projetor Xnano", cat:"eletronicos", preco:null, foto:"projetor-xnano"},
  {id:"microfone", titulo:"Sistema de microfone sem fio Sennheiser EW135 G4", cat:"eletronicos", preco:null, foto:"microfone-sennheiser", obs:"Na caixa"},
  {id:"mergulho", titulo:"Kit de mergulho Tudiving com máscara e maleta", cat:"achados", preco:null, foto:"mergulho-tudiving", obs:"Com maleta"},
  {id:"cosmox", titulo:"Controle Cosmox HautePad M Ultra Gen2", cat:"eletronicos", preco:null, foto:"cosmox-hautepad", obs:"Na caixa"},
  {id:"base", titulo:"Base refrigerada IETS para notebook", cat:"eletronicos", preco:null, foto:"base-iets", obs:"Na caixa"},
  {id:"audio", titulo:"Kit de áudio sem fio Wireless Audio Equipment Set", cat:"eletronicos", preco:null, foto:"audio-sem-fio", obs:"Na caixa"},

  /* Garimpo da bancada: itens ainda sem foto */
  {id:"nomos", titulo:"Relógio Nomos", cat:"relogios", preco:3900, de:28000, max:1, icone:"relogio"},
  {id:"timex", titulo:"Relógio Timex", cat:"relogios", preco:999, max:1, icone:"relogio"},
  {id:"prime", titulo:"Relógios selecionados da Área Prime", cat:"relogios", preco:99, icone:"relogio"},
  {id:"notebook", titulo:"Notebook funcionando ligado na tomada", cat:"eletronicos", preco:499, max:1, icone:"notebook"},
  {id:"estante", titulo:"Estante do tesouro", cat:"achados", preco:399, max:1, icone:"estante"},
  {id:"forno", titulo:"Forno elétrico profissional", cat:"eletros", preco:11000, de:14000, max:1, icone:"forno"},
  {id:"airfryer", titulo:"Air fryer", cat:"eletros", preco:49.90, icone:"forno", obs:"Preço de ação"},
  {id:"coluna", titulo:"Ventilador de coluna", cat:"eletros", preco:49.90, icone:"ventilador", obs:"Preço de ação"},
  {id:"exaustor", titulo:"Exaustor", cat:"eletros", preco:49.90, icone:"ventilador", obs:"Preço de ação"},
  {id:"capinha", titulo:"Capinha de celular", cat:"moda", preco:1, icone:"celular"},
  {id:"oculos", titulo:"Armação de óculos", cat:"moda", preco:10, leve:[3,20], icone:"oculos"},
  {id:"toalha", titulo:"Toalha de banho", cat:"casa", preco:10, icone:"toalha"},
  {id:"calcado", titulo:"Calçados", cat:"moda", preco:10, icone:"calcado"},
  {id:"calcadof", titulo:"Calçado feminino", cat:"moda", preco:19.90, icone:"calcado"},
  {id:"saco", titulo:"Saco cheio de roupa", cat:"moda", preco:20, ate:29.90, icone:"sacola"},
  {id:"importada", titulo:"Roupa importada, por peça", cat:"moda", preco:100, icone:"camiseta"},
  {id:"carters", titulo:"Conjunto infantil Carter's", cat:"infantil", preco:100, icone:"bebe"},
  {id:"macacao", titulo:"Macacão de bebê", cat:"infantil", preco:100, icone:"bebe"},
  {id:"babador", titulo:"Conjuntinho com babador", cat:"infantil", preco:100, icone:"bebe"},
  {id:"body", titulo:"Body de bebê", cat:"infantil", preco:50, icone:"bebe"},
  {id:"camiseta", titulo:"Camiseta infantil", cat:"infantil", preco:20, icone:"camiseta"},
  {id:"livro", titulo:"Livros, cada", cat:"casa", preco:20, icone:"livro"}
];

var CATEGORIAS = [
  ["pallets","Pallets e lotes","caixa"], ["eletronicos","Eletrônicos","notebook"], ["eletros","Eletros","ventilador"],
  ["relogios","Relógios","relogio"], ["achados","Achados","estante"], ["moda","Moda","camiseta"],
  ["infantil","Infantil","bebe"], ["casa","Casa e livros","toalha"]
];

/* O assistente com IA (api/assistente.js) lê os mesmos dados. */
if (typeof module !== "undefined") module.exports = { LOJA: LOJA, ACAO: ACAO, PRODUTOS: PRODUTOS };
