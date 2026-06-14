import { request } from './api';

export const listarCartoes = (customerId) =>
  request(`/api/clientes/${customerId}/cartoes`);

export const adicionarCartao = (customerId, card) =>
  request(`/api/clientes/${customerId}/cartoes`, {
    method: 'POST',
    body: JSON.stringify(card),
  });

export const atualizarCartao = (customerId, cardId, card) =>
  request(`/api/clientes/${customerId}/cartoes/${cardId}`, {
    method: 'PUT',
    body: JSON.stringify(card),
  });

export const removerCartao = (customerId, cardId) =>
  request(`/api/clientes/${customerId}/cartoes/${cardId}`, { method: 'DELETE' });
