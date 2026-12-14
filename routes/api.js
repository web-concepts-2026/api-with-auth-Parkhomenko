import { authHook } from '../jwt/auth.js'
import { apiHandler } from '../controllers/api.js'
import { apiSchema } from '../brain/api.js'

export async function apiRoutes(fastify) {
  fastify.get('/api/products', { onRequest: authHook, schema: apiSchema }, apiHandler)
}
