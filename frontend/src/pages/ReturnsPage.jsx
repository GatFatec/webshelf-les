import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useAuth } from '../contexts/AuthContext';
import { listarPedidosCliente, verificarPodeTrocar } from '../services/orderService';
import { criarDevolucao, listarDevolucoes } from '../services/returnsService';
import toast from 'react-hot-toast';

const RT_STATUS = {
  approved:  { label: 'Aprovado',     cls: 's-approved' },
  pending:   { label: 'Pendente',     cls: 's-processing' },
  refunded:  { label: 'Reembolsado',  cls: 's-delivered' },
  rejected:  { label: 'Recusado',     cls: 's-exchange' },
  in_review: { label: 'Em análise',   cls: 's-transit' },
};

const DEMO_ORDERS = [
  { id: '#WS-4821', date: '15/01/2025', items: 'Amazing Spider-Man #47, One Piece Vol.105', total: 'R$77,80' },
  { id: '#WS-4756', date: '28/12/2024', items: 'Berserk Vol.41',                            total: 'R$58,90' },
  { id: '#WS-4802', date: '10/01/2025', items: 'Chainsaw Man Vol.15, Demon Slayer Vol.23',  total: 'R$61,80' },
];

const REASONS = [
  'Produto com defeito de fabricação',
  'Produto diferente do anunciado',
  'Embalagem violada / danificada',
  'Páginas rasgadas ou com defeito',
  'Arrependimento de compra',
  'Produto errado enviado',
  'Outro',
];

function NewRequestTab({ userId, onSuccess }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [type, setType] = useState('exchange');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const REASONS = [
    'Produto com defeito de fabricação',
    'Produto diferente do anunciado',
    'Embalagem violada / danificada',
    'Páginas rasgadas ou com defeito',
    'Arrependimento de compra',
    'Produto errado enviado',
    'Outro',
  ];

  // Carregar pedidos elegíveis para devolução
  useEffect(() => {
    listarPedidosCliente(userId)
      .then(orders => setOrders(orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [userId]);

  async function handleSubmit() {
    if (!selectedOrder) { toast.error('Selecione o pedido'); return; }
    if (!reason) { toast.error('Informe o motivo'); return; }
    if (reason === 'Outro' && !customReason.trim()) { toast.error('Descreva o motivo'); return; }

    setSubmitting(true);
    try {
      await criarDevolucao(userId, {
        orderId: selectedOrder,
        type: type === 'exchange' ? 'EXCHANGE' : 'REFUND',
        reason: reason === 'Outro' ? customReason : reason,
      });
      toast.success('Solicitação enviada com sucesso! Você receberá um e-mail de confirmação.');
      setSelectedOrder(null);
      setType('exchange');
      setReason('');
      setCustomReason('');
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.message || 'Erro ao enviar solicitação');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando pedidos...</div>;
  }

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      {/* Step 1: Order */}
      <div className="profile-card">
        <div className="profile-card-title"><Icon id="clipboard" size={15} /> 1. Selecione o Pedido</div>
        {orders.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Nenhum pedido elegível para devolução.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {orders.map(o => (
              <label key={o.id}
                onClick={() => setSelectedOrder(o.id)}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px', border: `1px solid ${selectedOrder === o.id ? 'var(--yellow)' : 'var(--border2)'}`, borderRadius: '9px', cursor: 'pointer', background: selectedOrder === o.id ? 'rgba(245,166,35,0.06)' : 'transparent', transition: 'all 0.15s' }}>
                <input type="radio" name="returnOrder" checked={selectedOrder === o.id} onChange={() => setSelectedOrder(o.id)} style={{ accentColor: 'var(--yellow)', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '12.5px' }}>#WS-{String(o.id).padStart(4, '0')}</div>
                  <div style={{ fontSize: '11px', color: 'var(--muted2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {o.items?.map(it => it.title).join(', ') || 'Itens do pedido'}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '1px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Icon id="calendar" size={10} />{o.createdAt ? new Date(o.createdAt).toLocaleDateString('pt-BR') : 'Data desconhecida'}
                  </div>
                </div>
                <div style={{ fontFamily: "'Bangers',cursive", fontSize: '16px', color: 'var(--yellow)' }}>
                  R${(o.total || 0).toFixed(2).replace('.', ',')}
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Step 2: Type & Reason */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
        <div className="profile-card">
          <div className="profile-card-title"><Icon id="help" size={15} /> 2. Tipo e Motivo</div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            {[['exchange', 'refresh', 'Troca', 'Substituição', 'var(--yellow)'], ['refund', 'dollar', 'Devolução', 'Reembolso', 'var(--blue)']].map(([id, icon, label, sub, color]) => (
              <div key={id} onClick={() => setType(id)}
                style={{ flex: 1, border: `1px solid ${type === id ? color : 'var(--border2)'}`, borderRadius: '8px', padding: '10px', cursor: 'pointer', textAlign: 'center', background: type === id ? `rgba(${id === 'exchange' ? '245,166,35' : '59,130,246'},0.07)` : 'transparent', transition: 'all 0.15s' }}>
                <Icon id={icon} size={16} style={{ color }} />
                <div style={{ fontSize: '11px', fontWeight: 700, marginTop: '4px' }}>{label}</div>
                <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{sub}</div>
              </div>
            ))}
          </div>
          <div className="input-group">
            <label>Motivo</label>
            <select value={reason} onChange={e => setReason(e.target.value)} className="form-select">
              <option value="">Selecione o motivo</option>
              {REASONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {reason === 'Outro' && (
            <div className="input-group" style={{ marginTop: '8px' }}>
              <label>Descreva o motivo</label>
              <textarea value={customReason} onChange={e => setCustomReason(e.target.value)} rows={3} style={{ background: 'var(--input)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '8px 10px', color: 'var(--text)', fontSize: '12px', resize: 'vertical', width: '100%', boxSizing: 'border-box' }} />
            </div>
          )}
        </div>

        {/* Step 3: Info */}
        <div className="profile-card">
          <div className="profile-card-title"><Icon id="warn" size={15} /> 3. Informações Importantes</div>
          <ul style={{ fontSize: '12px', color: 'var(--muted2)', lineHeight: 2, paddingLeft: '16px', margin: 0 }}>
            <li>Prazo máximo: <strong style={{ color: 'var(--yellow)' }}>7 dias</strong> após o recebimento</li>
            <li>Produto deve estar <strong style={{ color: 'var(--yellow)' }}>lacrado</strong></li>
            <li>Na <strong style={{ color: 'var(--yellow)' }}>embalagem original</strong></li>
            <li>Troca: você recebe o mesmo produto novo</li>
            <li>Devolução: crédito na conta WebShelf</li>
            <li>Análise em até <strong style={{ color: 'var(--yellow)' }}>3 dias úteis</strong></li>
          </ul>
          <button className="btn-primary" style={{ width: '100%', marginTop: '16px', justifyContent: 'center' }} onClick={handleSubmit} disabled={submitting}>
            <Icon id="send" size={13} /> {submitting ? 'Enviando...' : 'Enviar Solicitação'}
          </button>
        </div>
      </div>
    </div>
  );
}

function HistoryTab({ userId }) {
  const [returns_, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listarDevolucoes(userId)
      .then(data => setReturns(data || []))
      .catch(() => setReturns([]))
      .finally(() => setLoading(false));
  }, [userId]);

  const RT_STATUS = {
    pending: { label: 'Pendente', cls: 's-processing' },
    in_review: { label: 'Em análise', cls: 's-transit' },
    approved: { label: 'Aprovado', cls: 's-approved' },
    refunded: { label: 'Reembolsado', cls: 's-delivered' },
    rejected: { label: 'Recusado', cls: 's-exchange' },
  };

  if (loading) {
    return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;
  }

  return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="clipboard" size={15} /> Minhas Solicitações</div>
      {returns_.length === 0
        ? <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Nenhuma solicitação encontrada.</div>
        : returns_.map(r => (
          <div key={r.id} className="order-row">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '12.5px' }}>{r.id || 'RT-' + r.orderId}</div>
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '1px' }}>{r.reason}</div>
              <div style={{ fontSize: '11px', color: 'var(--muted2)' }}>
                Pedido: #{String(r.orderId).padStart(4, '0')} · {r.type === 'EXCHANGE' ? 'Troca' : 'Devolução'}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Icon id="calendar" size={10} />{r.createdAt ? new Date(r.createdAt).toLocaleDateString('pt-BR') : '—'}
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div className={`order-status ${RT_STATUS[r.status?.toLowerCase()]?.cls || ''}`}>
                {RT_STATUS[r.status?.toLowerCase()]?.label || r.status || 'Pendente'}
              </div>
              <div style={{ fontSize: '11px', marginTop: '4px' }}>
                <span style={{ padding: '2px 7px', borderRadius: '5px', fontSize: '10px', background: r.type === 'EXCHANGE' ? 'rgba(245,166,35,0.12)' : 'rgba(59,130,246,0.12)', color: r.type === 'EXCHANGE' ? 'var(--yellow)' : 'var(--blue)', fontWeight: 700 }}>
                  {r.type === 'EXCHANGE' ? 'Troca' : 'Devolução'}
                </span>
              </div>
            </div>
          </div>
        ))
      }
    </div>
  );
}

function PolicyTab() {
  return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="file" size={15} /> Política de Trocas e Devoluções</div>
      <div style={{ fontSize: '12px', color: 'var(--muted2)', lineHeight: 1.8 }}>
        <p><strong style={{ color: 'var(--yellow)' }}>Prazo</strong><br />Solicitações aceitas em até 7 dias corridos após o recebimento do produto (RF0071).</p>
        <p><strong style={{ color: 'var(--yellow)' }}>Condições</strong></p>
        <ul style={{ paddingLeft: '16px' }}>
          <li>Produto deve estar lacrado e sem sinais de uso</li>
          <li>Embalagem original preservada</li>
          <li>Nota fiscal ou comprovante de compra</li>
        </ul>
        <p><strong style={{ color: 'var(--yellow)' }}>Troca</strong><br />O produto será substituído por um novo exemplar do mesmo título. O envio de retorno é custeado pela WebShelf nos casos de defeito ou erro nosso.</p>
        <p><strong style={{ color: 'var(--yellow)' }}>Devolução</strong><br />O valor será creditado em saldo na sua conta WebShelf em até 3 dias úteis após a aprovação da solicitação.</p>
        <p><strong style={{ color: 'var(--yellow)' }}>Casos não aceitos</strong></p>
        <ul style={{ paddingLeft: '16px' }}>
          <li>Produto com sinais de uso ou sem embalagem</li>
          <li>Solicitação após 7 dias do recebimento</li>
          <li>Danos causados pelo cliente</li>
        </ul>
        <p style={{ color: 'var(--muted)', fontSize: '11px' }}>Dúvidas? Acesse nosso chat de suporte ou a seção de <a href="/faq" style={{ color: 'var(--yellow)' }}>Perguntas Frequentes</a>.</p>
      </div>
    </div>
  );
}

export default function ReturnsPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('new');

  if (!currentUser) {
    return (
      <Layout>
        <div className="empty-state fade-in">
          <div className="empty-icon"><Icon id="refresh" size={56} /></div>
          <div className="empty-title">Acesso restrito</div>
          <div className="empty-sub">Faça login para solicitar trocas ou devoluções</div>
          <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/login')}>
            <Icon id="lock" size={14} /> Fazer Login
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="section fade-in" style={{ maxWidth: '860px', margin: '0 auto' }}>
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontFamily: "'Bangers',cursive", fontSize: '32px', letterSpacing: '3px', color: 'var(--yellow)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Icon id="refresh" size={28} /> TROCA & DEVOLUÇÃO
          </div>
          <div style={{ fontSize: '13px', color: 'var(--muted2)', marginTop: '6px' }}>Solicitações aceitas em até 7 dias corridos após o recebimento (RF0071)</div>
        </div>

        <div style={{ display: 'flex', gap: 0, background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '3px', marginBottom: '22px', width: 'fit-content' }}>
          {[['new', 'plus', 'Nova Solicitação'], ['history', 'clipboard', 'Minhas Solicitações'], ['policy', 'file', 'Política']].map(([id, icon, label]) => (
            <button key={id} className={`pay-tab${tab === id ? ' active' : ''}`} onClick={() => setTab(id)} style={{ minWidth: '140px' }}>
              <Icon id={icon} size={13} /> {label}
            </button>
          ))}
        </div>

        {tab === 'new'     && <NewRequestTab userId={currentUser.id} onSuccess={() => setTab('history')} />}
        {tab === 'history' && <HistoryTab userId={currentUser.id} />}
        {tab === 'policy'  && <PolicyTab />}
      </div>
    </Layout>
  );
}
