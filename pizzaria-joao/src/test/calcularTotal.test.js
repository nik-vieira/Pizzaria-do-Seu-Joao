const test = require('node:test');
const assert = require('node:assert');
const { calcularTotal } = require('../src/services/calcularTotal');

test('entrega: 1 calabresa G + taxa = 5500', function () {
  const itens = [{ saborId: 1, tamanho: 'G', quantidade: 1 }];
  assert.strictEqual(calcularTotal(itens, 'entrega'), 5500);
});

test('retirada: 1 mussarela M = 3500', function () {
  const itens = [{ saborId: 2, tamanho: 'M', quantidade: 1 }];
  assert.strictEqual(calcularTotal(itens, 'retirada'), 3500);
});

test('teste da V1: 2 calabresas G + 1 mussarela M = 13500', function () {
  const itens = [
    { saborId: 1, tamanho: 'G', quantidade: 2 },
    { saborId: 2, tamanho: 'M', quantidade: 1 },
  ];
  assert.strictEqual(calcularTotal(itens, 'retirada'), 13500);
});

test('sabor esgotado lança erro 409', function () {
  const itens = [{ saborId: 4, tamanho: 'M', quantidade: 1 }];
  assert.throws(
    function () { calcularTotal(itens, 'retirada'); },
    function (erro) { return erro.status === 409; }
  );
});

test('sabor inexistente lança erro 404', function () {
  const itens = [{ saborId: 99, tamanho: 'M', quantidade: 1 }];
  assert.throws(
    function () { calcularTotal(itens, 'retirada'); },
    function (erro) { return erro.status === 404; }
  );
});