import { request } from './api';

export const listarPedidosCliente = (customerId) =>
  request(`/api/orders/customer/${customerId}`);

export const criarPedido = (customerId, payload) =>
  request(`/api/orders/${customerId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const concluirPedido = (orderId) =>
  request(`/api/orders/${orderId}/complete`, { method: 'PUT' });

export const verificarPodeTrocar = (orderId) =>
  request(`/api/orders/${orderId}/can-return`);
