async function safeParseBody(response) {
  const ct = response.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    return response.json().catch(() => ({}));
  }
  return response.text().catch(() => '');
}

export async function request(url, options = {}) {
  const isBodyRequest = ['POST','PUT','PATCH'].includes((options.method||'GET').toUpperCase());
  const headers = {
    ...(isBodyRequest ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(url, { ...options, headers });
  const body = await safeParseBody(response);
  if (!response.ok) {
    const message = (body && (body.erro || body.message || body.error)) || `Erro ${response.status}`;
    throw new Error(message);
  }
  return body;
}
