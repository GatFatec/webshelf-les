import { request } from './api';

export const listarEnderecos = (customerId) =>
  request(`/api/clientes/${customerId}/enderecos`);

export const adicionarEndereco = (customerId, address) =>
  request(`/api/clientes/${customerId}/enderecos`, {
    method: 'POST',
    body: JSON.stringify(address),
  });

export const atualizarEndereco = (customerId, addressId, address) =>
  request(`/api/clientes/${customerId}/enderecos/${addressId}`, {
    method: 'PUT',
    body: JSON.stringify(address),
  });

export const removerEndereco = (customerId, addressId) =>
  request(`/api/clientes/${customerId}/enderecos/${addressId}`, { method: 'DELETE' });

export async function buscarCep(cep) {
  const clean = (cep || '').replace(/\D/g, '');
  if (clean.length !== 8) return null;
  const r = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
  if (!r.ok) return null;
  const data = await r.json();
  return data.erro ? null : data;
}
