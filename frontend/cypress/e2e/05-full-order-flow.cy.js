/**
 * Testes 01→09 — Fluxo Completo de Pedido
 *
 * Replica integralmente os 9 passos do test_order_registration.py.
 * Usa navegação SPA para preservar o estado do CartContext (in-memory)
 * entre as etapas, sem perder itens adicionados ao carrinho.
 *
 * Pré-requisito: backend + frontend rodando em localhost:8080 e :5173.
 */

const API = () => Cypress.env('apiUrl')

describe('05 — Fluxo Completo de Pedido (login → confirmação)', () => {
  let book
  let customerId

  before(() => {
    // Busca livros e garante que o endereço de teste existe
    cy.request(`${API()}/books`).then(({ body: books }) => {
      expect(books.length).to.be.greaterThan(0)
      book = books.find(b => parseFloat(b.price || 0) >= 50) || books[0]
    })

    cy.request(`${API()}/clientes?email=${encodeURIComponent(Cypress.env('email'))}`).then(({ body }) => {
      const customer = Array.isArray(body) ? body[0] : body
      customerId = customer?.id
      if (customerId) cy.ensureTestAddress(customerId)
    })
  })

  it('deve registrar um pedido com sucesso do login à confirmação', function () {
    // ── PASSO 01: Login ────────────────────────────────────────────────────
    cy.login()

    // ── PASSO 02: Adicionar livro ao carrinho ──────────────────────────────
    cy.visit(`/product/${book.id}`)
    cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').and('not.be.disabled').click()

    // Badge de carrinho deve aparecer
    cy.get('span.cart-count', { timeout: 8000 }).should('be.visible')

    // Segunda unidade para garantir total >= R$50 (valor mínimo de pedido)
    cy.addBookToCart(book.id)

    // ── PASSO 03: Ir para carrinho e iniciar checkout ──────────────────────
    cy.navigateSPA('/cart')
    cy.url().should('include', '/cart')
    cy.get('.cart-item', { timeout: 8000 }).should('have.length.at.least', 1)

    cy.get('button.btn-checkout').click()
    cy.url().should('include', '/checkout', { timeout: 10000 })

    // ── PASSO 04: Selecionar endereço de entrega ───────────────────────────
    // O CheckoutPage auto-seleciona o primeiro endereço via useEffect.
    // Aguarda os endereços carregarem e clica no primeiro card para confirmar.
    cy.contains('ENDEREÇO DE ENTREGA', { timeout: 10000 }).should('be.visible')
    cy.selectFirstAddress()

    // ── PASSO 05: Selecionar forma de pagamento (Cartão) ───────────────────
    cy.contains('button.pay-tab', 'Cartão', { timeout: 8000 }).click()

    // ── PASSO 06: Preencher dados do cartão ───────────────────────────────
    // Se há cartão salvo, já está pré-selecionado. Caso contrário, preenche.
    cy.wait(500) // aguarda CardForm renderizar e buscar cartões salvos
    cy.fillCardIfNeeded()

    // ── PASSO 07: Confirmar pedido ─────────────────────────────────────────
    cy.contains('button.btn-checkout', 'CONFIRMAR PEDIDO').should('be.visible').click()

    // ── PASSO 08: Verificar sucesso do pedido ─────────────────────────────
    cy.url().should('include', '/order/', { timeout: 20000 })
    cy.contains('PEDIDO CONFIRMADO!', { timeout: 10000 }).should('be.visible')
    cy.contains('#WS-').should('be.visible')

    // ── PASSO 09: Verificar data de entrega prevista ───────────────────────
    cy.contains('ENTREGA PREVISTA').should('be.visible')
    cy.contains('ENTREGA PREVISTA')
      .parent()
      .find('div')
      .last()
      .invoke('text')
      .should('match', /\d{2}\/\d{2}\/\d{4}/)
  })
})

// ── Fluxo Completo com Cupom de Troca (Fases 1-4) ─────────────────────────
//
// Replica o test_complete_flow_all_scenarios do Selenium:
//   Fase 1 — Compra com cartão  →  pedido confirmado
//   Fase 2 — Admin: EM_TRANSPORTE → ENTREGUE  (via cy.request)
//   Fase 3 — Troca: EM_TROCA → TROCA_AUTORIZADA → TROCADO → gera cupom
//   Fase 4 — Nova compra com cupom de troca
//
describe('05 — Fluxo com Troca e Cupom de Troca', () => {
  let book
  let customerId
  let orderId
  let couponCode

  before(() => {
    cy.request(`${API()}/books`).then(({ body: books }) => {
      book = books.find(b => parseFloat(b.price || 0) >= 50) || books[0]
    })

    cy.request(`${API()}/clientes?email=${encodeURIComponent(Cypress.env('email'))}`).then(({ body }) => {
      const customer = Array.isArray(body) ? body[0] : body
      customerId = customer?.id
      if (customerId) cy.ensureTestAddress(customerId)
    })
  })

  it('fase 1 — compra com cartão de crédito', function () {
    cy.login()
    cy.visit(`/product/${book.id}`)
    cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').click()
    cy.get('span.cart-count', { timeout: 8000 }).should('be.visible')
    cy.addBookToCart(book.id)

    cy.navigateSPA('/cart')
    cy.get('button.btn-checkout').click()
    cy.url().should('include', '/checkout', { timeout: 10000 })

    cy.contains('ENDEREÇO DE ENTREGA', { timeout: 10000 }).should('be.visible')
    cy.selectFirstAddress()

    cy.contains('button.pay-tab', 'Cartão').click()
    cy.wait(500)
    cy.fillCardIfNeeded()

    cy.contains('button.btn-checkout', 'CONFIRMAR PEDIDO').click()
    cy.url().should('include', '/order/', { timeout: 20000 })
    cy.contains('PEDIDO CONFIRMADO!').should('be.visible')

    // Salva o orderId para as fases seguintes
    cy.url().then((url) => {
      const raw = url.split('/order/')[1]?.split('?')[0]
      orderId = raw ? parseInt(raw) : null
      expect(orderId).to.be.a('number')
    })
  })

  it('fase 2 — admin confirma pagamento e entrega (API)', function () {
    // Em fases separadas o orderId é undefined; use cy.wrap para garantir
    cy.wrap(orderId, { log: false }).should('be.a', 'number')

    cy.request({
      method: 'PATCH',
      url: `${API()}/orders/${orderId}/status`,
      body: { status: 'EM_TRANSPORTE' },
    }).then(({ body }) => {
      expect(body.status).to.equal('EM_TRANSPORTE')
    })

    cy.request({
      method: 'PUT',
      url: `${API()}/orders/${orderId}/complete`,
      body: {},
    }).then(({ body }) => {
      expect(body.status).to.equal('ENTREGUE')
    })
  })

  it('fase 3 — troca autorizada e geração de cupom (API)', function () {
    cy.wrap(orderId).should('be.a', 'number')

    cy.request({ method: 'POST', url: `${API()}/orders/${orderId}/return`, body: {} }).then(({ body }) => {
      expect(body.status).to.equal('EM_TROCA')
    })

    cy.request({
      method: 'PATCH',
      url: `${API()}/orders/${orderId}/status`,
      body: { status: 'TROCA_AUTORIZADA' },
    }).then(({ body }) => expect(body.status).to.equal('TROCA_AUTORIZADA'))

    cy.request({
      method: 'PATCH',
      url: `${API()}/orders/${orderId}/status`,
      body: { status: 'TROCADO' },
    }).then(({ body }) => expect(body.status).to.equal('TROCADO'))

    cy.request(`${API()}/clientes/${customerId}/coupons`).then(({ body: coupons }) => {
      const exchange = (coupons || [])
        .filter((c) => (c.couponType || '').toUpperCase() === 'EXCHANGE')
        .sort((a, b) => {
          const tsA = parseInt(a.code.split('-').pop()) || 0
          const tsB = parseInt(b.code.split('-').pop()) || 0
          return tsB - tsA
        })[0]
      expect(exchange, 'Cupom de troca gerado').to.exist
      couponCode = exchange.code
    })
  })

  it('fase 4 — nova compra aplicando cupom de troca (UI)', function () {
    cy.wrap(couponCode).should('be.a', 'string')

    cy.login()
    cy.visit(`/product/${book.id}`)
    cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').click()
    cy.get('span.cart-count', { timeout: 8000 }).should('be.visible')

    // 3 unidades para que o total após o cupom de troca ainda seja >= R$50
    cy.addBookToCart(book.id)
    cy.addBookToCart(book.id)

    cy.navigateSPA('/cart')
    cy.get('button.btn-checkout').click()
    cy.url().should('include', '/checkout', { timeout: 10000 })

    cy.contains('ENDEREÇO DE ENTREGA', { timeout: 10000 }).should('be.visible')
    cy.selectFirstAddress()

    cy.contains('button.pay-tab', 'Cartão').click()
    cy.wait(500)
    cy.fillCardIfNeeded()

    // Aplica cupom de troca
    cy.applyCoupon(couponCode)
    cy.contains(couponCode, { timeout: 5000 }).should('be.visible')

    cy.contains('button.btn-checkout', 'CONFIRMAR PEDIDO').click()
    cy.url().should('include', '/order/', { timeout: 20000 })
    cy.contains('PEDIDO CONFIRMADO!').should('be.visible')
  })
})
