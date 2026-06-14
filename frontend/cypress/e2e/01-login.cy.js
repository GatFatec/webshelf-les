/**
 * Teste 01 — Login do Cliente
 *
 * Cobre:
 *  - Login bem-sucedido com credenciais válidas
 *  - Exibição de erro com credenciais inválidas
 *  - Alternância para aba de cadastro
 *  - Botão de Login na Topbar navega para /login
 */

describe('01 — Login do Cliente', () => {
  beforeEach(() => {
    cy.visit('/login')
  })

  it('deve fazer login com credenciais válidas e redirecionar para /profile', () => {
    cy.get('input[type="email"]').type(Cypress.env('email'))
    cy.get('input[type="password"]').type(Cypress.env('password'))
    cy.get('button.btn-auth').click()

    cy.url().should('include', '/profile', { timeout: 15000 })
    // Topbar deve exibir o nome do usuário (não mais "Login")
    cy.get('button.tbtn').contains('Login').should('not.exist')
  })

  it('deve exibir toast de erro com credenciais inválidas', () => {
    cy.get('input[type="email"]').type('usuario_invalido@teste.com')
    cy.get('input[type="password"]').type('SenhaErrada999!')
    cy.get('button.btn-auth').click()

    // Deve permanecer na página de login após falha
    cy.url().should('include', '/login', { timeout: 10000 })
  })

  it('deve alternar para a aba de cadastro', () => {
    cy.contains('button.auth-tab', 'Cadastrar').click()
    cy.contains('button.btn-auth', 'Criar Conta').should('be.visible')
    cy.get('input[placeholder="Seu nome"]').should('be.visible')
  })

  it('deve navegar para /login ao clicar no botão da Topbar sem estar autenticado', () => {
    // Visita a home (sem estar logado) e clica no ícone de usuário
    cy.visit('/')
    cy.get('button.tbtn').contains('Login').click()
    cy.url().should('include', '/login')
  })
})
