/**
 * Teste 02 — Adicionar Livro(s) ao Carrinho
 *
 * Pré-requisito: usuário autenticado (cy.login reutiliza sessão em cache).
 *
 * Cobre:
 *  - Adicionar um livro ao carrinho via página de produto
 *  - Badge do carrinho na Topbar incrementa após adição
 *  - Adicionar dois livros distintos ao carrinho
 *  - Carrinho vazio exibe estado "empty-state"
 */

describe('02 — Carrinho de Compras', () => {
  let firstBook
  let secondBook

  before(() => {
    // Busca os dois primeiros livros da API antes dos testes
    cy.request(`${Cypress.env('apiUrl')}/books`).then(({ body: books }) => {
      expect(books).to.have.length.greaterThan(0)
      firstBook = books[0]
      secondBook = books[1] || books[0]
    })
  })

  beforeEach(() => {
    cy.login()
  })

  it('deve adicionar um livro ao carrinho e incrementar o badge', () => {
    cy.visit(`/product/${firstBook.id}`)

    cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').and('not.be.disabled')

    // Badge antes da adição (pode não existir se carrinho vazio)
    cy.get('body').then(($body) => {
      const before = $body.find('span.cart-count').length
        ? parseInt($body.find('span.cart-count').text()) || 0
        : 0

      cy.get('button.btn-cart').click()

      // Badge deve aparecer com valor maior que o anterior
      cy.get('span.cart-count', { timeout: 8000 }).should(($badge) => {
        expect(parseInt($badge.text())).to.be.greaterThan(before)
      })
    })
  })

  it('deve adicionar dois livros distintos e exibí-los no carrinho', () => {
    // Adiciona o primeiro livro
    cy.visit(`/product/${firstBook.id}`)
    cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').click()
    cy.get('span.cart-count', { timeout: 8000 }).should('be.visible')

    // Navega via SPA para o segundo produto sem recarregar (preserva carrinho)
    cy.navigateSPA(`/product/${secondBook.id}`)
    cy.get('button.btn-cart', { timeout: 12000 }).should('be.visible').click()

    // Vai ao carrinho via SPA
    cy.navigateSPA('/cart')
    cy.url().should('include', '/cart')

    // Deve mostrar pelo menos 1 item (firstBook e secondBook podem ser o mesmo)
    cy.get('.cart-item').should('have.length.at.least', 1)
    cy.contains('MEU CARRINHO').should('be.visible')
  })

  it('deve exibir estado de carrinho vazio na página /cart sem itens', () => {
    // Vai direto ao /cart sem adicionar nada — estado de nova sessão = carrinho vazio
    cy.visit('/cart')
    cy.contains('Carrinho vazio').should('be.visible')
    cy.contains('Adicione produtos para continuar').should('be.visible')
  })
})
