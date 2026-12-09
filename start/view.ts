import edge from 'edge.js'
import type { DateTime } from 'luxon'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const inteiro = new Intl.NumberFormat('pt-BR')
const data = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Belem',
})

export const formatarPreco = (reais: number) => brl.format(reais)
export const formatarNumero = (n: number) => inteiro.format(n)
export const formatarData = (quando: DateTime) => data.format(quando.toJSDate())
export const plural = (n: number, um: string, varios: string) =>
  `${inteiro.format(n)} ${n === 1 ? um : varios}`
export const iniciais = (nome: string) =>
  nome
    .split(/\s+/)
    .map((parte) => parte.replace(/[^\p{L}]/gu, ''))
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('') || '?'

edge.global('formatarPreco', formatarPreco)
edge.global('formatarNumero', formatarNumero)
edge.global('formatarData', formatarData)
edge.global('plural', plural)
edge.global('iniciais', iniciais)
