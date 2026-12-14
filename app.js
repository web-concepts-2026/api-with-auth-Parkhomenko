import Fastify from 'fastify'
import fastifyStatic from '@fastify/static'
import path from 'node:path'
import { authRoutes } from './routes/auth.js'
import { apiRoutes } from './routes/api.js'

export function build(opts = {}) {
  const fastify = Fastify(opts)

  fastify.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'static'),
  })

  fastify.get('/', function (request, reply) {
    reply.sendFile('index.html')
  })

  fastify.register(authRoutes)
  fastify.register(apiRoutes)

  return fastify
}
