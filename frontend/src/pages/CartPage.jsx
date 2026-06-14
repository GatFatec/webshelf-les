import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useCheckout } from '../contexts/CheckoutContext';
import { validarCupom } from '../services/couponService';
import { COUPONS } from '../data/coupons';
import toast from 'react-hot-toast';

const SHIPPING = 12.90;

export default function CartPage() {
  const { cart, removeFromCart, changeQty, cartTotal } = useCart();
  const { currentUser } = useAuth();
  const { appliedCoupon, setAppliedCoupon } = useCheckout();
  const [couponCode, setCouponCode] = useState('');
  const navigate = useNavigate();

  const discount = appliedCoupon
    ? appliedCoupon.type === 'pct' ? cartTotal * appliedCoupon.disc : appliedCoupon.disc
    : 0;
  const frete = cartTotal >= 100 ? 0 : SHIPPING;
  const total = Math.max(0, cartTotal - discount + frete);

  async function applyCoupon() {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    try {
      const uid = currentUser?.id || 0;
      const data = await validarCupom(code, uid);
      const disc = parseFloat(data.discount);
      const isPercent = (data.discountType || '').toUpperCase().includes('PERC');
      setAppliedCoupon({ code, type: isPercent ? 'pct' : 'val', disc: isPercent ? disc / 100 : disc, remainingExchange: data.remainingExchange || 0 });
      toast.success(`Cupom ${code} aplicado!`);
    } catch {
      const local = COUPONS[code];
      if (local) {
        setAppliedCoupon({ code, ...local, remainingExchange: 0 });
        toast.success(`Cupom ${code} aplicado!`);
      } else {
        toast.error('Cupom inválido ou expirado');
      }
    }
  }

  if (!cart.length) return (
    <Layout>
      <div className="empty-state fade-in">
        <div className="empty-icon"><Icon id="cart" size={56} /></div>
        <div className="empty-title">Carrinho vazio</div>
        <div className="empty-sub">Adicione produtos para continuar</div>
        <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/catalog')}>
          <Icon id="book" size={14} /> Explorar Catálogo
        </button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="cart-wrap fade-in">
        <div className="cart-items">
          <div style={{ fontFamily: "'Bangers',cursive", fontSize: '20px', letterSpacing: '2px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icon id="cart" size={18} style={{ color: 'var(--red)' }} /> MEU CARRINHO
            <span style={{ fontFamily: 'Nunito', fontSize: '13px', color: 'var(--muted)', fontWeight: 700, letterSpacing: 0 }}>({cart.length} {cart.length === 1 ? 'item' : 'itens'})</span>
          </div>
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-cover">
                {item.cover
                  ? <img src={item.cover} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px' }} onError={e => { e.target.style.display = 'none'; }} />
                  : <Icon id="book" size={22} style={{ opacity: 0.2 }} />}
              </div>
              <div className="cart-item-info">
                <div className="cart-item-title">{item.title}</div>
                <div className="cart-item-author">{item.author}</div>
                <div className="cart-item-price">R${(item.price * item.qty).toFixed(2).replace('.', ',')}</div>
              </div>
              <div className="cart-item-right">
                <button className="cart-remove" onClick={() => removeFromCart(item.id)}><Icon id="trash" size={14} /></button>
                <div className="qty-ctrl">
                  <button className="qty-btn" onClick={() => changeQty(item.id, -1)}>−</button>
                  <span className="qty-val">{item.qty}</span>
                  <button className="qty-btn" onClick={() => changeQty(item.id, 1)}>+</button>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--muted)' }}>R${item.price.toFixed(2).replace('.', ',')} un.</div>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <div className="cs-title"><Icon id="clipboard" size={15} /> RESUMO</div>

          {/* Coupon */}
          <div className="coupon-wrap">
            <input className="coupon-input" placeholder="Código do cupom"
              value={couponCode} onChange={e => setCouponCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyCoupon()} />
            <button className="btn-coupon" onClick={applyCoupon}>Aplicar</button>
          </div>
          {appliedCoupon && (
            <div style={{ fontSize: '11px', color: 'var(--green)', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
              <span><Icon id="check" size={11} /> Cupom {appliedCoupon.code}</span>
              <button style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '11px' }} onClick={() => { setAppliedCoupon(null); setCouponCode(''); }}>Remover</button>
            </div>
          )}

          <div className="cs-row"><span>Subtotal</span><span>R${cartTotal.toFixed(2).replace('.', ',')}</span></div>
          {discount > 0 && <div className="cs-row"><span style={{ color: 'var(--green)' }}>Desconto</span><span style={{ color: 'var(--green)' }}>-R${discount.toFixed(2).replace('.', ',')}</span></div>}
          <div className="cs-row"><span>Frete</span><span style={{ color: frete === 0 ? 'var(--green)' : undefined }}>{frete === 0 ? 'Grátis' : `R$${frete.toFixed(2).replace('.', ',')}`}</span></div>
          {frete > 0 && <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '6px' }}>Frete grátis acima de R$100</div>}
          <div className="cs-row total"><span>Total</span><span className="cs-val">R${total.toFixed(2).replace('.', ',')}</span></div>

          <button className="btn-checkout" onClick={() => navigate('/checkout')}>
            <Icon id="zap" size={14} /> FINALIZAR COMPRA
          </button>
          <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px', padding: '10px' }} onClick={() => navigate('/catalog')}>
            <Icon id="arrow-left" size={13} /> Continuar comprando
          </button>
        </div>
      </div>
    </Layout>
  );
}
