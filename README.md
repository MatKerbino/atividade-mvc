# Estoque da Loja: sistema MVC em AdonisJS

Cadastro de **produtos** e **usuários** de uma loja, feito no padrão MVC com AdonisJS 7, Lucid (SQLite) e templates Edge.

## Como rodar

Requer Node.js 24 ou mais novo.

```bash
npm install
cp .env.example .env
node ace generate:key
node ace migration:run
npm run dev            # http://localhost:3333
```

Outros comandos:

```bash
npm test               # testes automáticos (unitários e o sistema inteiro via HTTP)
npm run build          # compila para build/ e para se houver erro de tipo
npm run typecheck      # só a checagem de tipos
```

**Login de demonstração:** qualquer e-mail válido entra, com qualquer senha. Se o e-mail for de alguém
cadastrado em Usuários, você entra com o perfil dessa pessoa (Operador não vê a tela de usuários).

## Onde está cada parte

| Camada | Pasta | O que faz |
|---|---|---|
| Model | `app/models/`, `database/migrations/` | tabelas e regras de cada entidade (`usuario.ts`, `produto.ts`) |
| Validação | `app/validators/` | regras dos formulários (preço, foto, e-mail, campos únicos) |
| View | `resources/views/` | templates Edge que transformam os dados em HTML |
| Controller | `app/controllers/` | recebe o formulário, chama o model e devolve a view |
| Rotas e acesso | `start/routes.ts`, `app/middleware/` | liga cada endereço ao controller e confere login e perfil |

O relatório da atividade está em `docs/relatorio-mvc.docx` (cópia em PDF ao lado).
