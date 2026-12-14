'use strict'

const LIMIT = 10

const loginSection = document.querySelector('#login-section')
const loginForm = document.querySelector('#login-form')
const loginInput = document.querySelector('#login')
const passwordInput = document.querySelector('#password')
const loginError = document.querySelector('#login-error')
const appSection = document.querySelector('#app')
const userName = document.querySelector('#user-name')
const logoutButton = document.querySelector('#logout-btn')
const searchForm = document.querySelector('#search-form')
const searchInput = document.querySelector('#search-input')
const productsSection = document.querySelector('#products')
const statusMessage = document.querySelector('#status')
const pagination = document.querySelector('#pagination')
const buttons = pagination.querySelectorAll('button')
const previousButton = buttons[0]
const nextButton = buttons[1]
const pageInfo = pagination.querySelector('.page-info')

let currentPage = 1
let totalPages = 1
let isLoading = false

function getToken() {
  return localStorage.getItem('token')
}

function setToken(token) {
  localStorage.setItem('token', token)
}

function clearToken() {
  localStorage.removeItem('token')
}
//ai was used here
function decodePayload(token) {
  try {
    const encodedPayload = token.split('.')[1]
    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/') // для того щоб понять як все замінити сразу все
    const decoded = decodeURIComponent(window.atob(base64).split('').map(function (character) { //from base64 to json
      return '%' + ('00' + character.charCodeAt(0).toString(16)).slice(-2) //з чисел то char і аутпут тут стає аля %0q
    }).join(''))

    return JSON.parse(decoded)
  } catch {
    return null
  }
}

function showLogin(message = '') {
  appSection.hidden = true
  loginSection.hidden = false
  loginError.textContent = message
  loginError.hidden = !message
}

function showApp(payload) {
  loginSection.hidden = true
  appSection.hidden = false
  userName.textContent = payload.login
}

function updateButtons() {
  previousButton.disabled = isLoading || currentPage <= 1
  nextButton.disabled = isLoading || currentPage >= totalPages
}

function createElement(tag, className, text) {
  const element = document.createElement(tag)
  element.className = className
  if (text !== undefined && text !== null) {
    element.textContent = text
  }
  return element
}

function formatPrice(price) {
  return '$' + Number(price).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function createProduct(product) {
  const card = createElement('article', 'product')
  const image = createElement('div', 'product-image')
  const hasDiscount = product.sale_price !== null && product.sale_price < product.price
  const inStock = product.stock_quantity > 0

  if (product.is_featured === 1) {
    card.classList.add('featured')
    image.append(createElement('span', 'tag', 'Featured'))
  }

  if (hasDiscount) {
    const discount = Math.round((product.price - product.sale_price) / product.price * 100)
    image.append(createElement('span', 'tag tag-sale', '-' + discount + '%'))
  }

  if (!inStock) {
    card.classList.add('out-of-stock')
    image.append(createElement('span', 'tag tag-muted', 'Sold out'))
  }

  const body = createElement('div', 'product-body')
  const title = createElement('h2', 'product-title', product.name)
  const description = createElement('p', 'product-desc', product.description)
  const stock = inStock ? 'In stock: ' + product.stock_quantity : 'Out of stock'
  const meta = createElement(
    'p',
    'product-meta',
    '★ ' + product.rating_average + ' (' + product.rating_count + ') · ' + stock,
  )

  const footer = createElement('div', 'product-footer')
  const price = createElement('p', 'price')
  if (hasDiscount) {
    price.append(
      createElement('span', 'old-price', formatPrice(product.price)),
      createElement('span', 'sale', formatPrice(product.sale_price)),
    )
  } else {
    price.textContent = formatPrice(product.price)
  }

  const button = createElement('button', 'btn btn-primary btn-sm', 'Add to cart')
  button.type = 'button'
  button.disabled = !inStock

  footer.append(price, button)
  body.append(title, description, meta, footer)
  card.append(image, body)
  return card
}

async function getProducts(page, search) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(LIMIT),
  })

  if (search) {
    params.set('search', search)
  }

  const response = await fetch('/api/products?' + params.toString(), {
    headers: { Authorization: 'Bearer ' + getToken() },
  })

  if (response.status === 401) {
    clearToken()
    showLogin('Your session expired. Please log in again.')
    throw new Error('Unauthorized')
  }

  if (!response.ok) {
    throw new Error('Could not load products. Please try again.')
  }

  return response.json()
}

async function loadProducts(page) {
  if (isLoading) return

  isLoading = true
  updateButtons()
  statusMessage.textContent = 'Loading products...'

  try {
    const result = await getProducts(page, searchInput.value.trim())
    const fragment = document.createDocumentFragment()
    const products = Array.isArray(result.data) ? result.data : []

    for (const product of products) {
      fragment.append(createProduct(product))
    }

    productsSection.replaceChildren(fragment)
    currentPage = result.pagination.page
    totalPages = result.pagination.totalPages
    pageInfo.textContent = 'Page ' + currentPage + ' of ' + totalPages
    if (products.length > 0) {
		statusMessage.textContent = 'Showing ' + products.length + ' products'
	} else {
		statusMessage.textContent = 'No products found'
}
  } catch (error) {
    if (error.message !== 'Unauthorized') {
      statusMessage.textContent = error.message
      statusMessage.classList.add('error')
    }
  } finally {
    isLoading = false
    updateButtons()
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  loginError.textContent = ''
  loginError.hidden = true

  try {
    const response = await fetch('/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        login: loginInput.value,
        password: passwordInput.value,
      }),
    })

    if (response.status === 401) {
      loginError.textContent = 'Wrong login or password'
      loginError.hidden = false
      return
    }

    if (!response.ok) {
      throw new Error('Could not log in. Please try again.')
    }

    const result = await response.json()
    const payload = decodePayload(result.token)
    if (!payload || typeof payload.login !== 'string') { //tue якщо login відсутній або має інший тип ніж стрінг
      throw new Error('The server returned an invalid token')
    }

    setToken(result.token)
    currentPage = 1
    showApp(payload)
    await loadProducts(1)
  } catch (error) {
    loginError.textContent = error.message
    loginError.hidden = false
  }
})

searchForm.addEventListener('submit', (event) => {
  event.preventDefault()
  currentPage = 1
  statusMessage.classList.remove('error')
  loadProducts(1)
})

previousButton.addEventListener('click', () => {
  if (currentPage > 1) {
    loadProducts(currentPage - 1)
  }
})

nextButton.addEventListener('click', () => {
  if (currentPage < totalPages) {
    loadProducts(currentPage + 1)
  }
})

logoutButton.addEventListener('click', () => {
  clearToken()
  showLogin()
})

async function main() {
  const token = getToken()
  const payload = token ? decodePayload(token) : null

  if (!payload || typeof payload.login !== 'string') {
    clearToken()
    showLogin()
    return
  }

  showApp(payload)
  await loadProducts(1)
}

main()
