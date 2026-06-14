const API = () => Cypress.env('apiUrl')

// ── Autenticação ────────────────────────────────────────────────────────────

/**
 * Faz login via UI e salva a sessão no cache do Cypress.
 * Usa cy.session() para reaproveitar o estado entre testes do mesmo spec,
 * evitando o custo de relogin a cada it().
 */
Cypress.Commands.add('login', (email = Cypress.env('email'), password = Cypress.env('password')) => {
  cy.session(
    [email, password],
    () => {
      cy.visit('/login')
      cy.get('input[type="email"]').type(email)
      cy.get('input[type="password"]').type(password)
      cy.get('button.btn-auth').click()
      cy.url().should('include', '/profile', { timeout: 15000 })
    },
    { cacheAcrossSpecs: true }
  )
})

// ── Navegação SPA ───────────────────────────────────────────────────────────

/**
 * Navega dentro do React Router sem recarregar a página.
 * Preserva o estado do CartContext (que é in-memory) entre rotas.
 */
Cypress.Commands.add('navigateSPA', (path) => {
  cy.window().then((win) => {
    if (win.location.pathname !== path) {
      win.history.pushState({}, '', path)
      win.dispatchEvent(new win.PopStateEvent('popstate'))
    }
  })
  cy.wait(400)
})

// ── Carrinho ────────────────────────────────────────────────────────────────

/**
 * Navega para a página do produto e adiciona ao carrinho.
 * Usa navigateSPA para não perder o estado do carrinho já existente.
 */
Cypress.Commands.add('addBookToCart', (bookId) => {
  cy.navigateSPA(`/product/${bookId}`)
  cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').and('not.be.disabled')
  cy.get('button.btn-cart').click()
})

// ── Endereços ───────────────────────────────────────────────────────────────

/**
 * Garante que o endereço de teste existe para o cliente.
 * Faz GET; se não encontrar, cria via POST.
 */
Cypress.Commands.add('ensureTestAddress', (customerId) => {
  const addr = {
    label: 'Entrega',
    street: 'Avenida Paulista',
    number: '1000',
    neighborhood: 'Bela Vista',
    city: 'Sao Paulo',
    state: 'SP',
    zipCode: '01310100',
    complement: 'Endereco de Teste',
  }

  cy.request({ url: `${API()}/clientes/${customerId}/enderecos`, failOnStatusCode: false }).then(({ body }) => {
    const list = Array.isArray(body) ? body : []
    const exists = list.some((a) => a.city === addr.city && a.street === addr.street)
    if (!exists) {
      cy.request('POST', `${API()}/clientes/${customerId}/enderecos`, addr)
    }
  })
})

/**
 * Clica no primeiro card de endereço clicável na página de checkout.
 * Usa avaliação de cursor:pointer igual à estratégia do Selenium original.
 */
Cypress.Commands.add('selectFirstAddress', () => {
  cy.contains('ENDEREÇO DE ENTREGA', { timeout: 10000 }).should('be.visible')
  cy.window().then((win) => {
    const keywords = ['CEP', 'Rua', 'Av.', 'Avenida', 'Paulo', 'Rio', 'SP', 'RJ', 'Bela']
    const divs = [...win.document.querySelectorAll('div')]
    const card = divs.find((div) => {
      if (win.getComputedStyle(div).cursor !== 'pointer') return false
      const text = (div.textContent || '').trim()
      if (text.length < 10 || text.length > 500) return false
      return keywords.some((k) => text.includes(k))
    })
    if (card) {
      card.click()
    } else {
      throw new Error('Nenhum card de endereço encontrado no checkout')
    }
  })
})

// ── Cartão ──────────────────────────────────────────────────────────────────

/**
 * Preenche os campos de um novo cartão de crédito.
 * Se o cliente tiver cartão salvo, ele já estará pré-selecionado;
 * chame este comando apenas quando os inputs do novo cartão estiverem visíveis.
 */
Cypress.Commands.add('fillNewCard', (cardData = {}) => {
  const card = {
    number: '4532 0151 1283 0366',
    holder: 'TEST USER',
    expiry: '12/27',
    ...cardData,
  }

  cy.get('input[placeholder="0000 0000 0000 0000"]').should('be.visible').clear().type(card.number)
  cy.get('input[placeholder="NOME SOBRENOME"]').clear().type(card.holder)
  cy.get('input[placeholder="12/28"]').clear().type(card.expiry)
})

/**
 * Preenche o cartão somente quando os inputs de novo cartão estão visíveis.
 * Se um cartão salvo já está selecionado, não faz nada.
 */
Cypress.Commands.add('fillCardIfNeeded', (cardData = {}) => {
  cy.get('body').then(($body) => {
    if ($body.find('input[placeholder="0000 0000 0000 0000"]').length === 0) {
      // Cartão salvo está selecionado — troca para novo cartão
      if ($body.find('button:contains("+ Usar outro cartão")').length > 0) {
        cy.contains('+ Usar outro cartão').click()
      }
    }
    cy.get('input[placeholder="0000 0000 0000 0000"]', { timeout: 6000 }).should('be.visible')
    cy.fillNewCard(cardData)
  })
})

// ── Cupom ───────────────────────────────────────────────────────────────────

Cypress.Commands.add('applyCoupon', (code) => {
  cy.get('input.coupon-input').clear().type(code)
  cy.get('button.btn-coupon').click()
})
