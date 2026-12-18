import assert from 'node:assert/strict';
import { test } from 'node:test';
import path from 'node:path';
import { loadTypeScript } from './load-typescript.mjs';
const { workOrders, validateWorkOrder } = loadTypeScript(path.resolve('src/workOrderRules.ts'));

test('duas demandas com contratos, ajuda progressiva e evidências corretas', () => {
  assert.equal(workOrders.length, 2);
  assert.equal(new Set(workOrders.map(order => order.id)).size, 2);
  for (const order of workOrders) {
    assert.equal(order.hints.length, 3);
    assert.deepEqual(validateWorkOrder(order, order.correct, String(order.status), String(order.proof)), []);
    assert.equal(validateWorkOrder(order, null, '', '').length, 3);
    for (let choice = 0; choice < order.options.length; choice++) {
      assert.equal(validateWorkOrder(order, choice, String(order.status), String(order.proof)).length, choice === order.correct ? 0 : 1);
    }
    for (const proof of ['', ' ', 'NaN', 'Infinity', '0xC9', String(order.proof) + 'abc', '-1']) {
      assert.equal(validateWorkOrder(order, order.correct, String(order.status), proof).length, 1);
    }
    assert.equal(validateWorkOrder(order, order.correct, '500', String(order.proof)).length, 1);
  }
});

test('resultados da operação e casos de limite sustentam as evidências', () => {
  const separate = (quantity, stock) => quantity > stock ? { status: 409, body: { faltam: quantity - stock } } : { status: 200, body: { saldo: stock - quantity } };
  assert.deepEqual(separate(8, 5), { status: workOrders[0].status, body: workOrders[0].body });
  assert.deepEqual(separate(5, 5), { status: 200, body: { saldo: 0 } });
  assert.deepEqual(separate(0, 5), { status: 200, body: { saldo: 5 } });
  const titles = [{ id: 201, status: 'aberto', days: 31 }, { id: 202, status: 'pago', days: 45 }, { id: 203, status: 'aberto', days: 30 }];
  assert.deepEqual(titles.filter(t => t.status === 'aberto' && t.days > 30).map(t => t.id), workOrders[1].body);
  assert.deepEqual(titles.filter(t => t.status === 'aberto' && t.days > 60), []);
});
