import vine from '@vinejs/vine'
import { PERFIS } from '#models/usuario'

export const usuarioValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(80),
  email: vine
    .string()
    .trim()
    .toLowerCase()
    .email()
    .unique({ table: 'usuarios', column: 'email' }),
  perfil: vine.enum(PERFIS),
})

export const entradaValidator = vine.create({
  email: vine.string().trim().toLowerCase().email(),
})
