/**
 * Teste 04 — Perfil, Favoritos e Histórico
 *
 * Cobre:
 *  - Página de perfil carrega dados do usuário autenticado
 *  - Navegação entre abas (Pedidos, Endereços)
 *  - Endereço de teste aparece na aba de endereços
 *  - Logout encerra a sessão e restaura botão de login
 *  - Favoritos: adicionar um livro e verificar na página de favoritos
 *  - Favoritos: estado vazio quando nenhum livro foi adicionado
 */

const API = () => Cypress.env('apiUrl')

describe('04 — Perfil, Favoritos e Histórico', () => {
  let book

  before(() => {
    cy.request(`${API()}/books`).then(({ body: books }) => {
      expect(books.length).to.be.greaterThan(0)
      book = books.find((b) => parseFloat(b.price || 0) >= 50) || books[0]
    })
  })

  // ── Página de perfil ──────────────────────────────────────────────────────

  describe('Página de perfil', () => {
    it('deve carregar a página de perfil após login', () => {
      cy.login()
      cy.visit('/profile')
      cy.url().should('include', '/profile')
      cy.get('.profile-card', { timeout: 10000 }).should('be.visible')
    })

    it('deve exibir o nome do usuário na Topbar em vez de "Login"', () => {
      cy.login()
      cy.visit('/')
      cy.get('button.tbtn').should('not.contain.text', 'Login')
    })

    it('deve exibir a aba de pedidos com histórico ou estado vazio', () => {
      cy.login()
      cy.visit('/profile')
      cy.contains('button.pmenu-item', 'Pedidos', { timeout: 10000 }).click()
      cy.contains('Meus Pedidos', { timeout: 8000 }).should('be.visible')
    })

    it('deve exibir a aba de endereços com o endereço de teste cadastrado', () => {
      cy.login()
      cy.visit('/profile')
      cy.contains('button.pmenu-item', 'Endereços', { timeout: 10000 }).click()
      cy.contains('Avenida Paulista', { timeout: 8000 }).should('be.visible')
    })
  })

  // ── Logout ────────────────────────────────────────────────────────────────

  describe('Logout', () => {
    it('deve encerrar sessão e restaurar o botão de Login na Topbar', () => {
      cy.login()
      cy.visit('/profile')
      cy.contains('button.pmenu-item', 'Sair da conta', { timeout: 10000 }).click()
      cy.get('button.tbtn', { timeout: 8000 }).contains('Login').should('be.visible')
      // Limpa o cache do cy.session para que specs seguintes façam login real
      // (o logout destrói a sessão no Spring; cookies antigos seriam inválidos)
      Cypress.session.clearAllSavedSessions()
    })
  })

  // ── Lista de desejos ──────────────────────────────────────────────────────

  describe('Lista de desejos', () => {
    it('deve adicionar livro aos favoritos e exibi-lo na página de favoritos', () => {
      cy.login()
      // Inicia na home para garantir que o contexto React está montado
      cy.visit('/')
      // SPA navigation preserva o WishlistContext (in-memory) entre rotas
      cy.navigateSPA(`/product/${book.id}`)
      cy.get('button.btn-wish', { timeout: 12000 }).should('be.visible').click()

      cy.navigateSPA('/wishlist')
      cy.url().should('include', '/wishlist')
      cy.contains('MEUS FAVORITOS', { timeout: 8000 }).should('be.visible')
      cy.get('.product-grid .product-card', { timeout: 8000 }).should('have.length.at.least', 1)
    })

    it('deve exibir estado vazio quando nenhum favorito foi adicionado', () => {
      cy.login()
      // cy.visit() reinicia a página e zera o WishlistContext (in-memory)
      cy.visit('/wishlist')
      cy.contains('Lista vazia', { timeout: 8000 }).should('be.visible')
      cy.contains('Adicione itens aos favoritos').should('be.visible')
    })
  })
})
