import { test } from '@japa/runner'
import { lerPreco, lerFoto } from '#validators/regras'

test.group('Regras de produto', () => {
  test('lerPreco aceita formatos brasileiros e recusa o resto', ({ assert }) => {
    assert.equal(lerPreco('12,50'), 12.5)
    assert.equal(lerPreco('12.50'), 12.5)
    assert.equal(lerPreco('1.234,56'), 1234.56)
    assert.equal(lerPreco('R$ 7'), 7)
    for (const ruim of ['', 'abc', '-3', '1,234', '12,555', 'dez reais']) {
      assert.isNaN(lerPreco(ruim), ruim)
    }
  })

  test('lerFoto aceita link de imagem e o link de resultado do Google Imagens', ({ assert }) => {
    assert.deepEqual(lerFoto(''), { foto: null })
    assert.deepEqual(lerFoto(' https://encrypted-tbn0.gstatic.com/images?q=tbn:abc '), {
      foto: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:abc',
    })
    const google =
      'https://www.google.com.br/imgres?imgurl=https%3A%2F%2Floja.com%2Fcafe.jpg&imgrefurl=https%3A%2F%2Floja.com'
    assert.deepEqual(lerFoto(google), { foto: 'https://loja.com/cafe.jpg' })
  })

  test('lerFoto recusa miniatura do Google, protocolo estranho e link enorme', ({ assert }) => {
    const miniatura = lerFoto('data:image/jpeg;base64,AAAA')
    assert.match('erro' in miniatura ? miniatura.erro : '', /miniatura do Google/)
    for (const ruim of ['javascript:alert(1)', 'ftp://a.com/x.jpg', 'cafe.jpg', `https://a.com/${'x'.repeat(2000)}`]) {
      assert.property(lerFoto(ruim), 'erro', ruim)
    }
  })
})
