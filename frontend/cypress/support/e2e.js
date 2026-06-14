import './commands'

// Slowdown para gravação — typing visível letra a letra
Cypress.Commands.overwrite('type', (originalFn, subject, text, options = {}) => {
  return originalFn(subject, text, { delay: 100, ...options })
})
