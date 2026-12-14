import jwt from 'jsonwebtoken'

export function signToken(payload, secret, nowInSeconds) {
  return jwt.sign({ ...payload, iat: nowInSeconds, exp: nowInSeconds + 15 * 60 }, secret)//копіюєм поля з payload у новий обʼєкт
}

export function verifyToken(token, secret, nowInSeconds) {
  return jwt.verify(token, secret, { clockTimestamp: nowInSeconds })
}
