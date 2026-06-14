import { request } from './api';

// ⚠️ Essas funções SÓ funcionam com autenticação admin via JWT
export const bloquearCPF = (cpf, reason = 'Bloqueio administrativo') => {
  const params = new URLSearchParams({ cpf: cpf.replace(/\D/g, ''), reason });
  return request(`/api/clientes/admin/bloquear-cpf?${params}`, { method: 'POST' });
};

export const desbloquearCPF = (cpf) => {
  const params = new URLSearchParams({ cpf: cpf.replace(/\D/g, '') });
  return request(`/api/clientes/admin/desbloquear-cpf?${params}`, { method: 'DELETE' });
};

export const listarCustomersAdmin = (filters = {}) =>
  request('/api/admin/customers', {
    method: 'GET',
    headers: filters ? { 'X-Filters': JSON.stringify(filters) } : {},
  });
