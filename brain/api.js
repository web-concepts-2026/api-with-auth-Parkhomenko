export const apiSchema = {
  querystring: {
    type: 'object',
    properties: {
      page: {
        type: 'integer'
      },
      limit: {
        type: 'integer'
      },
      search: {
        type: 'string'
      }
    }
  }
}
