import { request } from './api';

export const adminLogin = (password) =>
  request('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });

export const verificarAdminSession = () =>
  request('/api/admin/verify', { method: 'GET' });

export const logoutAdmin = () =>
  request('/api/admin/logout', { method: 'POST' });
