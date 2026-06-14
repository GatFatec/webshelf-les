import { request } from './api';

export const listarLivros = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/books${qs ? '?' + qs : ''}`);
};

export const buscarLivro = (id) => request(`/api/books/${id}`);

export const fetchBestSellers = (limit = 5) => request(`/api/books/best-sellers?limit=${limit}`);
