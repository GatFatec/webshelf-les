import { useState } from 'react';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { FAQ_DATA } from '../data/coupons';

export default function FaqPage() {
  const [open, setOpen] = useState(null);
  return (
    <Layout>
      <div className="section fade-in" style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontFamily: "'Bangers',cursive", fontSize: '36px', letterSpacing: '3px', color: 'var(--yellow)' }}>DÚVIDAS FREQUENTES</div>
          <div style={{ fontSize: '13px', color: 'var(--muted2)', marginTop: '6px' }}>Encontre respostas rápidas sobre pedidos, trocas e produtos</div>
        </div>
        {FAQ_DATA.map((item, i) => (
          <div key={i} style={{ background: 'var(--card)', border: `1px solid ${open === i ? 'var(--yellow)' : 'var(--border)'}`, borderRadius: '12px', marginBottom: '10px', overflow: 'hidden', transition: 'border-color 0.2s' }}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 18px', background: 'none', border: 'none', color: 'var(--text)', fontSize: '13px', fontWeight: 700, textAlign: 'left', gap: '10px' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <Icon id="help" size={14} style={{ color: 'var(--yellow)', flexShrink: 0 }} />
                {item.q}
              </span>
              <Icon id={open === i ? 'arrow-left' : 'arrow-right'} size={13} style={{ flexShrink: 0, color: 'var(--muted)', transform: open === i ? 'rotate(90deg)' : 'rotate(-90deg)', transition: 'transform 0.2s' }} />
            </button>
            {open === i && (
              <div style={{ padding: '0 18px 15px 41px', fontSize: '13px', color: 'var(--muted2)', lineHeight: 1.7 }}>
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}
