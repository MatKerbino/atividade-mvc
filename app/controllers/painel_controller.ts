import type { HttpContext } from '@adonisjs/core/http'
import Produto from '#models/produto'

export default class PainelController {
  async index({ view }: HttpContext) {
    return view.render('pages/painel', { resumo: await Produto.resumo() })
  }
}
