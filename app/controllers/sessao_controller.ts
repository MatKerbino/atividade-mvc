import type { HttpContext } from '@adonisjs/core/http'
import Usuario, { nomeDoEmail } from '#models/usuario'
import { entradaValidator } from '#validators/usuario'
import type { UsuarioLogado } from '#middleware/autenticado_middleware'

export default class SessaoController {
  async create({ view, session, response }: HttpContext) {
    if (session.has('usuario')) return response.redirect('/')
    return view.render('pages/entrar')
  }

  async store({ request, session, response }: HttpContext) {
    const { email } = await request.validateUsing(entradaValidator)
    const cadastrado = await Usuario.porEmail(email)
    const usuario: UsuarioLogado = cadastrado
      ? { id: cadastrado.id, nome: cadastrado.nome, email, perfil: cadastrado.perfil, visitante: false }
      : { id: null, nome: nomeDoEmail(email), email, perfil: 'Administrador', visitante: true }
    session.regenerate()
    session.put('usuario', usuario)
    return response.redirect('/')
  }

  async destroy({ session, response }: HttpContext) {
    session.forget('usuario')
    session.flash('ok', 'Você saiu da sua conta.')
    return response.redirect('/entrar')
  }
}
