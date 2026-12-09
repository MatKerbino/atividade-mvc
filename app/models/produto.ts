import { ProdutoSchema } from '#database/schema'

export const ESTOQUE_BAIXO = 5

const semAcento = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default class Produto extends ProdutoSchema {
  get preco() {
    return this.precoCentavos / 100
  }

  static async buscar(termo?: string) {
    const todos = await this.query().orderBy('id')
    const t = semAcento(termo ?? '').trim()
    return t ? todos.filter((p) => semAcento(p.nome).includes(t)) : todos
  }

  static async resumo() {
    const todos = await this.query().orderBy('id')
    const centavos = todos.reduce((soma, p) => soma + p.precoCentavos * p.quantidade, 0)
    return {
      produtos: todos.length,
      unidades: todos.reduce((soma, p) => soma + p.quantidade, 0),
      valorEmEstoque: centavos / 100,
      repor: todos
        .filter((p) => p.quantidade <= ESTOQUE_BAIXO)
        .sort((a, b) => a.quantidade - b.quantidade),
      recentes: [...todos].sort((a, b) => b.id - a.id).slice(0, 5),
    }
  }
}
