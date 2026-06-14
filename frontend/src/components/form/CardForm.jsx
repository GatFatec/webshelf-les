import { useState, useEffect } from 'react';
import Icon from '../components/ui/Icon';
import { detectCardBrand } from '../utils/validators';
import { formatCardNumber, formatExpiry, onlyDigits } from '../utils/format';
import toast from 'react-hot-toast';

const CARD_COLORS = {
  Visa: 'linear-gradient(135deg,#1a1f71,#0d47a1)',
  Mastercard: 'linear-gradient(135deg,#eb001b,#f79e1b)',
  Amex: 'linear-gradient(135deg,#007b5e,#00b09b)',
  Discover: 'linear-gradient(135deg,#e65c00,#f9d423)',
  JCB: 'linear-gradient(135deg,#11998e,#38ef7d)',
  Diners: 'linear-gradient(135deg,#1488cc,#2b32b2)',
};

function getCvvLength(brand) { return brand === 'Amex' ? 4 : 3; }

/**
 * Componente Card Form Reutilizável
 * @param {string} label - Rótulo para este cartão (ex: "1º Cartão")
 * @param {array} savedCards - Lista de cartões salvos
 * @param {function} onCardData - Callback com dados do cartão (brand, expiry, savedCardId)
 */
export default function CardForm({ label, savedCards, onCardData }) {
  const [selectedId, setSelectedId] = useState(null);
  const [useNew, setUseNew] = useState(false);
  const [number, setNumber] = useState('');
  const [holder, setHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [brand, setBrand] = useState('');

  const bg = CARD_COLORS[brand] || 'linear-gradient(135deg,#333,#555)';
  const isSaved = selectedId && !useNew;

  // Auto-seleciona cartão preferido na primeira carga
  useEffect(() => {
    if (savedCards?.length && !useNew) {
      const pref = savedCards.find(c => c.preferred) || savedCards[0];
      if (pref) doSelectSaved(pref);
    }
  }, [savedCards]);

  function doSelectSaved(cd) {
    setSelectedId(cd.id);
    setUseNew(false);
    setNumber('•••• •••• •••• ' + (cd.lastFourDigits || '????'));
    setHolder(cd.holderName || '');
    setExpiry(cd.expiryDate || '');
    const b = cd.brand || '';
    setBrand(b);
    onCardData({ brand: b, expiry: cd.expiryDate || '', savedCardId: cd.id });
  }

  function doUseNew() {
    setSelectedId(null);
    setUseNew(true);
    setNumber('');
    setHolder('');
    setExpiry('');
    setBrand('');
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

  if (!savedCards?.length && !useNew) {
    doUseNew();
  }

  return (
    <div style={{ marginTop: '10px' }}>
      {/* Cartões salvos */}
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

      {/* Badge da bandeira */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ width: '38px', height: '24px', background: bg, borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7px', fontWeight: 900, color: '#fff', flexShrink: 0 }}>{brand || '—'}</div>
        <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>{label}</span>
      </div>

      {/* Campos */}
      {isSaved ? (
        <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '10px 12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '2px' }}>{number}</div>
          <div style={{ fontSize: '11px', color: 'var(--muted2)', marginBottom: '10px' }}>{holder} · Val. {expiry}</div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', fontStyle: 'italic' }}>CVV será solicitado ao processar</div>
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
          <div className="input-group" style={{ opacity: 0.5, pointerEvents: 'none' }}>
            <label>CVV (ao processar)</label>
            <input type="password" placeholder={getCvvLength(brand) === 4 ? '0000' : '000'} disabled />
          </div>
        </div>
      )}
    </div>
  );
}
