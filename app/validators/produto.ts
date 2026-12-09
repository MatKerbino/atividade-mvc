import vine from '@vinejs/vine'
import { precoEmCentavos, linkDeFoto } from '#validators/regras'

export const produtoValidator = vine.withMetaData<{ id?: number }>().create({
  nome: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(80)
    .unique({
      table: 'produtos',
      column: 'nome',
      caseInsensitive: true,
      filter: (consulta, _valor, campo) => {
        if (campo.meta.id) consulta.whereNot('id', campo.meta.id)
      },
    }),
  preco: vine.any().use(precoEmCentavos()),
  quantidade: vine.number().withoutDecimals().range([0, 100000]),
  foto: vine.any().optional().use(linkDeFoto()),
})
