const test = require('node:test');
const assert = require('node:assert');
const { resolverItens, calcularTotal } = require('../src/services/calcularTotal');

const catalogo = [
  { id: 1, nome: 'Calabresa', disponivel: true,
    precos: { P: 3000, M: 4000, G: 5000 } },
  { id: 2, nome: 'Mussarela', disponivel: true,
    precos: { P: 2500, M: 3500, G: 4500 } },
  { id: 4, nome: 'Frango com catupiry', disponivel: false,
    precos: { P: 3200, M: 4200, G: 5200 } },
];
const TAXA = 500;

function total(itens, tipo) {
  return calcularTotal(resolverItens(itens, catalogo), tipo, TAXA);
}

test('entrega: 1 calabresa G + taxa = 5500', function () {
  assert.strictEqual(total([{ saborId: 1, tamanho: 'G', quantidade: 1 }], 'entrega'), 5500);
});

test('retirada: 1 mussarela M = 3500', function () {
  assert.strictEqual(total([{ saborId: 2, tamanho: 'M', quantidade: 1 }], 'retirada'), 3500);
});

test('2 calabresas G + 1 mussarela M = 13500', function () {
  const itens = [
    { saborId: 1, tamanho: 'G', quantidade: 2 },
    { saborId: 2, tamanho: 'M', quantidade: 1 },
  ];
  assert.strictEqual(total(itens, 'retirada'), 13500);
});

test('o preço do item é congelado em precoUnitario', function () {
  const [item] = resolverItens([{ saborId: 1, tamanho: 'G', quantidade: 2 }], catalogo);
  assert.strictEqual(item.precoUnitario, 5000);
});

test('sabor esgotado lança 409', function () {
  assert.throws(
    function () { resolverItens([{ saborId: 4, tamanho: 'M', quantidade: 1 }], catalogo); },
    function (erro) { return erro.status === 409; }
  );
});

test('sabor inexistente lança 404', function () {
  assert.throws(
    function () { resolverItens([{ saborId: 99, tamanho: 'M', quantidade: 1 }], catalogo); },
    function (erro) { return erro.status === 404; }
  );
});