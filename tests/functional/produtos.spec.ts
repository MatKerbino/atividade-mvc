import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import Produto from '#models/produto'
import { visitante, errosDe } from './sessao.js'

const como = { usuario: visitante }

test.group('Produtos', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('adicionar aparece na prateleira e no painel', async ({ client, assert }) => {
    const add = await client
      .post('/produtos')
      .withSession(como)
      .withCsrfToken()
      .form({ nome: 'Arroz 5kg', preco: '27,90', quantidade: '3' })
      .redirects(0)
    add.assertHeader('location', '/produtos')
    add.assertFlashMessage('ok', 'Produto adicionado.')
    const arroz = await Produto.findByOrFail('nome', 'Arroz 5kg')
    assert.equal(arroz.precoCentavos, 2790)
    add.assertFlashMessage('novo', arroz.id)

    await client.post('/produtos').withSession(como).withCsrfToken().form({ nome: 'Feijão 1kg', preco: '8,49', quantidade: '40' })

    const prateleira = await client.get('/produtos').withSession(como).withFlashMessages({ ok: 'Produto adicionado.', novo: arroz.id })
    prateleira.assertTextIncludes('role="status">Produto adicionado.')
    prateleira.assertTextIncludes('class="etiqueta novo"')
    prateleira.assertTextIncludes('2 produtos')

    const painel = await client.get('/').withSession(como)
    painel.assertTextIncludes('<mark>2 produtos</mark>, <mark>43 unidades</mark>')
    assert.match(painel.text(), /R\$\s423,30/)
    painel.assertTextIncludes(`href="/produtos/${arroz.id}/editar?foco=quantidade"`)
  })

  test('validação: nome repetido, preço e quantidade inválidos', async ({ client, assert }) => {
    await Produto.create({ nome: 'Arroz', precoCentavos: 100, quantidade: 1 })
    const r = await client
      .post('/produtos')
      .withSession(como)
      .withCsrfToken()
      .header('referer', '/produtos')
      .form({ nome: 'ARROZ', preco: 'dez reais', quantidade: '1,5' })
      .redirects(0)
    r.assertHeader('location', '/produtos')
    assert.include(errosDe(r).nome, 'Já existe um produto com esse nome.')
    assert.include(errosDe(r).preco, 'Informe um preço maior que zero, como 12,50.')
    assert.include(errosDe(r).quantidade, 'Informe uma quantidade inteira de 0 a 100000.')

    const tela = await client
      .get('/produtos')
      .withSession(como)
      .withFlashMessages({ inputErrorsBag: { preco: ['Informe um preço maior que zero, como 12,50.'] }, preco: 'dez reais' })
    tela.assertTextIncludes('Não foi possível salvar. Corrija os campos marcados.')
    tela.assertTextIncludes('value="dez reais" aria-invalid="true"')
  })

  test('foto: link do Google vira o endereço da imagem; miniatura é recusada', async ({ client, assert }) => {
    await client
      .post('/produtos')
      .withSession(como)
      .withCsrfToken()
      .form({ nome: 'Café', preco: '18,90', quantidade: '2', foto: 'https://www.google.com/imgres?imgurl=https%3A%2F%2Floja.com%2Fcafe.jpg' })
    const cafe = await Produto.findByOrFail('nome', 'Café')
    assert.equal(cafe.foto, 'https://loja.com/cafe.jpg')
    const tela = await client.get('/produtos').withSession(como)
    tela.assertTextIncludes('class="etiqueta-foto" src="https://loja.com/cafe.jpg"')

    const miniatura = await client
      .post('/produtos')
      .withSession(como)
      .withCsrfToken()
      .header('referer', '/produtos')
      .form({ nome: 'Milho', preco: '3', quantidade: '1', foto: `data:image/jpeg;base64,${'A'.repeat(8000)}` })
      .redirects(0)
    assert.property(errosDe(miniatura), 'foto')
    assert.isNull(await Produto.findBy('nome', 'Milho'))
  })

  test('editar mostra os dados atuais, valida de novo e salva', async ({ client, assert }) => {
    const arroz = await Produto.create({ nome: 'Arroz', precoCentavos: 2790, quantidade: 3, foto: 'https://loja.com/a.jpg' })
    await Produto.create({ nome: 'Feijão', precoCentavos: 849, quantidade: 1 })

    const form = await client.get(`/produtos/${arroz.id}/editar?foco=quantidade`).withSession(como)
    form.assertTextIncludes('value="27,90"')
    assert.match(form.text(), /id="quantidade"[^>]*autofocus/)
    form.assertTextIncludes('<figure class="previa">')

    const zerado = await Produto.create({ nome: 'Café', precoCentavos: 1890, quantidade: 0 })
    const formZerado = await client.get(`/produtos/${zerado.id}/editar`).withSession(como)
    assert.match(formZerado.text(), /id="quantidade" name="quantidade" value="0"/)

    const ruim = await client
      .put(`/produtos/${arroz.id}`)
      .withSession(como)
      .withCsrfToken()
      .header('referer', `/produtos/${arroz.id}/editar`)
      .form({ nome: 'feijão', preco: '29,90', quantidade: '30' })
      .redirects(0)
    assert.include(errosDe(ruim).nome, 'Já existe um produto com esse nome.')

    const ok = await client
      .post(`/produtos/${arroz.id}?_method=PUT`)
      .withSession(como)
      .withCsrfToken()
      .form({ nome: 'Arroz', preco: '29,90', quantidade: '30', foto: '' })
      .redirects(0)
    ok.assertHeader('location', '/produtos')
    ok.assertFlashMessage('ok', 'Produto atualizado.')
    await arroz.refresh()
    assert.deepInclude(arroz.serialize(), { precoCentavos: 2990, quantidade: 30, foto: null })
  })

  test('remover, busca sem acento, item inexistente e nome com HTML', async ({ client, assert }) => {
    const feijao = await Produto.create({ nome: 'Feijão carioca', precoCentavos: 849, quantidade: 4 })
    await Produto.create({ nome: '<script>alert(1)</script>', precoCentavos: 100, quantidade: 9 })

    const busca = await client.get('/produtos?q=feijao').withSession(como)
    busca.assertTextIncludes('1 de 2 produtos')
    const tudo = await client.get('/produtos').withSession(como)
    tudo.assertTextIncludes('&lt;script&gt;alert(1)&lt;/script&gt;')
    assert.notInclude(tudo.text(), '<script>alert(1)')

    const remover = await client.delete(`/produtos/${feijao.id}`).withSession(como).withCsrfToken().redirects(0)
    remover.assertFlashMessage('ok', 'Produto removido.')
    assert.isNull(await Produto.find(feijao.id))

    ;(await client.delete(`/produtos/${feijao.id}`).withSession(como).withCsrfToken()).assertStatus(404)
    const naoExiste = await client.get('/produtos/999/editar').withSession(como)
    naoExiste.assertStatus(404)
    naoExiste.assertTextIncludes('Página não encontrada')
    ;(await client.get('/clientes').withSession(como)).assertStatus(404)
  })
})
