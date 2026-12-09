import { UsuarioSchema } from '#database/schema'

export const PERFIS = ['Administrador', 'Operador'] as const

export default class Usuario extends UsuarioSchema {
  static porEmail(email: string) {
    return this.findBy('email', email.trim().toLowerCase())
  }
}

export const nomeDoEmail = (email: string) =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((parte) => parte[0].toUpperCase() + parte.slice(1))
    .join(' ') || 'Visitante'
