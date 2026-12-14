import { verifyToken } from '../utils/jwt.js'

export async function authHook(request, reply) {
  if (!request.headers.authorization) {
    reply.status(401)
    return reply.send({ error: 'Missing Authorization header' })
  }
  const [type, token] = (request.headers.authorization).split(' ')

  if (type !== 'Bearer') {
    reply.code(401)
    return reply.send({ error: 'Wrong token' })
  }

  try {
    const now = Math.floor(Date.now() / 1000)
    request.user = verifyToken(token, process.env.JWT_SECRET, now)
  } catch {
    reply.code(401)
    return reply.send({ error: 'Invalid or expired token' })
  }
}
