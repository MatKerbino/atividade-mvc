import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class AdminMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    if (ctx.usuario.perfil !== 'Administrador') {
      ctx.response.status(403)
      return ctx.response.send(await ctx.view.render('pages/erros/proibido'))
    }
    return next()
  }
}
