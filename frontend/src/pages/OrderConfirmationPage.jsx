import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useAuth } from '../contexts/AuthContext';
import { listarPedidosCliente } from '../services/orderService';
import { STATUS_LABELS, STATUS_CLASS } from '../data/coupons';
import toast from 'react-hot-toast';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  if (!currentUser) {
    return (
      <Layout>
        <div className="empty-state fade-in">
          <div className="empty-icon"><Icon id="lock" size={56} /></div>
          <div className="empty-title">Acesso restrito</div>
          <div className="empty-sub">Faça login para ver confirmação do pedido</div>
          <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/login')}>
            Fazer Login
          </button>
        </div>
      </Layout>
    );
  }

  useEffect(() => {
    // Carregar pedido do usuário
    listarPedidosCliente(currentUser.id)
      .then((orders) => {
        const found = orders?.find(o => String(o.id) === String(orderId));
        if (found) {
          setOrder(found);
        } else {
          toast.error('Pedido não encontrado');
          navigate('/profile');
        }
      })
      .catch(() => {
        toast.error('Erro ao carregar pedido');
        navigate('/profile');
      })
      .finally(() => setLoading(false));
  }, [orderId, currentUser.id, navigate]);

  if (loading) {
    return (
      <Layout>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
            Carregando confirmação do pedido...
          </div>
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <div className="empty-state fade-in">
          <div className="empty-icon"><Icon id="alert" size={56} /></div>
          <div className="empty-title">Pedido não encontrado</div>
          <button className="btn-primary" onClick={() => navigate('/profile')}>
            Voltar para Perfil
          </button>
        </div>
      </Layout>
    );
  }

  const orderTotal = parseFloat(order.total || 0);

  return (
    <Layout>
      <div className="section fade-in" style={{ maxWidth: '720px', margin: '0 auto' }}>
        {/* Header com sucesso */}
        <div style={{ textAlign: 'center', marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '64px', marginBottom: '12px', animation: 'float 0.6s ease-out' }}>✅</div>
          <div style={{ fontFamily: "'Bangers',cursive", fontSize: '32px', color: 'var(--green)', letterSpacing: '2px', marginBottom: '8px' }}>
            PEDIDO CONFIRMADO!
          </div>
          <div style={{ fontSize: '14px', color: 'var(--muted2)', marginBottom: '16px' }}>
            Obrigado pela sua compra! Um e-mail de confirmação foi enviado para {currentUser.email}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <Icon id="calendar" size={12} />
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Informações do Pedido */}
        <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px', marginBottom: order.estimatedDeliveryDate ? '16px' : 0 }}>
            {/* Número do Pedido */}
            <div>
              <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, marginBottom: '4px' }}>
                <Icon id="clipboard" size={12} /> NÚMERO DO PEDIDO
              </div>
              <div style={{ fontSize: '18px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, color: 'var(--yellow)' }}>
                #WS-{String(order.id).padStart(4, '0')}
              </div>
            </div>

            {/* Status */}
            <div>
              <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, marginBottom: '4px' }}>
                <Icon id="flag" size={12} /> STATUS
              </div>
              <div className={`order-status ${STATUS_CLASS[order.status?.toLowerCase()] || 's-processing'}`}>
                {STATUS_LABELS[order.status?.toLowerCase()] || order.status || 'Processando'}
              </div>
            </div>

            {/* Total */}
            <div>
              <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, marginBottom: '4px' }}>
                <Icon id="dollar" size={12} /> TOTAL
              </div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: 'var(--yellow)' }}>
                R${orderTotal.toFixed(2).replace('.', ',')}
              </div>
            </div>
          </div>

          {/* Data de Entrega Prevista */}
          {order.estimatedDeliveryDate && (
            <div style={{ borderTop: '1px solid var(--border2)', paddingTop: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Icon id="truck" size={14} style={{ color: 'var(--yellow)', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, marginBottom: '2px' }}>ENTREGA PREVISTA</div>
                <div style={{ fontSize: '16px', fontWeight: 900, color: 'var(--yellow)', fontFamily: "'JetBrains Mono', monospace" }}>
                  {order.estimatedDeliveryDate}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Itens do Pedido */}
        {order.items && order.items.length > 0 && (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Icon id="book" size={14} /> ITENS DO PEDIDO
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {order.items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: idx < order.items.length - 1 ? '1px solid var(--border2)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700 }}>{item.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--muted2)', marginTop: '2px' }}>
                      {item.quantity}x R${(item.price || 0).toFixed(2).replace('.', ',')} un.
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--yellow)' }}>
                    R${((item.price || 0) * (item.quantity || 1)).toFixed(2).replace('.', ',')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detalhes de Entrega */}
        {order.deliveryAddress && (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Icon id="truck" size={14} /> ENDEREÇO DE ENTREGA
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted2)', lineHeight: 1.8 }}>
              <div>{order.deliveryAddress.street}, {order.deliveryAddress.number}</div>
              {order.deliveryAddress.complement && <div>{order.deliveryAddress.complement}</div>}
              <div>{order.deliveryAddress.neighborhood}, {order.deliveryAddress.city} - {order.deliveryAddress.state}</div>
              <div style={{ fontWeight: 700, marginTop: '6px' }}>CEP: {order.deliveryAddress.zipCode}</div>
            </div>
          </div>
        )}

        {/* Método de Pagamento */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', marginBottom: '32px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Icon id="card" size={14} /> PAGAMENTO
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted2)', display: 'flex', flexDirection: 'column', gap: '7px' }}>

            {/* Método principal */}
            {(() => {
              const pm = order.paymentMethod;
              const label = pm === 'CREDIT_CARD' ? 'Cartão de Crédito'
                          : pm === 'PIX'          ? 'PIX'
                          : pm === 'EXCHANGE_COUPON' ? 'Cupom de Troca'
                          : pm || '—';
              return (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Método:</span>
                  <span style={{ fontWeight: 700, color: 'var(--text)' }}>{label}</span>
                </div>
              );
            })()}

            {/* Cartão 1 */}
            {order.cardBrand && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Cartão ({order.cardBrand}):</span>
                <span style={{ fontWeight: 700, color: 'var(--text)' }}>
                  {order.firstCardAmount != null
                    ? `R$${Number(order.firstCardAmount).toFixed(2).replace('.', ',')}`
                    : '—'}
                </span>
              </div>
            )}

            {/* Cartão 2 (split) */}
            {order.secondCardBrand && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Cartão 2 ({order.secondCardBrand}):</span>
                <span style={{ fontWeight: 700, color: 'var(--text)' }}>
                  R${Number(order.secondCardAmount || 0).toFixed(2).replace('.', ',')}
                </span>
              </div>
            )}

            {/* Cupom usado */}
            {order.couponCode && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Cupom:</span>
                <span style={{ fontWeight: 700, color: 'var(--yellow)', fontFamily: "'JetBrains Mono',monospace" }}>
                  {order.couponCode}
                </span>
              </div>
            )}

            {/* Desconto */}
            {order.discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Desconto:</span>
                <span style={{ fontWeight: 700, color: 'var(--green)' }}>
                  -R${Number(order.discountAmount).toFixed(2).replace('.', ',')}
                </span>
              </div>
            )}

            {/* Frete */}
            {order.shippingCost != null && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Frete:</span>
                <span style={{ fontWeight: 700, color: Number(order.shippingCost) === 0 ? 'var(--green)' : 'var(--text)' }}>
                  {Number(order.shippingCost) === 0 ? 'Grátis' : `R$${Number(order.shippingCost).toFixed(2).replace('.', ',')}`}
                </span>
              </div>
            )}

            {/* Total */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border2)', paddingTop: '8px', marginTop: '2px' }}>
              <span style={{ fontWeight: 700, color: 'var(--text)' }}>Total:</span>
              <span style={{ fontWeight: 900, color: 'var(--yellow)', fontSize: '14px' }}>
                R${Number(order.total || 0).toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>
        </div>

        {/* Próximos Passos */}
        <div style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--blue)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Icon id="tip" size={14} /> PRÓXIMOS PASSOS
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted2)', lineHeight: 1.8 }}>
            <div>✅ Você receberá um código de rastreamento por e-mail em breve</div>
            <div>📦 Acompanhe seu pedido na seção "Meus Pedidos" do seu perfil</div>
            <div>🔄 Tem até 7 dias para solicitar troca ou devolução (se necessário)</div>
            <div>💬 Dúvidas? Acesse nosso chat de suporte ou <a href="/faq" style={{ color: 'var(--yellow)' }}>FAQ</a></div>
          </div>
        </div>

        {/* Botões de Ação */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button className="btn-primary" onClick={() => navigate('/catalog')} style={{ flex: 1 }}>
            <Icon id="book" size={14} /> Continuar comprando
          </button>
          <button className="btn-secondary" onClick={() => navigate('/profile')} style={{ flex: 1 }}>
            <Icon id="user" size={14} /> Ver Meus Pedidos
          </button>
        </div>

        <style>{`
          @keyframes float {
            from { transform: scale(0.5); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>
    </Layout>
  );
}
