import { request } from './api';

const RETURN_STATUSES = ['EM_TROCA', 'TROCA_AUTORIZADA', 'TROCADO', 'TROCA_NEGADA'];

const STATUS_MAP = {
  EM_TROCA:          'in_review',
  TROCA_AUTORIZADA:  'approved',
  TROCADO:           'refunded',
  TROCA_NEGADA:      'rejected',
};

export const criarDevolucao = (_customerId, payload) =>
  request(`/api/orders/${payload.orderId}/return`, { method: 'POST' });

export const listarDevolucoes = (customerId) =>
  request(`/api/orders/customer/${customerId}`)
    .then(orders =>
      (orders || [])
        .filter(o => RETURN_STATUSES.includes(o.status))
        .map(o => ({
          id:        `RT-${o.id}`,
          orderId:   o.id,
          type:      'EXCHANGE',
          reason:    '—',
          createdAt: o.createdAt,
          status:    STATUS_MAP[o.status] || 'pending',
        }))
    );

export const obterDevolucao = (_customerId, returnId) =>
  request(`/api/orders/${returnId}`);

export const atualizarStatusDevolucao = (_customerId, returnId, status) =>
  request(`/api/orders/${returnId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

export const cancelarDevolucao = (_customerId, returnId) =>
  request(`/api/orders/${returnId}/return`, { method: 'POST' });
