import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import Usuario from '#models/usuario'
import { visitante, logado, errosDe } from './sessao.js'

test.group('Usuários e permissões', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('administrador cadastra; e-mail repetido é recusado sem olhar maiúsculas', async ({ client, assert }) => {
    const add = await client
      .post('/usuarios')
      .withSession({ usuario: visitante })
      .withCsrfToken()
      .form({ nome: 'Bruno Lima', email: 'Bruno@Loja.com', perfil: 'Operador' })
      .redirects(0)
    add.assertFlashMessage('ok', 'Usuário adicionado.')
    const bruno = await Usuario.findByOrFail('email', 'bruno@loja.com')
    assert.equal(bruno.perfil, 'Operador')

    const repetido = await client
      .post('/usuarios')
      .withSession({ usuario: visitante })
      .withCsrfToken()
      .header('referer', '/usuarios')
      .form({ nome: 'Outro', email: 'BRUNO@loja.com', perfil: 'Chefe' })
      .redirects(0)
    assert.include(errosDe(repetido).email, 'Já existe um usuário com esse e-mail.')
    assert.include(errosDe(repetido).perfil, 'Escolha Administrador ou Operador.')

    const tela = await client.get('/usuarios').withSession({ usuario: visitante })
    tela.assertTextIncludes('1 usuário')
    tela.assertTextIncludes('>BL</span>')
  })

  test('operador não vê nem abre Usuários', async ({ client, assert }) => {
    const bruno = await Usuario.create({ nome: 'Bruno Lima', email: 'bruno@loja.com', perfil: 'Operador' })
    const painel = await client.get('/').withSession(logado(bruno))
    assert.notInclude(painel.text(), 'href="/usuarios"')
    const proibido = await client.get('/usuarios').withSession(logado(bruno))
    proibido.assertStatus(403)
    proibido.assertTextIncludes('Acesso só para administradores')
    const post = await client
      .post('/usuarios')
      .withSession(logado(bruno))
      .withCsrfToken()
      .form({ nome: 'Intruso', email: 'x@loja.com', perfil: 'Administrador' })
    post.assertStatus(403)
    assert.lengthOf(await Usuario.all(), 1)
    ;(await client.get('/produtos').withSession(logado(bruno))).assertStatus(200)
  })

  test('ninguém remove a própria conta; removido perde o acesso na hora', async ({ client, assert }) => {
    const ana = await Usuario.create({ nome: 'Ana Souza', email: 'ana@loja.com', perfil: 'Administrador' })
    const caio = await Usuario.create({ nome: 'Caio Reis', email: 'caio@loja.com', perfil: 'Administrador' })

    const tela = await client.get('/usuarios').withSession(logado(ana))
    tela.assertTextIncludes('<span class="voce">Você</span>')

    const propria = await client.delete(`/usuarios/${ana.id}`).withSession(logado(ana)).withCsrfToken().redirects(0)
    propria.assertFlashMessage('erro', 'Você não pode remover a própria conta. Peça a outro administrador.')
    assert.isNotNull(await Usuario.find(ana.id))

    const remover = await client.delete(`/usuarios/${caio.id}`).withSession(logado(ana)).withCsrfToken().redirects(0)
    remover.assertFlashMessage('ok', 'Usuário removido.')
    const depois = await client.get('/').withSession(logado(caio)).redirects(0)
    depois.assertHeader('location', '/entrar')
  })
})
