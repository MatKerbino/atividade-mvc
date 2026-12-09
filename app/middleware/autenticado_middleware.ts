import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import Usuario from '#models/usuario'

export type UsuarioLogado = {
  id: number | null
  nome: string
  email: string
  perfil: string
  visitante: boolean
}

declare module '@adonisjs/core/http' {
  interface HttpContext {
    usuario: UsuarioLogado
  }
}

export default class AutenticadoMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const daSessao = ctx.session.get('usuario') as UsuarioLogado | undefined
    if (!daSessao) return ctx.response.redirect('/entrar')

    if (daSessao.visitante) {
      ctx.usuario = daSessao
    } else {
      const cadastrado = daSessao.id ? await Usuario.find(daSessao.id) : null
      if (!cadastrado) {
        ctx.session.forget('usuario')
        return ctx.response.redirect('/entrar')
      }
      const { id, nome, email, perfil } = cadastrado
      ctx.usuario = { id, nome, email, perfil, visitante: false }
    }

    ctx.view.share({ usuario: ctx.usuario })
    return next()
  }
}
