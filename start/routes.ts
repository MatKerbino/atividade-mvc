import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'

const numero = router.matchers.number()

router.get('/entrar', [controllers.Sessao, 'create'])
router.post('/entrar', [controllers.Sessao, 'store'])
router.post('/sair', [controllers.Sessao, 'destroy'])

router
  .group(() => {
    router.get('/', [controllers.Painel, 'index'])

    router.get('/produtos', [controllers.Produtos, 'index'])
    router.post('/produtos', [controllers.Produtos, 'store'])
    router.get('/produtos/:id/editar', [controllers.Produtos, 'edit']).where('id', numero)
    router.put('/produtos/:id', [controllers.Produtos, 'update']).where('id', numero)
    router.delete('/produtos/:id', [controllers.Produtos, 'destroy']).where('id', numero)

    router
      .group(() => {
        router.get('/usuarios', [controllers.Usuarios, 'index'])
        router.post('/usuarios', [controllers.Usuarios, 'store'])
        router.delete('/usuarios/:id', [controllers.Usuarios, 'destroy']).where('id', numero)
      })
      .use(middleware.admin())
  })
  .use(middleware.autenticado())
