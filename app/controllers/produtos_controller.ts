import type { HttpContext } from '@adonisjs/core/http'
import Produto from '#models/produto'
import { produtoValidator } from '#validators/produto'

export default class ProdutosController {
  async index({ request, view }: HttpContext) {
    const q = String(request.input('q', '')).trim()
    const produtos = await Produto.buscar(q)
    const total = q ? (await Produto.all()).length : produtos.length
    return view.render('pages/produtos/index', { produtos, total, q })
  }

  async store({ request, response, session }: HttpContext) {
    const dados = await request.validateUsing(produtoValidator, { meta: {} })
    const produto = await Produto.create({
      nome: dados.nome,
      precoCentavos: dados.preco,
      quantidade: dados.quantidade,
      foto: dados.foto ?? null,
    })
    session.flash('ok', 'Produto adicionado.')
    session.flash('novo', produto.id)
    return response.redirect('/produtos')
  }

  async edit({ params, request, view }: HttpContext) {
    const produto = await Produto.findOrFail(params.id)
    return view.render('pages/produtos/editar', { produto, foco: request.input('foco') })
  }

  async update({ params, request, response, session }: HttpContext) {
    const produto = await Produto.findOrFail(params.id)
    const dados = await request.validateUsing(produtoValidator, { meta: { id: produto.id } })
    await produto
      .merge({
        nome: dados.nome,
        precoCentavos: dados.preco,
        quantidade: dados.quantidade,
        foto: dados.foto ?? null,
      })
      .save()
    session.flash('ok', 'Produto atualizado.')
    session.flash('novo', produto.id)
    return response.redirect('/produtos')
  }

  async destroy({ params, response, session }: HttpContext) {
    const produto = await Produto.findOrFail(params.id)
    await produto.delete()
    session.flash('ok', 'Produto removido.')
    return response.redirect('/produtos')
  }
}
