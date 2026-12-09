import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import Produto from '#models/produto'

test.group('Model Produto', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('resumo soma em centavos, sem erro de arredondamento', async ({ assert }) => {
    await Produto.createMany([
      { nome: 'Bala', precoCentavos: 10, quantidade: 3 },
      { nome: 'Chiclete', precoCentavos: 20, quantidade: 0 },
      { nome: 'Arroz', precoCentavos: 2790, quantidade: 10 },
    ])
    const r = await Produto.resumo()
    assert.equal(r.produtos, 3)
    assert.equal(r.unidades, 13)
    assert.equal(r.valorEmEstoque, 279.3)
    assert.deepEqual(r.repor.map((p) => p.nome), ['Chiclete', 'Bala'])
    assert.equal(r.recentes[0].nome, 'Arroz')
  })

  test('busca ignora maiúsculas e acentos', async ({ assert }) => {
    await Produto.createMany([
      { nome: 'Feijão carioca', precoCentavos: 849, quantidade: 1 },
      { nome: 'Arroz', precoCentavos: 2790, quantidade: 1 },
    ])
    assert.deepEqual((await Produto.buscar('FEIJAO')).map((p) => p.nome), ['Feijão carioca'])
    assert.lengthOf(await Produto.buscar(''), 2)
  })
})
