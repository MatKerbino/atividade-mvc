import type { HttpContext } from '@adonisjs/core/http'
import Usuario from '#models/usuario'
import { usuarioValidator } from '#validators/usuario'

export default class UsuariosController {
  async index({ view }: HttpContext) {
    return view.render('pages/usuarios', { usuarios: await Usuario.query().orderBy('id') })
  }

  async store({ request, response, session }: HttpContext) {
    const usuario = await Usuario.create(await request.validateUsing(usuarioValidator))
    session.flash('ok', 'Usuário adicionado.')
    session.flash('novo', usuario.id)
    return response.redirect('/usuarios')
  }

  async destroy({ params, response, session, usuario: logado }: HttpContext) {
    if (Number(params.id) === logado.id) {
      session.flash('erro', 'Você não pode remover a própria conta. Peça a outro administrador.')
      return response.redirect('/usuarios')
    }
    const usuario = await Usuario.findOrFail(params.id)
    await usuario.delete()
    session.flash('ok', 'Usuário removido.')
    return response.redirect('/usuarios')
  }
}
