import vine from '@vinejs/vine'

export function lerPreco(texto: unknown) {
  let s = String(texto ?? '').trim().replace(/^R\$\s*/i, '')
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return Number.NaN
  return Number(s)
}

export function lerFoto(texto: unknown): { foto: string | null } | { erro: string } {
  const s = String(texto ?? '').trim()
  if (!s) return { foto: null }
  if (s.startsWith('data:')) {
    return {
      erro: 'Esse é o endereço da miniatura do Google. Clique na foto para abri-la e copie o endereço da imagem aberta.',
    }
  }
  let url: URL
  try {
    url = new URL(s)
  } catch {
    return { erro: 'Cole um link de imagem que comece com https://.' }
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    return { erro: 'Cole um link de imagem que comece com https://.' }
  }
  const original = url.searchParams.get('imgurl')
  if (/(^|\.)google\.[a-z.]+$/.test(url.hostname) && original) return lerFoto(original)
  if (url.href.length > 2000) return { erro: 'O link da foto pode ter no máximo 2000 caracteres.' }
  return { foto: url.href }
}

export const precoEmCentavos = vine.createRule(
  (valor, _opcoes, campo) => {
    const preco = lerPreco(valor)
    if (Number.isNaN(preco) || preco <= 0) {
      return campo.report('Informe um preço maior que zero, como 12,50.', 'preco', campo)
    }
    if (preco > 1_000_000) {
      return campo.report('O preço pode ser no máximo R$ 1.000.000,00.', 'preco', campo)
    }
    campo.mutate(Math.round(preco * 100), campo)
  },
  { name: 'preco' }
)

export const linkDeFoto = vine.createRule(
  (valor, _opcoes, campo) => {
    const lido = lerFoto(valor)
    if ('erro' in lido) return campo.report(lido.erro, 'foto', campo)
    campo.mutate(lido.foto, campo)
  },
  { name: 'foto' }
)
