/**
 * Chama o endpoint /api/chat do backend Spring Boot (Groq via proxy).
 * A chave fica em application.properties — nunca exposta no browser.
 * O backend injeta catálogo + histórico de compras do cliente no system prompt.
 */
export async function askGemini(userMessage, history = [], customerId = null) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ message: userMessage, history, customerId }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error || err.message || `Erro ${response.status} do servidor`)
  }

  const data = await response.json()
  if (!data.reply) throw new Error('Resposta vazia do servidor')
  return data.reply
}
