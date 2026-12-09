import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import Usuario from '#models/usuario'
import Produto from '#models/produto'
import { visitante, errosDe } from './sessao.js'

test.group('Entrada e saída', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('sem login, as telas levam à entrada; o CSS é público', async ({ client }) => {
    for (const caminho of ['/', '/produtos', '/usuarios', '/produtos/1/editar']) {
      const r = await client.get(caminho).redirects(0)
      r.assertStatus(302)
      r.assertHeader('location', '/entrar')
    }
    const css = await client.get('/css/base.css')
    css.assertStatus(200)
    css.assertTextIncludes('--etiqueta')
  })

  test('tela de entrada explica a demonstração e manda a CSP', async ({ client, assert }) => {
    const r = await client.get('/entrar')
    r.assertStatus(200)
    r.assertTextIncludes('qualquer e-mail e qualquer senha')
    r.assertTextIncludes("name='_csrf'")
    const csp = r.header('content-security-policy') ?? ''
    for (const regra of ["script-src 'self'", "frame-ancestors 'none'", "object-src 'none'"]) {
      assert.include(csp, regra)
    }
  })

  test('qualquer e-mail entra como administrador visitante, sem virar cadastro', async ({ client, assert }) => {
    const r = await client.post('/entrar').form({ email: ' Joao.Silva@Loja.com ', senha: 'x' }).withCsrfToken().redirects(0)
    r.assertHeader('location', '/')
    r.assertSession('usuario', {
      id: null,
      nome: 'Joao Silva',
      email: 'joao.silva@loja.com',
      perfil: 'Administrador',
      visitante: true,
    })
    assert.lengthOf(await Usuario.all(), 0)
  })

  test('e-mail da equipe entra com o perfil da pessoa', async ({ client }) => {
    const bruno = await Usuario.create({ nome: 'Bruno Lima', email: 'bruno@loja.com', perfil: 'Operador' })
    const r = await client.post('/entrar').form({ email: 'BRUNO@loja.com' }).withCsrfToken().redirects(0)
    r.assertSession('usuario', { id: bruno.id, nome: 'Bruno Lima', email: 'bruno@loja.com', perfil: 'Operador', visitante: false })
  })

  test('e-mail inválido volta com a mensagem no campo', async ({ client, assert }) => {
    const r = await client.post('/entrar').form({ email: 'ana' }).withCsrfToken().header('referer', '/entrar').redirects(0)
    r.assertHeader('location', '/entrar')
    r.assertSessionMissing('usuario')
    assert.include(errosDe(r).email, 'Informe um e-mail válido, como ana@loja.com.')

    const tela = await client.get('/entrar').withFlashMessages({ email: 'ana', senha: 'segredo', inputErrorsBag: errosDe(r) })
    tela.assertTextIncludes('value="ana"')
    tela.assertTextIncludes('Informe um e-mail válido')
    assert.notInclude(tela.text(), 'segredo')
  })

  test('quem já entrou não vê a tela de entrada; sair encerra a sessão', async ({ client }) => {
    const ja = await client.get('/entrar').withSession({ usuario: visitante }).redirects(0)
    ja.assertHeader('location', '/')
    const sair = await client.post('/sair').withSession({ usuario: visitante }).withCsrfToken().redirects(0)
    sair.assertHeader('location', '/entrar')
    sair.assertSessionMissing('usuario')
    sair.assertFlashMessage('ok', 'Você saiu da sua conta.')
  })

  test('formulário sem o token CSRF é recusado e nada é gravado', async ({ client, assert }) => {
    const r = await client
      .post('/produtos')
      .withSession({ usuario: visitante })
      .form({ nome: 'Arroz', preco: '10', quantidade: '1' })
      .redirects(0)
    assert.notEqual(r.status(), 200)
    assert.lengthOf(await Produto.all(), 0)
  })
})
