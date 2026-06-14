import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useCheckout } from '../contexts/CheckoutContext';
import { listarEnderecos, adicionarEndereco, buscarCep } from '../services/addressService';
import { listarCartoes } from '../services/cardService';
import { criarPedido } from '../services/orderService';
import { validarCupom } from '../services/couponService';
import { detectCardBrand } from '../utils/validators';
import { formatZip, onlyDigits } from '../utils/format';
import { COUPONS } from '../data/coupons';
import toast from 'react-hot-toast';

const DEFAULT_SHIPPING = 18.90;

function calculateShippingByState(subtotal, state) {
  if (subtotal >= 100) return 0;

  const uf = (state || '').trim().toUpperCase();
  if (['SP', 'RJ', 'MG', 'ES'].includes(uf)) return 12.90;
  if (['PR', 'SC', 'RS', 'DF', 'GO', 'MS', 'MT'].includes(uf)) return 16.90;
  if (['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA'].includes(uf)) return 21.90;
  if (['AM', 'PA', 'AC', 'RO', 'RR', 'AP', 'TO'].includes(uf)) return 24.90;
  return DEFAULT_SHIPPING;
}

const CARD_COLORS = {
  Visa:       'linear-gradient(135deg,#1a1f71,#0d47a1)',
  Mastercard: 'linear-gradient(135deg,#eb001b,#f79e1b)',
  Amex:       'linear-gradient(135deg,#007b5e,#00b09b)',
  Discover:   'linear-gradient(135deg,#e65c00,#f9d423)',
  JCB:        'linear-gradient(135deg,#11998e,#38ef7d)',
  Diners:     'linear-gradient(135deg,#1488cc,#2b32b2)',
};

function isValidExpiry(val) {
  const m = (val || '').match(/^(\d{2})\/(\d{2,4})$/);
  if (!m) return false;
  const month = parseInt(m[1]);
  if (month < 1 || month > 12) return false;
  const year = parseInt(m[2]) + (m[2].length === 2 ? 2000 : 0);
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

function getCvvLength(brand) { return brand === 'Amex' ? 4 : 3; }

const _today = new Date();
const _addDays = n => { const d = new Date(_today); d.setDate(_today.getDate() + n); return d.toLocaleDateString('pt-BR'); };

const DELIVERY_OPTIONS = [
  { id: 'express',  label: 'Entrega Expressa',  tag: 'Paga',   date: _addDays(1),  shipping: 29.90 },
  { id: 'standard', label: 'Entrega Padrão',    tag: 'Padrão', date: '06/10/2025', shipping: null  },
  { id: 'economy',  label: 'Entrega Econômica', tag: 'Grátis', date: _addDays(3),  shipping: 0     },
];

function formatCardNumber(val) {
  const d = onlyDigits(val).slice(0, 16);
  return d.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(val) {
  const d = onlyDigits(val).slice(0, 4);
  if (d.length > 2) return d.slice(0, 2) + '/' + d.slice(2);
  return d;
}

// ── Address Form ───────────────────────────────────────────────
function AddressForm({ onSave, onCancel, userId }) {
  const [form, setForm] = useState({ label: 'Entrega', street: '', number: '', neighborhood: '', zipCode: '', city: '', state: 'SP', complement: '' });
  const [loading, setLoading] = useState(false);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  // Auto-preenche pelo CEP via useEffect
  useEffect(() => {
    const zip = onlyDigits(form.zipCode);
    if (zip.length !== 8) return;
    buscarCep(zip).then(data => {
      if (data) setForm(f => ({
        ...f,
        street:       data.logradouro || f.street,
        neighborhood: data.bairro     || f.neighborhood,
        city:         data.localidade || f.city,
        state:        data.uf         || f.state,
      }));
    }).catch(() => {});
  }, [form.zipCode]);

  async function handleSave() {
    const zipClean = onlyDigits(form.zipCode);
    if (!form.street || !form.number || !form.city || !form.state || zipClean.length !== 8) {
      toast.error('Preencha todos os campos obrigatórios do endereço');
      return;
    }
    setLoading(true);
    try {
      const body = { label: form.label || 'Entrega', street: form.street, number: form.number, neighborhood: form.neighborhood, zipCode: zipClean, city: form.city, state: form.state.toUpperCase() };
      const saved = await adicionarEndereco(userId, body);
      toast.success('Endereço salvo!');
      onSave(saved);
    } catch { toast.error('Erro ao salvar endereço'); }
    finally { setLoading(false); }
  }

  return (
    <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: '10px', padding: '14px', marginTop: '10px' }}>
      <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '10px', color: 'var(--yellow)' }}><Icon id="pin" size={12} /> Novo endereço de entrega</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div className="input-group" style={{ gridColumn: '1/-1' }}>
          <label>CEP</label>
          <input placeholder="00000-000" value={form.zipCode} onChange={e => set('zipCode', formatZip(e.target.value))} maxLength={9} />
        </div>
        <div className="input-group" style={{ gridColumn: '1/-1' }}>
          <label>Rua</label>
          <input placeholder="Rua / Av." value={form.street} onChange={e => set('street', e.target.value)} />
        </div>
        <div className="input-group">
          <label>Número</label>
          <input placeholder="123" value={form.number} onChange={e => set('number', e.target.value)} />
        </div>
        <div className="input-group">
          <label>Complemento</label>
          <input placeholder="Apto, sala..." value={form.complement} onChange={e => set('complement', e.target.value)} />
        </div>
        <div className="input-group">
          <label>Bairro</label>
          <input placeholder="Bairro" value={form.neighborhood} onChange={e => set('neighborhood', e.target.value)} />
        </div>
        <div className="input-group">
          <label>Cidade</label>
          <input placeholder="Cidade" value={form.city} onChange={e => set('city', e.target.value)} />
        </div>
        <div className="input-group">
          <label>Estado (UF)</label>
          <input placeholder="SP" value={form.state} onChange={e => set('state', e.target.value)} maxLength={2} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
        <button className="btn-primary" style={{ fontSize: '12px', padding: '8px 14px' }} onClick={handleSave} disabled={loading}>
          <Icon id="check" size={12} /> {loading ? 'Salvando...' : 'Salvar endereço'}
        </button>
        <button className="btn-secondary" style={{ fontSize: '12px', padding: '8px 14px' }} onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  );
}

// ── Card Form ──────────────────────────────────────────────────
function CardForm({ label, savedCards, onCardData }) {
  const [selectedId, setSelectedId] = useState(null);
  const [useNew, setUseNew]         = useState(false);
  const [number, setNumber]         = useState('');
  const [holder, setHolder]         = useState('');
  const [expiry, setExpiry]         = useState('');
  // ✅ CVV REMOVIDO - nunca deve ser armazenado em estado React
  const [brand, setBrand]           = useState('');

  const cvvLen = getCvvLength(brand);
  const bg     = CARD_COLORS[brand] || 'linear-gradient(135deg,#333,#555)';

  // Seleciona automaticamente o principal na carga
  useEffect(() => {
    if (savedCards?.length && !useNew) {
      const pref = savedCards.find(c => c.preferred) || savedCards[0];
      if (pref) doSelectSaved(pref);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedCards]);

  function doSelectSaved(cd) {
    setSelectedId(cd.id);
    setUseNew(false);
    setNumber('•••• •••• •••• ' + (cd.lastFourDigits || '????'));
    setHolder(cd.holderName || '');
    setExpiry(cd.expiryDate || '');
    // ✅ CVV não é armazenado
    const b = cd.brand || '';
    setBrand(b);
    onCardData({ brand: b, expiry: cd.expiryDate || '', savedCardId: cd.id });
  }

  function doUseNew() {
    setSelectedId(null);
    setUseNew(true);
    setNumber(''); setHolder(''); setExpiry(''); setBrand('');
    onCardData({ brand: '', expiry: '' });
  }

  function handleNumber(raw) {
    const masked = formatCardNumber(raw);
    setNumber(masked);
    const b = detectCardBrand(masked);
    setBrand(b);
    onCardData({ brand: b, expiry });
  }

  function handleExpiry(raw) {
    const val = formatExpiry(raw);
    setExpiry(val);
    onCardData({ brand, expiry: val, savedCardId: selectedId || undefined });
  }

  // ── Cartão salvo selecionado ──
  const isSaved = selectedId && !useNew;

  return (
    <div style={{ marginTop: '10px' }}>
      {/* Lista de cartões salvos */}
      {savedCards?.length > 0 && (
        <div style={{ marginBottom: '10px' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '6px' }}>Cartões salvos:</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {savedCards.map(cd => (
              <div key={cd.id} onClick={() => doSelectSaved(cd)}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', border: `1px solid ${selectedId === cd.id && !useNew ? 'var(--yellow)' : 'var(--border2)'}`, borderRadius: '8px', cursor: 'pointer', background: selectedId === cd.id && !useNew ? 'rgba(245,166,35,0.06)' : 'transparent' }}>
                <div style={{ width: '34px', height: '22px', background: CARD_COLORS[cd.brand] || '#555', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7px', fontWeight: 900, color: '#fff', flexShrink: 0 }}>{cd.brand || '?'}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 700 }}>•••• •••• •••• {cd.lastFourDigits || '????'}</div>
                  <div style={{ fontSize: '10px', color: 'var(--muted2)' }}>{cd.holderName}{cd.expiryDate ? ' · Val. ' + cd.expiryDate : ''}</div>
                </div>
                {cd.preferred && <div style={{ fontSize: '9px', color: 'var(--yellow)' }}>Principal</div>}
              </div>
            ))}
            <button onClick={doUseNew}
              style={{ fontSize: '11px', color: 'var(--yellow)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: '4px 0' }}>
              + Usar outro cartão
            </button>
          </div>
        </div>
      )}

      {/* Badge da bandeira + label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ width: '38px', height: '24px', background: bg, borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7px', fontWeight: 900, color: '#fff', flexShrink: 0 }}>{brand || '—'}</div>
        <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>{label}</span>
      </div>

      {/* Campos — se cartão salvo: só CVV; se novo: todos os campos */}
      {isSaved ? (
        <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '10px 12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '2px' }}>{number}</div>
          <div style={{ fontSize: '11px', color: 'var(--muted2)', marginBottom: '10px' }}>{holder} · Val. {expiry}</div>
          {/* ✅ CVV não é renderizado/armazenado - segurança */}
          <div style={{ fontSize: '11px', color: 'var(--muted)', fontStyle: 'italic' }}>CVV será solicitado durante o pagamento</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div className="input-group" style={{ gridColumn: '1/-1' }}>
            <label>Número do cartão</label>
            <input placeholder="0000 0000 0000 0000" value={number} onChange={e => handleNumber(e.target.value)} maxLength={19} />
          </div>
          <div className="input-group" style={{ gridColumn: '1/-1' }}>
            <label>Nome no cartão</label>
            <input placeholder="NOME SOBRENOME" value={holder} onChange={e => setHolder(e.target.value)} style={{ textTransform: 'uppercase' }} />
          </div>
          <div className="input-group">
            <label>Validade (MM/AA)</label>
            <input placeholder="12/28" value={expiry} onChange={e => handleExpiry(e.target.value)} maxLength={5} />
          </div>
          {/* ✅ CVV não é armazenado - será solicitado gateway tokenização no backend */}
          <div className="input-group" style={{ opacity: 0.5, pointerEvents: 'none' }}>
            <label>CVV (será solicitado ao processar)</label>
            <input type="password" placeholder={cvvLen === 4 ? '0000' : '000'} disabled />
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { currentUser, refreshUser }   = useAuth();
  const { appliedCoupon, setAppliedCoupon, currentPayTab, setCurrentPayTab, secondCardActive, setSecondCardActive, resetCheckout } = useCheckout();
  const navigate = useNavigate();

  const [addresses, setAddresses]         = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [newAddressMode, setNewAddressMode] = useState(false);
  const [savedCards, setSavedCards]       = useState([]);
  const [submitting, setSubmitting]       = useState(false);
  const [deliveryOptionId, setDeliveryOptionId] = useState('standard');

  const [card1, setCard1] = useState({ brand: '', expiry: '', savedCardId: null });
  const [card2, setCard2] = useState({ brand: '', expiry: '', savedCardId: null });
  const [firstCardAmount, setFirstCardAmount]   = useState('');
  const [secondCardAmount, setSecondCardAmount] = useState('');

  // Cupom
  const [couponCode, setCouponCode] = useState('');

  const selectedAddress  = addresses.find(a => a.id === selectedAddrId) || null;
  const selectedDelivery = DELIVERY_OPTIONS.find(o => o.id === deliveryOptionId) ?? DELIVERY_OPTIONS[1];
  const baseShipping     = calculateShippingByState(cartTotal, selectedAddress?.state);
  const shipping         = selectedDelivery.shipping ?? baseShipping;
  const discount   = appliedCoupon
    ? appliedCoupon.type === 'pct' ? cartTotal * appliedCoupon.disc : appliedCoupon.disc
    : 0;
  const orderTotal = Math.max(0, cartTotal - discount + shipping);
  const isExchangeFull = appliedCoupon?.couponType === 'EXCHANGE' && orderTotal <= 0;

  useEffect(() => {
    if (!currentUser?.id) return;
    listarEnderecos(currentUser.id)
      .then(data => { if (data?.length) { setAddresses(data); setSelectedAddrId(data[0].id); } })
      .catch(() => {});
    listarCartoes(currentUser.id)
      .then(data => { if (data?.length) setSavedCards(data); })
      .catch(() => {});
  }, [currentUser?.id]);

  useEffect(() => {
    if (!secondCardActive) setFirstCardAmount(orderTotal.toFixed(2));
  }, [orderTotal, secondCardActive]);

  function commitFirstCard(raw) {
    const total = Math.round(orderTotal * 100);
    const min = 1000;
    const max = total - min;
    let val = Math.round(parseFloat(raw || 0) * 100);
    if (val < min) val = min;
    if (val > max) val = max;
    const first = (val / 100).toFixed(2);
    const second = ((total - val) / 100).toFixed(2);
    setFirstCardAmount(first);
    setSecondCardAmount(second);
  }

  function commitSecondCard(raw) {
    const total = Math.round(orderTotal * 100);
    const min = 1000;
    const max = total - min;
    let val = Math.round(parseFloat(raw || 0) * 100);
    if (val < min) val = min;
    if (val > max) val = max;
    const second = (val / 100).toFixed(2);
    const first = ((total - val) / 100).toFixed(2);
    setSecondCardAmount(second);
    setFirstCardAmount(first);
  }

  useEffect(() => {
    if (currentPayTab === 'coupon') setCurrentPayTab('credit');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExchangeFull]);

  const handleNewAddressSaved = useCallback((saved) => {
    setAddresses(prev => [saved, ...prev.filter(a => a.id !== saved.id)]);
    setSelectedAddrId(saved.id);
    setNewAddressMode(false);
  }, []);

  async function applyCoupon() {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    try {
      const uid  = currentUser?.id || 0;
      const data = await validarCupom(code, uid);
      const disc = parseFloat(data.discount);
      const isPct = (data.discountType || '').toUpperCase().includes('PERC');
      setAppliedCoupon({ code, type: isPct ? 'pct' : 'val', disc: isPct ? disc / 100 : disc, remainingExchange: data.remainingExchange || 0, couponType: data.couponType || 'PROMOTIONAL' });
      toast.success(`Cupom ${code} aplicado!`);
    } catch {
      const local = COUPONS[code];
      if (local) {
        setAppliedCoupon({ code, ...local, remainingExchange: 0, couponType: code.includes('TROCA') ? 'EXCHANGE' : 'PROMOTIONAL' });
        toast.success(`Cupom ${code} aplicado!`);
      } else {
        toast.error('Cupom inválido ou expirado');
      }
    }
  }

  async function handleSubmit() {
    if (!cart.length) { toast.error('Carrinho vazio!'); return; }
    if (!currentUser?.id) { toast.error('Faça login para finalizar a compra'); navigate('/login'); return; }

    const hasExchangeCoupon = appliedCoupon?.couponType === 'EXCHANGE';
    if (orderTotal < 50 && !isExchangeFull && !hasExchangeCoupon) {
      toast.error(`Valor mínimo do pedido é R$50,00. Seu total: R$${orderTotal.toFixed(2).replace('.', ',')}`);
      return;
    }

    const deliveryAddressId = newAddressMode ? null : (selectedAddrId || null);
    if (!deliveryAddressId) { toast.error('Selecione um endereço de entrega'); return; }

    let paymentMethod = 'CREDIT_CARD';
    if (isExchangeFull)            paymentMethod = 'EXCHANGE_COUPON';
    if (currentPayTab === 'pix')    paymentMethod = 'PIX';
    if (currentPayTab === 'coupon') paymentMethod = 'EXCHANGE_COUPON';

    let cardBrand = null, secondCardBrand = null, firstCardAmt = null, secondCardAmt = null;

    if (paymentMethod === 'CREDIT_CARD') {
      if (orderTotal <= 0) {
        cardBrand = null;
        secondCardBrand = null;
        firstCardAmt = null;
        secondCardAmt = null;
      } else {
      cardBrand = card1.brand || null;
      if (!cardBrand) { toast.error('Selecione ou informe um cartão válido'); return; }
      if (!isValidExpiry(card1.expiry)) { toast.error('Validade do 1º cartão inválida'); return; }

      if (secondCardActive) {
        secondCardBrand = card2.brand || null;
        if (!secondCardBrand) { toast.error('Informe o 2º cartão'); return; }
        if (!isValidExpiry(card2.expiry)) { toast.error('Validade do 2º cartão inválida'); return; }

        const f = Math.round(parseFloat(firstCardAmount  || 0) * 100);
        const s = Math.round(parseFloat(secondCardAmount || 0) * 100);
        const t = Math.round(orderTotal * 100);
        if (f < 1000 || s < 1000) { toast.error('Cada cartão deve ter valor mínimo de R$10,00'); return; }
        if (f + s !== t) { toast.error('A soma dos cartões deve ser igual ao total'); return; }
        firstCardAmt  = parseFloat((f / 100).toFixed(2));
        secondCardAmt = parseFloat((s / 100).toFixed(2));
      } else {
        firstCardAmt = parseFloat(orderTotal.toFixed(2));
      }
      }
    }

    const payload = {
      items: cart.map(item => ({ bookId: item.id, title: item.title, quantity: item.qty, price: item.price })),
      couponCode:            appliedCoupon?.code || null,
      discountAmount:        discount > 0 ? parseFloat(discount.toFixed(2)) : null,
      deliveryAddressId,
      paymentMethod,
      cardBrand,
      firstCardAmount:       firstCardAmt,
      secondCardBrand,
      secondCardAmount:      secondCardAmt,
      shippingCost:          parseFloat(shipping.toFixed(2)),
      estimatedDeliveryDate: selectedDelivery.date,
    };

    setSubmitting(true);
    try {
      const response = await criarPedido(currentUser.id, payload);
      const orderId = response?.id || response?.orderId;

      try { await refreshUser(); } catch { /* ok */ }

      clearCart();
      resetCheckout();
      setSubmitting(false);

      // ✅ Redirecionar para página de confirmação com ID do pedido
      if (orderId) {
        toast.success('Pedido confirmado!');
        navigate(`/order/${orderId}`);
      } else {
        toast.success('Pedido confirmado! Verifique seu e-mail para detalhes.');
        navigate('/profile');
      }
    } catch (err) {
      setSubmitting(false);
      toast.error(err.message || 'Erro ao criar pedido. Verifique os dados e tente novamente.');
    }
  }

  if (!cart.length) return (
    <Layout>
      <div className="empty-state fade-in">
        <div className="empty-icon"><Icon id="cart" size={56} /></div>
        <div className="empty-title">Carrinho vazio</div>
        <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/catalog')}>
          <Icon id="book" size={14} /> Explorar Catálogo
        </button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="checkout-wrap fade-in">

        {/* ── Coluna Esquerda ── */}
        <div className="checkout-form">

          {/* Endereço */}
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px' }}>
            <div style={{ fontFamily: "'Bangers',cursive", fontSize: '16px', letterSpacing: '2px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Icon id="pin" size={15} style={{ color: 'var(--yellow)' }} /> ENDEREÇO DE ENTREGA
            </div>
            {addresses.length > 0 && !newAddressMode && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                {addresses.map((a, idx) => (
                  <div key={a.id} onClick={() => setSelectedAddrId(a.id)}
                    style={{ border: `${selectedAddrId === a.id ? '2px solid var(--yellow)' : '1px solid var(--border2)'}`, borderRadius: '8px', padding: '9px 13px', fontSize: '12px', cursor: 'pointer', background: selectedAddrId === a.id ? 'rgba(245,166,35,0.08)' : 'transparent', minWidth: '220px' }}>
                    <div style={{ fontWeight: 700, color: selectedAddrId === a.id ? 'var(--yellow)' : 'var(--text)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Icon id={idx === 0 ? 'home' : 'building'} size={12} /> {a.label || `Endereço ${idx + 1}`}
                    </div>
                    <div style={{ color: 'var(--muted2)', marginTop: '2px' }}>{a.street}, {a.number} {a.neighborhood ? `— ${a.neighborhood} · ` : '— '}{a.city}</div>
                  </div>
                ))}
              </div>
            )}
            {!newAddressMode
              ? <button onClick={() => setNewAddressMode(true)} style={{ fontSize: '12px', color: 'var(--yellow)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>+ Adicionar novo endereço</button>
              : <AddressForm userId={currentUser?.id} onSave={handleNewAddressSaved} onCancel={() => setNewAddressMode(false)} />
            }
          </div>

          {/* Prazo de Entrega */}
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px' }}>
            <div style={{ fontFamily: "'Bangers',cursive", fontSize: '16px', letterSpacing: '2px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Icon id="truck" size={15} style={{ color: 'var(--yellow)' }} /> PRAZO DE ENTREGA
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DELIVERY_OPTIONS.map(opt => {
                const active = deliveryOptionId === opt.id;
                const optShipping = opt.shipping ?? baseShipping;
                return (
                  <div key={opt.id} onClick={() => setDeliveryOptionId(opt.id)}
                    style={{ border: `${active ? '2px solid var(--yellow)' : '1px solid var(--border2)'}`, borderRadius: '10px', padding: '10px 14px', cursor: 'pointer', background: active ? 'rgba(245,166,35,0.07)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: `2px solid ${active ? 'var(--yellow)' : 'var(--border2)'}`, background: active ? 'var(--yellow)' : 'transparent', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: active ? 'var(--yellow)' : 'var(--text)' }}>{opt.label}</div>
                        <div style={{ fontSize: '11px', color: 'var(--muted2)' }}>Previsão: {opt.date}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: optShipping === 0 ? 'var(--green)' : 'var(--text)' }}>
                        {optShipping === 0 ? 'Grátis' : `R$${optShipping.toFixed(2).replace('.', ',')}`}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--muted)', background: 'var(--card2)', borderRadius: '4px', padding: '1px 5px', marginTop: '2px' }}>{opt.tag}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pagamento */}
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px' }}>
            <div style={{ fontFamily: "'Bangers',cursive", fontSize: '16px', letterSpacing: '2px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Icon id="card" size={15} style={{ color: 'var(--yellow)' }} /> PAGAMENTO
            </div>

            {isExchangeFull ? (
              <div style={{ background: 'rgba(78,204,163,0.1)', border: '1px solid rgba(78,204,163,0.3)', borderRadius: '10px', padding: '13px 15px', fontSize: '12px', color: 'var(--green)', display: 'flex', alignItems: 'center', gap: '9px' }}>
                <Icon id="check" size={16} />
                <span><strong>Pagamento coberto pelo cupom de troca.</strong> Nenhuma forma de pagamento adicional é necessária.</span>
              </div>
            ) : (
              <>
                {/* Tabs */}
                <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
                  {[['credit', 'credit-card', 'Cartão'], ['pix', 'zap', 'PIX']].map(([id, icon, lbl]) => (
                    <button key={id} className={`pay-tab${currentPayTab === id ? ' active' : ''}`} onClick={() => setCurrentPayTab(id)}>
                      <Icon id={icon} size={12} /> {lbl}
                    </button>
                  ))}
                </div>

                {/* Cartão de crédito */}
                {currentPayTab === 'credit' && (
                  <div>
                    {/* 1º Cartão */}
                    <div style={{ fontWeight: 700, fontSize: '12px', color: 'var(--muted)', marginBottom: '4px' }}>
                      {secondCardActive ? '1º CARTÃO' : 'CARTÃO DE CRÉDITO'}
                    </div>
                    <CardForm label="1º Cartão" savedCards={savedCards} onCardData={setCard1} />

                    {/* Divisão de valores quando 2 cartões */}
                    {secondCardActive && (
                      <>
                        <div className="input-group" style={{ marginTop: '10px' }}>
                          <label>Valor no 1º cartão (R$)</label>
                          <input
                            type="number" step="0.01"
                            min="10" max={(orderTotal - 10).toFixed(2)}
                            value={firstCardAmount}
                            onChange={e => setFirstCardAmount(e.target.value)}
                            onBlur={e => commitFirstCard(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && commitFirstCard(e.target.value)}
                            placeholder="0,00" />
                        </div>

                        {/* 2º Cartão */}
                        <div style={{ borderTop: '1px solid var(--border2)', paddingTop: '14px', marginTop: '14px' }}>
                          <div style={{ fontWeight: 700, fontSize: '12px', color: 'var(--muted)', marginBottom: '4px' }}>2º CARTÃO</div>
                          <CardForm label="2º Cartão" savedCards={savedCards} onCardData={setCard2} />
                          <div className="input-group" style={{ marginTop: '10px' }}>
                            <label>Valor no 2º cartão (R$)</label>
                            <input
                              type="number" step="0.01"
                              min="10" max={(orderTotal - 10).toFixed(2)}
                              value={secondCardAmount}
                              onChange={e => setSecondCardAmount(e.target.value)}
                              onBlur={e => commitSecondCard(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && commitSecondCard(e.target.value)}
                              placeholder="0,00" />
                          </div>
                        </div>
                        <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '10px' }}>
                          Soma deve ser exatamente R${orderTotal.toFixed(2).replace('.', ',')} · mínimo R$10,00 por cartão
                        </div>
                      </>
                    )}

                    <button
                      onClick={() => setSecondCardActive(v => !v)}
                      style={{ marginTop: '12px', fontSize: '11px', color: 'var(--yellow)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
                      {secondCardActive ? '− Remover 2º cartão' : '+ Dividir em 2 cartões'}
                    </button>
                  </div>
                )}

                {/* PIX */}
                {currentPayTab === 'pix' && (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div style={{ fontSize: '56px', marginBottom: '8px' }}>📱</div>
                    <div style={{ fontWeight: 700, marginBottom: '8px' }}>PIX — Pagamento instantâneo</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted2)', marginBottom: '12px' }}>Após confirmar o pedido, você receberá o código PIX por e-mail</div>
                    <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: '10px', padding: '12px', fontFamily: "'JetBrains Mono',monospace", fontSize: '11px', wordBreak: 'break-all', color: 'var(--muted)', marginBottom: '8px' }}>
                      00020126580014BR.GOV.BCB.PIX0136webshelf@pix.com.br5204000053039865802BR5925WEBSHELF LIVRARIA LTDA6009SAO PAULO62070503***6304ABCD
                    </div>
                    <button onClick={() => { navigator.clipboard?.copyText('00020126580014BR.GOV.BCB.PIX'); toast.success('Código PIX copiado!'); }}
                      style={{ fontSize: '11px', color: 'var(--yellow)', background: 'none', border: 'none', cursor: 'pointer' }}>
                      <Icon id="clipboard" size={11} /> Copiar código
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* ── Coluna Direita — Resumo ── */}
        <div className="cart-summary" style={{ position: 'sticky', top: '80px' }}>
          <div className="cs-title"><Icon id="clipboard" size={15} /> RESUMO DO PEDIDO</div>

          {/* Itens */}
          <div style={{ marginBottom: '12px' }}>
            {cart.slice(0, 3).map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                {item.cover
                  ? <img src={item.cover} alt={item.title} style={{ width: '32px', height: '40px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }} onError={e => { e.target.style.display = 'none'; }} />
                  : <div style={{ width: '32px', height: '40px', background: 'var(--card2)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon id="book" size={14} style={{ opacity: 0.3 }} /></div>
                }
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                  <div style={{ fontSize: '10px', color: 'var(--muted2)' }}>x{item.qty}</div>
                </div>
                <span style={{ fontWeight: 700, fontSize: '11.5px', flexShrink: 0 }}>R${(item.price * item.qty).toFixed(2).replace('.', ',')}</span>
              </div>
            ))}
            {cart.length > 3 && <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px' }}>...e mais {cart.length - 3} itens</div>}
          </div>

          {/* Totais */}
          <div className="cs-row"><span>Subtotal</span><span>R${cartTotal.toFixed(2).replace('.', ',')}</span></div>

          {/* Cupom — abaixo do subtotal */}
          <div className="coupon-wrap" style={{ margin: '8px 0' }}>
            <input className="coupon-input" placeholder="Código do cupom"
              value={couponCode}
              onChange={e => setCouponCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyCoupon()} />
            <button className="btn-coupon" onClick={applyCoupon}>Aplicar</button>
          </div>
          {appliedCoupon && (
            <div style={{ fontSize: '11px', color: 'var(--green)', marginBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
              <span><Icon id="check" size={11} /> Cupom {appliedCoupon.code}</span>
              <button style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '11px' }} onClick={() => { setAppliedCoupon(null); setCouponCode(''); }}>Remover</button>
            </div>
          )}

          {discount > 0 && (
            <div className="cs-row">
              <span style={{ color: 'var(--green)' }}>Desconto</span>
              <span style={{ color: 'var(--green)' }}>-R${discount.toFixed(2).replace('.', ',')}</span>
            </div>
          )}
          <div className="cs-row">
            <span>Frete <span style={{ fontSize: '10px', color: 'var(--muted)' }}>({selectedDelivery.label})</span></span>
            <span style={{ color: shipping === 0 ? 'var(--green)' : undefined }}>{shipping === 0 ? 'Grátis' : `R$${shipping.toFixed(2).replace('.', ',')}`}</span>
          </div>
          <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Icon id="calendar" size={10} /> Previsão: {selectedDelivery.date}
          </div>
          <div className="cs-row total"><span>Total</span><span className="cs-val">R${orderTotal.toFixed(2).replace('.', ',')}</span></div>

          <button className="btn-checkout" onClick={handleSubmit} disabled={submitting}>
            <Icon id="zap" size={14} /> {submitting ? 'PROCESSANDO...' : 'CONFIRMAR PEDIDO'}
          </button>
          <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px', padding: '10px' }} onClick={() => navigate('/cart')}>
            <Icon id="arrow-left" size={13} /> Voltar ao carrinho
          </button>

          {!currentUser && (
            <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--muted)', textAlign: 'center' }}>
              <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: 'var(--yellow)', cursor: 'pointer', fontWeight: 700 }}>Faça login</button>{' '}para salvar seu endereço e cartão
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
