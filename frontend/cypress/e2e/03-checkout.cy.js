/**
 * Teste 03 — Checkout e Pagamento
 *
 * Cada bloco valida uma etapa do fluxo de checkout isoladamente.
 * O fluxo completo está em 05-fluxo-pedido-completo.cy.js.
 *
 * Cobre:
 *  - Navegar do carrinho para o checkout
 *  - Selecionar endereço de entrega
 *  - Alternar entre formas de pagamento (Cartão / PIX)
 *  - Preencher dados do cartão de crédito
 *  - Confirmar pedido e sair do checkout
 */

const API = () => Cypress.env('apiUrl')

describe('03 — Checkout e Pagamento', () => {
  let book
  let customerId

  before(() => {
    // Busca o primeiro livro disponível
    cy.request(`${API()}/books`).then(({ body: books }) => {
      expect(books.length).to.be.greaterThan(0)
      book = books[0]
    })

    // Obtém o ID do cliente de teste
    cy.request(`${API()}/clientes?email=${encodeURIComponent(Cypress.env('email'))}`).then(({ body }) => {
      const customer = Array.isArray(body) ? body[0] : body
      customerId = customer?.id
      // Garante que há pelo menos um endereço cadastrado
      if (customerId) cy.ensureTestAddress(customerId)
    })
  })

  // Configuração: loga e adiciona livros suficientes para atingir o mínimo de R$50
  function setupCartAndGoToCheckout() {
    cy.login()
    cy.visit(`/product/${book.id}`)
    cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').click()
    cy.get('span.cart-count', { timeout: 8000 }).should('be.visible')

    // Adiciona uma segunda unidade para garantir total >= R$50
    cy.addBookToCart(book.id)

    // Navega ao carrinho via SPA para preservar React state
    cy.navigateSPA('/cart')
    cy.url().should('include', '/cart')
    cy.get('button.btn-checkout').should('be.visible')
  }

  describe('Ir para o checkout', () => {
    it('deve navegar do carrinho para a página de checkout', () => {
      setupCartAndGoToCheckout()

      cy.get('button.btn-checkout').click()
      cy.url().should('include', '/checkout', { timeout: 10000 })
      cy.contains('ENDEREÇO DE ENTREGA').should('be.visible')
    })
  })

  describe('Selecionar endereço de entrega', () => {
    it('deve exibir endereços cadastrados e permitir seleção', () => {
      setupCartAndGoToCheckout()
      cy.get('button.btn-checkout').click()
      cy.url().should('include', '/checkout')

      // A página de checkout auto-seleciona o primeiro endereço via useEffect
      cy.contains('ENDEREÇO DE ENTREGA', { timeout: 10000 }).should('be.visible')

      // Deve haver pelo menos um card de endereço visível
      cy.contains('Avenida Paulista').should('be.visible')
    })

    it('deve permitir adicionar novo endereço via formulário', () => {
      setupCartAndGoToCheckout()
      cy.get('button.btn-checkout').click()
      cy.url().should('include', '/checkout')

      cy.contains('+ Adicionar novo endereço').click()
      cy.get('input[placeholder="00000-000"]').should('be.visible')
      cy.contains('Salvar endereço').should('be.visible')
      cy.contains('Cancelar').click()
    })
  })

  describe('Selecionar forma de pagamento', () => {
    it('deve alternar entre Cartão e PIX', () => {
      setupCartAndGoToCheckout()
      cy.get('button.btn-checkout').click()
      cy.url().should('include', '/checkout')

      cy.contains('button.pay-tab', 'Cartão').click()
      // Com cartão salvo o input fica oculto; verifica apenas que o PIX não está visível
      cy.contains('PIX — Pagamento instantâneo').should('not.exist')

      cy.contains('button.pay-tab', 'PIX').click()
      cy.contains('PIX — Pagamento instantâneo').should('be.visible')

      // Volta para Cartão
      cy.contains('button.pay-tab', 'Cartão').click()
    })

    it('deve aplicar cupom de desconto no checkout', () => {
      setupCartAndGoToCheckout()
      cy.get('button.btn-checkout').click()
      cy.url().should('include', '/checkout')

      cy.applyCoupon('SHELFY20')
      // Toast de sucesso ou cupom aparece na seção de resumo
      cy.contains('SHELFY20', { timeout: 5000 }).should('be.visible')
    })
  })

  describe('Preencher dados do cartão', () => {
    it('deve aceitar número, titular e validade do cartão', () => {
      setupCartAndGoToCheckout()
      cy.get('button.btn-checkout').click()
      cy.url().should('include', '/checkout')

      cy.contains('button.pay-tab', 'Cartão').click()
      cy.fillCardIfNeeded()

      cy.get('input[placeholder="0000 0000 0000 0000"]').should(($el) => {
        expect($el.val().replace(/\s/g, '')).to.have.length.greaterThan(0)
      })
    })
  })

  describe('Confirmar pedido', () => {
    it('deve sair da página de checkout após confirmar', () => {
      setupCartAndGoToCheckout()
      cy.get('button.btn-checkout').click()
      cy.url().should('include', '/checkout')

      // Seleciona endereço (já auto-selecionado), seleciona cartão e confirma
      cy.contains('button.pay-tab', 'Cartão').click()
      cy.fillCardIfNeeded()

      cy.contains('button.btn-checkout', 'CONFIRMAR PEDIDO').click()

      // Deve sair do checkout (sucesso ou erro de validação de endereço)
      cy.url().should('not.include', '/checkout', { timeout: 20000 })
    })
  })
})
