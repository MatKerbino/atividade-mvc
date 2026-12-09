import type { UsuarioLogado } from '#middleware/autenticado_middleware'
import type Usuario from '#models/usuario'

export const visitante: UsuarioLogado = {
  id: null,
  nome: 'Professor',
  email: 'professor@loja.com',
  perfil: 'Administrador',
  visitante: true,
}

export const logado = (u: Usuario): { usuario: UsuarioLogado } => ({
  usuario: { id: u.id, nome: u.nome, email: u.email, perfil: u.perfil, visitante: false },
})

export const errosDe = (resposta: { flashMessage(chave: string): any }) =>
  (resposta.flashMessage('inputErrorsBag') ?? {}) as Record<string, string[]>
