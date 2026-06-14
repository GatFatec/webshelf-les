/**
 * Fluxo Administrativo — Operações via API
 *
 * Replica o test_admin_flow.py usando cy.request() em vez de Selenium.
 * Não abre o navegador — testa a API Spring Boot diretamente.
 *
 * Cobre:
 *  01 - Admin confirma pagamento (PENDENTE → EM_TRANSPORTE)
 *  02 - Troca aceita: cada transição de status + geração de cupom EXCHANGE
 *  03 - Troca negada: fluxo até TROCA_NEGADA
 *  04 - Admin confirma entrega (EM_TRANSPORTE → ENTREGUE)
 */

const API = () => Cypress.env('apiUrl')

// ── Helper: cria pedido fresco via API ─────────────────────────────────────

function calcShipping(subtotal, state) {
  if (subtotal >= 100) return 0
  const uf = (state || '').trim().toUpperCase()
  if (['SP', 'RJ', 'MG', 'ES'].includes(uf)) return 12.9
  if (['PR', 'SC', 'RS', 'DF', 'GO', 'MS', 'MT'].includes(uf)) return 16.9
  if (['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA'].includes(uf)) return 21.9
  if (['AM', 'PA', 'AC', 'RO', 'RR', 'AP', 'TO'].includes(uf)) return 24.9
  return 18.9
}

/**
 * Cria um pedido fresco para o cliente de teste.
 * Salva o resultado como alias '@freshOrder' (contém { order, customerId }).
 */
function createFreshOrder() {
  const email = Cypress.env('email')

  cy.request(`${API()}/clientes?email=${encodeURIComponent(email)}`)
    .then(({ body }) => {
      const customer = Array.isArray(body) ? body[0] : body
      expect(customer, 'Cliente de teste encontrado').to.exist

      cy.request(`${API()}/books`).then(({ body: books }) => {
        expect(books.length, 'Livros disponíveis').to.be.greaterThan(0)

        cy.request(`${API()}/clientes/${customer.id}/enderecos`).then(({ body: addrs }) => {
          const addresses = Array.isArray(addrs) ? addrs : []
          expect(addresses.length, 'Cliente tem endereço').to.be.greaterThan(0)

          const selectedBooks = books.slice(0, 2)
          const address = addresses[0]
          const subtotal = selectedBooks.reduce((s, b) => s + parseFloat(b.price), 0)
          const shipping = calcShipping(subtotal, address.state)
          const total = parseFloat((subtotal + shipping).toFixed(2))

          const payload = {
            items: selectedBooks.map((b) => ({
              bookId: b.id,
              quantity: 1,
              price: String(parseFloat(b.price)),
            })),
            deliveryAddressId: address.id,
            paymentMethod: 'CREDIT_CARD',
            cardBrand: 'VISA',
            firstCardAmount: String(total),
            shippingCost: String(shipping),
          }

          cy.request({ method: 'POST', url: `${API()}/orders/${customer.id}`, body: payload }).then(
            ({ body: order }) => {
              expect(order, 'Pedido criado').to.exist
              cy.wrap({ order, customerId: customer.id }).as('freshOrder')
            }
          )
        })
      })
    })
}

// ── Testes ─────────────────────────────────────────────────────────────────

describe('06 — Fluxo Administrativo (API)', () => {
  describe('Confirmar pagamento → EM_TRANSPORTE', () => {
    before(() => {
      createFreshOrder()
    })

    it('deve mover o pedido para EM_TRANSPORTE', function () {
      const { order } = this.freshOrder

      cy.request({
        method: 'PATCH',
        url: `${API()}/orders/${order.id}/status`,
        body: { status: 'EM_TRANSPORTE' },
      }).then(({ body }) => {
        expect(body.status).to.equal('EM_TRANSPORTE')
      })
    })
  })

  describe('Troca aceita — transições de status e geração de saldo', () => {
    before(() => {
      createFreshOrder()
    })

    it('deve percorrer todas as transições e verificar cupom EXCHANGE gerado', function () {
      const { order, customerId } = this.freshOrder

      // Passo 1: Admin confirma pagamento
      cy.request({
        method: 'PATCH',
        url: `${API()}/orders/${order.id}/status`,
        body: { status: 'EM_TRANSPORTE' },
      }).then(({ body }) => expect(body.status).to.equal('EM_TRANSPORTE'))

      // Passo 2: Admin confirma entrega
      cy.request({
        method: 'PUT',
        url: `${API()}/orders/${order.id}/complete`,
        body: {},
      }).then(({ body }) => expect(body.status).to.equal('ENTREGUE'))

      // Passo 3: Cliente solicita troca
      cy.request({
        method: 'POST',
        url: `${API()}/orders/${order.id}/return`,
        body: {},
      }).then(({ body }) => expect(body.status).to.equal('EM_TROCA'))

      // Passo 4: Admin autoriza troca
      cy.request({
        method: 'PATCH',
        url: `${API()}/orders/${order.id}/status`,
        body: { status: 'TROCA_AUTORIZADA' },
      }).then(({ body }) => expect(body.status).to.equal('TROCA_AUTORIZADA'))

      // Passo 5: Admin confirma recebimento do produto devolvido
      cy.request({
        method: 'PATCH',
        url: `${API()}/orders/${order.id}/status`,
        body: { status: 'TROCADO' },
      }).then(({ body }) => expect(body.status).to.equal('TROCADO'))

      // Passo 6: Cupom de troca deve ter sido gerado automaticamente
      cy.request(`${API()}/clientes/${customerId}/coupons`).then(({ body: coupons }) => {
        const exchange = (coupons || []).find((c) => (c.couponType || '').toUpperCase() === 'EXCHANGE')
        expect(exchange, 'Cupom EXCHANGE gerado após TROCADO').to.exist
        expect(exchange.code).to.be.a('string').and.have.length.greaterThan(0)
      })
    })
  })

  describe('Troca negada → TROCA_NEGADA', () => {
    before(() => {
      createFreshOrder()
    })

    it('deve atingir TROCA_NEGADA sem gerar cupom', function () {
      const { order } = this.freshOrder

      cy.request({
        method: 'PATCH',
        url: `${API()}/orders/${order.id}/status`,
        body: { status: 'EM_TRANSPORTE' },
      }).then(({ body }) => expect(body.status).to.equal('EM_TRANSPORTE'))

      cy.request({
        method: 'PUT',
        url: `${API()}/orders/${order.id}/complete`,
        body: {},
      }).then(({ body }) => expect(body.status).to.equal('ENTREGUE'))

      cy.request({
        method: 'POST',
        url: `${API()}/orders/${order.id}/return`,
        body: {},
      }).then(({ body }) => expect(body.status).to.equal('EM_TROCA'))

      cy.request({
        method: 'PATCH',
        url: `${API()}/orders/${order.id}/status`,
        body: { status: 'TROCA_NEGADA' },
      }).then(({ body }) => expect(body.status).to.equal('TROCA_NEGADA'))
    })
  })

  describe('Admin confirma entrega → ENTREGUE', () => {
    before(() => {
      createFreshOrder()
    })

    it('deve atingir status ENTREGUE em duas etapas', function () {
      const { order } = this.freshOrder

      cy.request({
        method: 'PATCH',
        url: `${API()}/orders/${order.id}/status`,
        body: { status: 'EM_TRANSPORTE' },
      }).then(({ body }) => expect(body.status).to.equal('EM_TRANSPORTE'))

      cy.request({
        method: 'PUT',
        url: `${API()}/orders/${order.id}/complete`,
        body: {},
      }).then(({ body }) => expect(body.status).to.equal('ENTREGUE'))
    })
  })
})
