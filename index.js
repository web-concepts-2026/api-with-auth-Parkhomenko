import { build } from './app.js'

const fastify = build({
  logger: true
})

fastify.listen({ port: process.env.PORT }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
})
