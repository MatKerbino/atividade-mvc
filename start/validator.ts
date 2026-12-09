import vine, { SimpleMessagesProvider } from '@vinejs/vine'

vine.messagesProvider = new SimpleMessagesProvider({
  'required': 'Preencha este campo.',
  'nome.required': 'Informe o nome, com pelo menos 2 letras.',
  'nome.minLength': 'Informe o nome, com pelo menos 2 letras.',
  'nome.maxLength': 'O nome pode ter no máximo 80 caracteres.',
  'nome.database.unique': 'Já existe um produto com esse nome.',
  'email.required': 'Informe um e-mail válido, como ana@loja.com.',
  'email.email': 'Informe um e-mail válido, como ana@loja.com.',
  'email.database.unique': 'Já existe um usuário com esse e-mail.',
  'perfil.required': 'Escolha Administrador ou Operador.',
  'perfil.enum': 'Escolha Administrador ou Operador.',
  'preco.required': 'Informe um preço maior que zero, como 12,50.',
  'quantidade.required': 'Informe uma quantidade inteira de 0 a 100000.',
  'quantidade.number': 'Informe uma quantidade inteira de 0 a 100000.',
  'quantidade.withoutDecimals': 'Informe uma quantidade inteira de 0 a 100000.',
  'quantidade.range': 'Informe uma quantidade inteira de 0 a 100000.',
})
