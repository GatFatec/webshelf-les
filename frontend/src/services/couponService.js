import { request } from './api';

export const validarCupom = (code, customerId) =>
  request(`/api/coupons/validate?code=${encodeURIComponent(code)}&customerId=${customerId}`);

export const listarCuponsAdmin = () => request('/api/coupons');

export const listarCuponsCliente = (customerId) =>
  request(`/api/coupons/customer/${customerId}`);
