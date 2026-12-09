import { test } from '@japa/runner'
import { formatarPreco, iniciais, plural } from '#start/view'
import { nomeDoEmail } from '#models/usuario'

test.group('Formatação das telas', () => {
  test('preço em reais e plural certo', ({ assert }) => {
    assert.match(formatarPreco(1234.5), /^R\$\s1\.234,50$/)
    assert.equal(plural(1, 'produto', 'produtos'), '1 produto')
    assert.equal(plural(1500, 'produto', 'produtos'), '1.500 produtos')
  })

  test('iniciais usam só letras', ({ assert }) => {
    assert.equal(iniciais('Ana Souza'), 'AS')
    assert.equal(iniciais('<script> Bruno'), 'SB')
    assert.equal(iniciais('123 !!'), '?')
  })

  test('nome do visitante sai do e-mail', ({ assert }) => {
    assert.equal(nomeDoEmail('joao.silva@loja.com'), 'Joao Silva')
    assert.equal(nomeDoEmail('ana_souza-2@loja.com'), 'Ana Souza 2')
    assert.equal(nomeDoEmail('._@loja.com'), 'Visitante')
  })
})
