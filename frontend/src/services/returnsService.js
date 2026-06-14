import { request } from './api';

export const criarDevolucao = (customerId, payload) =>
  request(`/api/customers/${customerId}/returns`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const listarDevolucoes = (customerId) =>
  request(`/api/customers/${customerId}/returns`);

export const obterDevolucao = (customerId, returnId) =>
  request(`/api/customers/${customerId}/returns/${returnId}`);

export const atualizarStatusDevolucao = (customerId, returnId, status) =>
  request(`/api/customers/${customerId}/returns/${returnId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });

export const cancelarDevolucao = (customerId, returnId) =>
  request(`/api/customers/${customerId}/returns/${returnId}/cancel`, {
    method: 'DELETE',
  });
