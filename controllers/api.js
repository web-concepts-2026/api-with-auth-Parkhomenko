export async function apiHandler(request, reply) {
  const { page, limit, search } = request.query || {}

  const params = new URLSearchParams()

  if (page !== undefined) {
    params.set('page', String(page))
  }

  if (limit !== undefined) {
    params.set('limit', String(limit))
  }

  if (search) {
    params.set('search', search)
  }

  try {
    if (!process.env.API_BASE_URL) {
      throw new Error('API_BASE_URL is not configured')
    }

    const baseUrl = process.env.API_BASE_URL.replace(/\/+$/, '') //ai used here для написання регекс
    const query = params.toString()
    const url = `${baseUrl}/api/products${query ? `?${query}` : ''}`
    const response = await fetch(url)

    if (!response.ok) {
      reply.code(502)
      return reply.send({ error: response.status })
    }
    return await response.json()
  } catch {
    reply.code(502)
    return reply.send({ error: 'Bad gateway' })
  }
}
