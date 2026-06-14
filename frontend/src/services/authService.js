import { request } from './api';

export const login = (email, password) =>
  request('/api/clientes/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const registrar = (data) =>
  request('/api/clientes', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const buscarCliente = (id) => request(`/api/clientes/${id}`);

export const atualizarCliente = (id, data) =>
  request(`/api/clientes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

export const atualizarMidiaPerfil = (id, data) =>
  request(`/api/clientes/${id}/profile-media`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

export const listarTransacoes = (id) =>
  request(`/api/clientes/${id}/transacoes`);
