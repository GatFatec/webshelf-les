import { formatOrderDate } from './format';
import { STATUS_LABELS, STATUS_CLASS } from '../data/coupons';

export function mapBackendOrderStatus(status) {
  const s = (status || '').toUpperCase();
  if (['EM_PROCESSAMENTO', 'PENDING', 'AGUARDANDO_PAGAMENTO'].includes(s)) return 'processing';
  if (s === 'APPROVED') return 'approved';
  if (['IN_TRANSIT', 'EM_TRANSPORTE'].includes(s)) return 'transit';
  if (['COMPLETED', 'ENTREGUE'].includes(s)) return 'delivered';
  if (s === 'FINALIZADO') return 'processing';
  if (['EM_TROCA', 'TROCA_AUTORIZADA', 'TROCADO', 'TROCA_NEGADA'].includes(s)) return 'exchange';
  return 'processing';
}

export function mapOrderToUi(order) {
  const items = (order.items || []).map(it => it.title || it.productTitle || 'Item').join(', ') || 'Itens do pedido';
  return {
    id: '#WS-' + String(order.id || 0).padStart(4, '0'),
    realId: order.id,
    date: formatOrderDate(order.createdAt),
    items,
    total: parseFloat(order.total || 0),
    status: mapBackendOrderStatus(order.status),
  };
}

export function mapBookToProduct(b) {
  const stock = parseInt(b.stock) || 0;
  const minStock = parseInt(b.minStockLevel) || 5;
  return {
    id: b.id,
    title: b.title || 'Sem título',
    author: b.author || '—',
    cat: b.category || 'Quadrinhos',
    price: parseFloat(b.price) || 0,
    oldPrice: b.originalPrice ? parseFloat(b.originalPrice) : null,
    rating: null,
    stock,
    badge: b.badge || (stock === 0 ? 'sale' : stock <= minStock ? 'hot' : null),
    desc: b.synopsis || b.description || '',
    pages: b.pages || null,
    year: b.publicationYear || (b.createdAt ? new Date(b.createdAt).getFullYear() : null),
    genre: b.genre || '',
    cover: b.coverUrl || b.cover || '',
  };
}

export { STATUS_LABELS, STATUS_CLASS };
