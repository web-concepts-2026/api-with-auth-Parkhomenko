import { signToken } from '../utils/jwt.js'

export function authHandler(request, reply) {
  const { login, password } = request.body

  if (login !== process.env.AUTH_LOGIN || password !== process.env.AUTH_PASSWORD) {
    reply.code(401)
    return reply.send({ error: 'Wrong credentials' })
  }

  const now = Math.floor(Date.now() / 1000)
  return { token: signToken({ login }, process.env.JWT_SECRET, now)}
}
