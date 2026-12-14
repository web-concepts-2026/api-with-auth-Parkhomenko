import { loginSchema } from '../brain/auth.js'
import { authHandler } from '../controllers/auth.js'

export async function authRoutes(fastify) {
  fastify.post('/auth', { schema: loginSchema }, authHandler)
}
