let sabores = [];

const TAMANHOS = ['P', 'M', 'G'];
const TAXA_ENTREGA = 500;
const NUMERO_DA_PIZZARIA = '85999999999';

let carrinho = [];
async function carregarSabores() {
  try {
    const resposta = await fetch('/api/sabores');
    if (!resposta.ok) {
      throw new Error('Status ' + resposta.status);
    }
    sabores = await resposta.json();
    mostrarCardapio();
  } catch (erro) {
    document.getElementById('cardapio').textContent =
      'Não foi possível carregar o cardápio. Tente novamente.';
  }
}

function formatarReais(centavos) {
  return 'R$ ' + (centavos / 100).toFixed(2).replace('.', ',');
}

function buscarSabor(id) {
  return sabores.find(function (s) { return s.id === id; });
}

function calcularTotal(itens, tipo) {
  let total = 0;
  itens.forEach(function (item) {
    const sabor = buscarSabor(item.saborId);
    total += sabor.precos[item.tamanho] * item.quantidade;
  });
  if (tipo === 'entrega') {
    total += TAXA_ENTREGA;
  }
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
// ---------- FORMULÁRIO ----------
function tipoSelecionado() {
  return document.querySelector('input[name="tipo"]:checked').value;
}

// Deixa só dígitos e garante o prefixo 55
function normalizarTelefone(texto) {
  let digitos = texto.replace(/\D/g, '');
  if (!digitos.startsWith('55')) {
    digitos = '55' + digitos;
  }
  return digitos;
}

// Devolve uma lista de mensagens de erro (vazia = tudo certo)
function validarPedido(dados) {
  const erros = [];

  if (carrinho.length === 0) {
    erros.push('O carrinho está vazio. Adicione pelo menos uma pizza.');
  }
  if (dados.nome.trim() === '') {
    erros.push('Informe seu nome.');
  }

  const digitos = dados.telefone.replace(/\D/g, '');
  if (digitos === '') {
    erros.push('Informe seu telefone.');
  } else if (digitos.length < 10 || digitos.length > 11) {
    erros.push('Telefone inválido. Use DDD + número (10 ou 11 dígitos).');
  }

  if (dados.tipo === 'entrega' && dados.endereco.trim() === '') {
    erros.push('Informe o endereço para entrega.');
  }

  return erros;
}

function montarMensagem(dados, total) {
  let texto = 'Novo pedido - Pizzaria do Seu João\n\n';
  texto += 'Cliente: ' + dados.nome.trim() + '\n';
  texto += 'Telefone: ' + dados.telefone + '\n';
  texto += 'Tipo: ' + (dados.tipo === 'entrega' ? 'Entrega' : 'Retirada') + '\n';
  if (dados.tipo === 'entrega') {
    texto += 'Endereço: ' + dados.endereco.trim() + '\n';
  }

  texto += '\nItens:\n';
  carrinho.forEach(function (item) {
    const sabor = buscarSabor(item.saborId);
    const subtotal = sabor.precos[item.tamanho] * item.quantidade;
    texto += '- ' + item.quantidade + 'x ' + sabor.nome + ' (' + item.tamanho + '): '
      + formatarReais(subtotal) + '\n';
  });

  if (dados.tipo === 'entrega') {
    texto += '\nTaxa de entrega: ' + formatarReais(TAXA_ENTREGA);
  }
  texto += '\nTotal: ' + formatarReais(total);
  return texto;
}

function mostrarErros(erros) {
  const caixa = document.getElementById('erros');
  caixa.innerHTML = '';
  erros.forEach(function (mensagem) {
    const p = document.createElement('p');
    p.textContent = mensagem;
    caixa.appendChild(p);
  });
}

function atualizarResumo() {
  const tipo = tipoSelecionado();
  document.getElementById('campo-endereco').style.display =
    tipo === 'entrega' ? 'block' : 'none';
  document.getElementById('taxa').textContent =
    formatarReais(tipo === 'entrega' ? TAXA_ENTREGA : 0);
  document.getElementById('total').textContent =
    formatarReais(calcularTotal(carrinho, tipo));
}

async function enviarPedido() {
  const dados = {
    nome: document.getElementById('nome').value,
    telefone: document.getElementById('telefone').value,
    tipo: tipoSelecionado(),
    endereco: document.getElementById('endereco').value,
  };

  // A validação no front continua: dá resposta rápida ao usuário
  const erros = validarPedido(dados);
  mostrarErros(erros);
  if (erros.length > 0) {
    return;
  }

  // O servidor valida e recalcula tudo de novo
  const corpo = {
    nome: dados.nome,
    telefone: dados.telefone,   // sem o 55: o servidor acrescenta
    tipo: dados.tipo,
    endereco: dados.endereco,
    itens: carrinho,
  };

  try {
    const resposta = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      mostrarErros(resultado.erros || [resultado.erro]);
      return;
    }

    // Usa o total que o SERVIDOR calculou
    dados.telefone = normalizarTelefone(dados.telefone);
    const mensagem = montarMensagem(dados, resultado.total);
    const link = `https://wa.me/55${NUMERO_DA_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;
    window.open(link, '_blank');
  } catch (erro) {
    mostrarErros(['Não foi possível falar com o servidor. Tente novamente.']);
  }
}

  const erros = validarPedido(dados);
  mostrarErros(erros);
  if (erros.length > 0) {
    return;
  }

  dados.telefone = normalizarTelefone(dados.telefone);
  const total = calcularTotal(carrinho, dados.tipo);
  const mensagem = montarMensagem(dados, total);

  const link = `https://wa.me/55${NUMERO_DA_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;
  window.open(link, '_blank');

// ---------- INÍCIO ----------
document.querySelectorAll('input[name="tipo"]').forEach(function (radio) {
  radio.addEventListener('change', atualizarResumo);
});
document.getElementById('btn-enviar').addEventListener('click', enviarPedido);

carregarSabores();   // antes era mostrarCardapio()
mostrarCarrinho();