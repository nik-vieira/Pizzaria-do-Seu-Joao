// ---------- DADOS ----------
// Preços em centavos (inteiros). Um sabor está esgotado para testar.
const sabores = [
  { id: 1, nome: 'Calabresa', disponivel: true,
    precos: { P: 3000, M: 4000, G: 5000 } },
  { id: 2, nome: 'Mussarela', disponivel: true,
    precos: { P: 2500, M: 3500, G: 4500 } },
  { id: 3, nome: 'Portuguesa', disponivel: true,
    precos: { P: 3200, M: 4200, G: 5200 } },
  { id: 4, nome: 'Frango com catupiry', disponivel: false,
    precos: { P: 3200, M: 4200, G: 5200 } },
];

const TAMANHOS = ['P', 'M', 'G'];

// Cada item: { saborId, tamanho, quantidade }
let carrinho = [];

// ---------- FUNÇÕES AUXILIARES ----------
// 3000 vira "R$ 30,00"
function formatarReais(centavos) {
  return 'R$ ' + (centavos / 100).toFixed(2).replace('.', ',');
}

function buscarSabor(id) {
  return sabores.find(function (s) { return s.id === id; });
}

// Soma (preço × quantidade) de cada item. Não mexe na tela.
function calcularTotal() {
  let total = 0;
  carrinho.forEach(function (item) {
    const sabor = buscarSabor(item.saborId);
    total += sabor.precos[item.tamanho] * item.quantidade;
  });
  return total;
}

// ---------- CARRINHO ----------
function adicionarAoCarrinho(saborId, tamanho, quantidade) {
  const sabor = buscarSabor(saborId);

  // Proteção: sabor esgotado nunca entra no carrinho
  if (!sabor || !sabor.disponivel) {
    alert('Este sabor está esgotado.');
    return;
  }
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    alert('Informe uma quantidade válida (1 ou mais).');
    return;
  }

  // Se já existe o mesmo sabor e tamanho, só soma a quantidade
  const existente = carrinho.find(function (item) {
    return item.saborId === saborId && item.tamanho === tamanho;
  });

  if (existente) {
    existente.quantidade += quantidade;
  } else {
    carrinho.push({ saborId: saborId, tamanho: tamanho, quantidade: quantidade });
  }

  mostrarCarrinho();
}

function removerDoCarrinho(indice) {
  carrinho.splice(indice, 1);
  mostrarCarrinho();
}

// ---------- TELA ----------
function mostrarCardapio() {
  const container = document.getElementById('cardapio');
  container.innerHTML = '';

  sabores.forEach(function (sabor) {
    const card = document.createElement('div');
    card.className = 'card';

    const titulo = document.createElement('h3');
    titulo.textContent = sabor.nome;
    card.appendChild(titulo);

    // Sabor esgotado: sinaliza e não cria os controles de compra
    if (!sabor.disponivel) {
      card.classList.add('esgotado');
      const aviso = document.createElement('p');
      aviso.className = 'aviso-esgotado';
      aviso.textContent = 'Esgotado';
      card.appendChild(aviso);
      container.appendChild(card);
      return;
    }

    const selectTamanho = document.createElement('select');
    TAMANHOS.forEach(function (t) {
      const opcao = document.createElement('option');
      opcao.value = t;
      opcao.textContent = t + ' - ' + formatarReais(sabor.precos[t]);
      selectTamanho.appendChild(opcao);
    });

    const inputQtd = document.createElement('input');
    inputQtd.type = 'number';
    inputQtd.min = '1';
    inputQtd.value = '1';

    const botao = document.createElement('button');
    botao.textContent = 'Adicionar';
    botao.addEventListener('click', function () {
      adicionarAoCarrinho(sabor.id, selectTamanho.value, Number(inputQtd.value));
    });

    card.appendChild(selectTamanho);
    card.appendChild(inputQtd);
    card.appendChild(botao);
    container.appendChild(card);
  });
}

function mostrarCarrinho() {
  const lista = document.getElementById('itens-carrinho');
  const aviso = document.getElementById('carrinho-vazio');
  lista.innerHTML = '';

  aviso.style.display = carrinho.length === 0 ? 'block' : 'none';

  carrinho.forEach(function (item, indice) {
    const sabor = buscarSabor(item.saborId);
    const subtotal = sabor.precos[item.tamanho] * item.quantidade;

    const li = document.createElement('li');
    li.textContent = item.quantidade + 'x ' + sabor.nome + ' (' + item.tamanho + ') - '
      + formatarReais(subtotal) + ' ';

    const botaoRemover = document.createElement('button');
    botaoRemover.textContent = 'Remover';
    botaoRemover.addEventListener('click', function () {
      removerDoCarrinho(indice);
    });

    li.appendChild(botaoRemover);
    lista.appendChild(li);
  });

  document.getElementById('total').textContent = formatarReais(calcularTotal());
}

// ---------- INÍCIO ----------
mostrarCardapio();
mostrarCarrinho();