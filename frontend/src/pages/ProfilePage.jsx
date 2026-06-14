import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useAuth } from '../contexts/AuthContext';
import { listarPedidosCliente, verificarPodeTrocar } from '../services/orderService';
import { listarEnderecos, adicionarEndereco, atualizarEndereco, removerEndereco, buscarCep } from '../services/addressService';
import { listarCartoes, adicionarCartao, atualizarCartao, removerCartao } from '../services/cardService';
import { listarTransacoes, atualizarCliente, atualizarMidiaPerfil } from '../services/authService';
import { listarCuponsCliente } from '../services/couponService';
import { mapOrderToUi } from '../utils/orderUtils';
import { DEMO_ORDERS, STATUS_LABELS, STATUS_CLASS } from '../data/coupons';
import { formatZip, formatPhone, onlyDigits } from '../utils/format';
import { isValidCPF, isValidPhone, validatePasswordRules, detectCardBrand } from '../utils/validators';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'orders',    icon: 'clipboard',   label: 'Pedidos' },
  { id: 'data',      icon: 'user',        label: 'Dados Pessoais' },
  { id: 'addresses', icon: 'pin',         label: 'Endereços' },
  { id: 'cards',     icon: 'credit-card', label: 'Cartões' },
  { id: 'coupons',   icon: 'tag',         label: 'Cupons' },
  { id: 'transactions', icon: 'dollar',   label: 'Transações' },
  { id: 'ranking',   icon: 'star',        label: 'Ranking' },
  { id: 'password',  icon: 'lock',        label: 'Senha' },
];

// ── Orders Tab ─────────────────────────────────────────────────
function OrdersTab({ userId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) { setOrders(DEMO_ORDERS); setLoading(false); return; }
    listarPedidosCliente(userId)
      .then(data => setOrders((data || []).map(mapOrderToUi)))
      .catch(() => setOrders(DEMO_ORDERS))
      .finally(() => setLoading(false));
  }, [userId]);

  async function handleReturn(orderId) {
    try {
      const rawId = orderId.replace('#WS-', '');
      const data = await verificarPodeTrocar(rawId);
      if (data?.canReturn) {
        navigate('/returns');
      } else {
        toast.error(data?.reason || 'Este pedido não pode ser trocado');
      }
    } catch {
      toast.error('Não foi possível verificar a troca');
    }
  }

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando pedidos...</div>;

  return (
    <>
      <div className="profile-card">
        <div className="profile-card-title"><Icon id="clipboard" size={15} /> Meus Pedidos</div>
        {orders.length === 0
          ? <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Você ainda não possui pedidos.</div>
          : orders.map(o => (
            <div key={o.id} className="order-row">
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '12.5px' }}>{o.id}</div>
                <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '1px' }}>{o.items}</div>
                <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Icon id="calendar" size={10} />{o.date}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div className={`order-status ${STATUS_CLASS[o.status] || STATUS_CLASS.processing}`}>{STATUS_LABELS[o.status] || STATUS_LABELS.processing}</div>
                <div style={{ fontFamily: "'Bangers',cursive", fontSize: '16px', color: 'var(--yellow)', marginTop: '4px' }}>R${Number(o.total || 0).toFixed(2).replace('.', ',')}</div>
                {o.status === 'delivered' && (
                  <button className="btn-sm" style={{ marginTop: '4px' }} onClick={() => handleReturn(o.id)}>
                    <Icon id="refresh" size={10} /> Trocar
                  </button>
                )}
              </div>
            </div>
          ))
        }
      </div>
      <div className="profile-card" style={{ padding: '13px 16px' }}>
        <div style={{ fontSize: '11px', color: 'var(--muted2)', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
          <Icon id="warn" size={12} style={{ color: 'var(--yellow)', flexShrink: 0, marginTop: '1px' }} />
          <span><strong style={{ color: 'var(--yellow)' }}>Política de Troca:</strong> Solicitações aceitas em até 7 dias corridos após o recebimento, produto lacrado e na embalagem original.</span>
        </div>
      </div>
    </>
  );
}

// ── Personal Data Tab ──────────────────────────────────────────
function DataTab({ currentUser, updateUser }) {
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [cpf, setCpf] = useState(currentUser?.cpf || '');
  const [phone, setPhone] = useState(() => {
    const ddd = currentUser?.phoneDdd || '';
    const num = currentUser?.phoneNumber || '';
    return ddd && num ? `(${ddd}) ${num}` : '';
  });
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!name || !email) { toast.error('Nome e e-mail são obrigatórios'); return; }
    const cpfClean = onlyDigits(cpf);
    if (cpfClean && !isValidCPF(cpfClean)) { toast.error('CPF inválido'); return; }
    if (phone && !isValidPhone(phone)) { toast.error('Telefone inválido'); return; }
    const phoneDigits = onlyDigits(phone);
    setLoading(true);
    try {
      const data = { name, email, cpf: cpfClean || undefined, phoneDdd: phoneDigits.slice(0, 2), phoneNumber: phoneDigits.slice(2) };
      await atualizarCliente(currentUser.id, data);
      updateUser({ name, email, cpf: cpfClean });
      toast.success('Dados atualizados!');
    } catch {
      toast.error('Erro ao atualizar dados');
    } finally { setLoading(false); }
  }

  return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="user" size={15} /> Dados Pessoais</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div className="input-group" style={{ gridColumn: '1/-1' }}>
          <label>Nome completo</label>
          <input value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="input-group" style={{ gridColumn: '1/-1' }}>
          <label>E-mail</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="input-group">
          <label>CPF</label>
          <input placeholder="000.000.000-00" value={cpf} onChange={e => setCpf(e.target.value)} maxLength={14} />
        </div>
        <div className="input-group">
          <label>Telefone</label>
          <input placeholder="(11) 99999-9999" value={phone} onChange={e => setPhone(formatPhone(e.target.value))} maxLength={15} />
        </div>
      </div>
      <button className="btn-primary" style={{ marginTop: '12px' }} onClick={handleSave} disabled={loading}>
        <Icon id="check" size={13} /> {loading ? 'Salvando...' : 'Salvar alterações'}
      </button>
    </div>
  );
}

// ── Addresses Tab ──────────────────────────────────────────────
function AddressesTab({ userId }) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null); // address object being edited
  const [form, setForm] = useState({ label: '', street: '', number: '', complement: '', neighborhood: '', zipCode: '', city: '', state: 'SP' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    try { setAddresses(await listarEnderecos(userId)); } catch { setAddresses([]); }
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  // Dispara busca do CEP automaticamente quando atingir 8 dígitos
  useEffect(() => {
    const zip = onlyDigits(form.zipCode);
    if (zip.length !== 8) return;
    buscarCep(zip).then(data => {
      if (data) setForm(f => ({
        ...f,
        street:       data.logradouro || f.street,
        complement:   data.complemento || f.complement,
        neighborhood: data.bairro     || f.neighborhood,
        city:         data.localidade || f.city,
        state:        data.uf         || f.state,
      }));
    }).catch(() => {});
  }, [form.zipCode]);

  function openAdd() { setEditing(null); setForm({ label: 'Casa', street: '', number: '', complement: '', neighborhood: '', zipCode: '', city: '', state: 'SP' }); setAdding(true); }
  function openEdit(a) { setEditing(a); setForm({ label: a.label || '', street: a.street || '', number: a.number || '', complement: a.complement || '', neighborhood: a.neighborhood || '', zipCode: formatZip(a.zipCode || ''), city: a.city || '', state: a.state || 'SP' }); setAdding(true); }

  async function handleSave() {
    const zipClean = onlyDigits(form.zipCode);
    if (!form.street || !form.number || !form.city || zipClean.length !== 8) { toast.error('Preencha todos os campos obrigatórios'); return; }
    setSaving(true);
    try {
      const body = { ...form, zipCode: zipClean, state: form.state.toUpperCase() };
      if (editing) {
        await atualizarEndereco(userId, editing.id, body);
        toast.success('Endereço atualizado!');
      } else {
        await adicionarEndereco(userId, body);
        toast.success('Endereço adicionado!');
      }
      setAdding(false);
      await load();
    } catch (e) { toast.error(e?.message || 'Erro ao salvar endereço'); } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Remover este endereço?')) return;
    try { await removerEndereco(userId, id); toast.success('Endereço removido'); await load(); }
    catch { toast.error('Erro ao remover'); }
  }

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;

  return (
    <>
      <div className="profile-card">
        <div className="profile-card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span><Icon id="pin" size={15} /> Endereços</span>
          <button className="btn-sm" onClick={openAdd}><Icon id="plus" size={10} /> Novo</button>
        </div>
        {addresses.length === 0
          ? <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Nenhum endereço cadastrado.</div>
          : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '10px' }}>
            {addresses.map((a, i) => (
              <div key={a.id} style={{ border: `1px solid ${i === 0 ? 'var(--yellow)' : 'var(--border2)'}`, borderRadius: '10px', padding: '14px', background: i === 0 ? 'rgba(245,166,35,0.04)' : 'transparent' }}>
                <div style={{ fontWeight: 700, fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px', color: i === 0 ? 'var(--yellow)' : 'var(--text)' }}>
                  <Icon id="pin" size={12} /> {a.label || 'Endereço'}
                  {i === 0 && <span style={{ fontSize: '9px', background: 'rgba(245,166,35,0.15)', padding: '2px 7px', borderRadius: '6px', marginLeft: 'auto' }}>Principal</span>}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--muted2)', marginTop: '6px', lineHeight: 1.7 }}>
                  {a.street}, {a.number}{a.complement ? ` - ${a.complement}` : ''}<br />{a.neighborhood}{a.neighborhood ? ' · ' : ''}{a.city} – {a.state}<br />CEP {formatZip(a.zipCode || '')}
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                  <button className="btn-sm warn" onClick={() => openEdit(a)}><Icon id="edit" size={10} /> Editar</button>
                  <button className="btn-sm danger" onClick={() => handleDelete(a.id)}><Icon id="trash" size={10} /> Remover</button>
                </div>
              </div>
            ))}
          </div>
        }
      </div>

      {adding && (
        <div className="profile-card">
          <div className="profile-card-title">{editing ? 'Editar Endereço' : 'Novo Endereço'}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="input-group"><label>Rótulo</label><input placeholder="Casa, Trabalho..." value={form.label} onChange={e => setF('label', e.target.value)} /></div>
            <div className="input-group"><label>CEP</label><input placeholder="00000-000" value={form.zipCode} onChange={e => setF('zipCode', formatZip(e.target.value))} maxLength={9} /></div>
            <div className="input-group" style={{ gridColumn: '1/-1' }}><label>Rua</label><input value={form.street} onChange={e => setF('street', e.target.value)} /></div>
            <div className="input-group"><label>Número</label><input value={form.number} onChange={e => setF('number', e.target.value)} /></div>
            <div className="input-group" style={{ gridColumn: '1/-1' }}><label>Complemento</label><input placeholder="Apto, sala, etc (opcional)" value={form.complement} onChange={e => setF('complement', e.target.value)} /></div>
            <div className="input-group"><label>Bairro</label><input value={form.neighborhood} onChange={e => setF('neighborhood', e.target.value)} /></div>
            <div className="input-group"><label>Cidade</label><input value={form.city} onChange={e => setF('city', e.target.value)} /></div>
            <div className="input-group"><label>UF</label><input value={form.state} onChange={e => setF('state', e.target.value)} maxLength={2} /></div>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            <button className="btn-primary" style={{ fontSize: '12px' }} onClick={handleSave} disabled={saving}><Icon id="check" size={12} /> {saving ? 'Salvando...' : 'Salvar'}</button>
            <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={() => setAdding(false)}>Cancelar</button>
          </div>
        </div>
      )}
    </>
  );
}

// ── Cards Tab ──────────────────────────────────────────────────
const CARD_COLORS = {
  Visa: 'linear-gradient(135deg,#1a1f71,#0d47a1)',
  Mastercard: 'linear-gradient(135deg,#eb001b,#f79e1b)',
  Amex: 'linear-gradient(135deg,#007b5e,#00b09b)',
  Discover: 'linear-gradient(135deg,#e65c00,#f9d423)',
  JCB: 'linear-gradient(135deg,#11998e,#38ef7d)',
  Diners: 'linear-gradient(135deg,#1488cc,#2b32b2)',
};

function formatExpiry(val) {
  const d = onlyDigits(val).slice(0, 4);
  if (d.length > 2) return d.slice(0, 2) + '/' + d.slice(2);
  return d;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
    reader.readAsDataURL(file);
  });
}

function CardsTab({ userId }) {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingCardId, setEditingCardId] = useState(null);
  const [form, setForm] = useState({ number: '', holderName: '', expiryDate: '', cvv: '' });
  const [preferred, setPreferred] = useState(false);
  const [saving, setSaving] = useState(false);
  const editingCard = cards.find(c => c.id === editingCardId) || null;
  const detectedBrand = detectCardBrand(form.number);
  const brand = detectedBrand || editingCard?.brand || '';
  const cvvLen = brand === 'Amex' ? 4 : 3;

  const load = useCallback(async () => {
    if (!userId) return;
    try { setCards(await listarCartoes(userId)); } catch { setCards([]); }
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function resetForm() {
    setForm({ number: '', holderName: '', expiryDate: '', cvv: '' });
    setPreferred(false);
    setEditingCardId(null);
  }

  function openAdd() {
    resetForm();
    setAdding(true);
  }

  function openEdit(cd) {
    setEditingCardId(cd.id);
    setForm({
      number: `0000 0000 0000 ${cd.lastFourDigits || ''}`,
      holderName: cd.holderName || '',
      expiryDate: cd.expiryDate || '',
      cvv: '',
    });
    setPreferred(!!cd.preferred);
    setAdding(true);
  }

  async function handleAdd() {
    const digits = onlyDigits(form.number);
    const minLen = brand === 'Amex' ? 15 : 16;
    if (digits.length < minLen) { toast.error('Número de cartão inválido'); return; }
    if (!brand) { toast.error('Bandeira não reconhecida. Use Visa, Mastercard, Amex, Discover, JCB ou Diners'); return; }
    if (!form.holderName.trim()) { toast.error('Informe o nome no cartão'); return; }
    if (!/^\d{2}\/\d{2,4}$/.test(form.expiryDate)) { toast.error('Validade inválida (MM/AA)'); return; }
    if (!form.cvv || form.cvv.length !== cvvLen) { toast.error(`CVV deve ter ${cvvLen} dígitos`); return; }
    setSaving(true);
    try {
      const body = {
        brand,
        lastFourDigits: digits.slice(-4),
        holderName: form.holderName.trim().toUpperCase(),
        expiryDate: form.expiryDate,
        cvv: form.cvv,
        preferred,
      };
      await adicionarCartao(userId, body);
      toast.success('Cartão adicionado!');
      setAdding(false);
      setForm({ number: '', holderName: '', expiryDate: '', cvv: '' });
      setPreferred(false);
      await load();
    } catch (e) { 
      const msg = e?.message || 'Erro ao adicionar cartão';
      toast.error(msg); 
    } finally { setSaving(false); }
  }

  async function handleEdit() {
    if (!editingCardId) return;

    const digits = onlyDigits(form.number);
    if (digits.length < 4) { toast.error('Número de cartão inválido'); return; }
    if (!brand) { toast.error('Bandeira não reconhecida. Use Visa, Mastercard, Amex, Discover, JCB ou Diners'); return; }
    if (!form.holderName.trim()) { toast.error('Informe o nome no cartão'); return; }
    if (!/^\d{2}\/\d{2,4}$/.test(form.expiryDate)) { toast.error('Validade inválida (MM/AA)'); return; }
    if (!form.cvv || form.cvv.length !== cvvLen) { toast.error(`CVV deve ter ${cvvLen} dígitos para confirmar a edição`); return; }

    setSaving(true);
    try {
      const body = {
        brand,
        lastFourDigits: digits.slice(-4),
        holderName: form.holderName.trim().toUpperCase(),
        expiryDate: form.expiryDate,
        cvv: form.cvv,
        preferred,
      };
      await atualizarCartao(userId, editingCardId, body);
      toast.success('Cartão atualizado!');
      setAdding(false);
      resetForm();
      await load();
    } catch (e) {
      const msg = e?.message || 'Erro ao atualizar cartão';
      toast.error(msg);
    } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Remover este cartão?')) return;
    try { await removerCartao(userId, id); toast.success('Cartão removido'); await load(); }
    catch { toast.error('Erro ao remover'); }
  }

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;

  return (
    <>
      <div className="profile-card">
        <div className="profile-card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span><Icon id="card" size={15} /> Cartões Salvos</span>
          <button className="btn-sm" onClick={openAdd}><Icon id="plus" size={10} /> Novo</button>
        </div>
        {cards.length === 0
          ? <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Nenhum cartão salvo.</div>
          : cards.map(cd => (
            <div key={cd.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', border: '1px solid var(--border2)', borderRadius: '10px', marginBottom: '8px' }}>
              <div style={{ width: '48px', height: '30px', background: CARD_COLORS[cd.brand] || '#333', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 900, color: '#fff', flexShrink: 0 }}>{cd.brand || 'CARD'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '13px' }}>•••• •••• •••• {cd.lastFourDigits}</div>
                <div style={{ fontSize: '11px', color: 'var(--muted2)' }}>{cd.holderName} · Val. {cd.expiryDate}</div>
              </div>
              {cd.preferred && <span style={{ fontSize: '9px', color: 'var(--yellow)' }}>Principal</span>}
              <button className="btn-sm warn" onClick={() => openEdit(cd)}><Icon id="edit" size={10} /></button>
              <button className="btn-sm danger" onClick={() => handleDelete(cd.id)}><Icon id="trash" size={10} /></button>
            </div>
          ))
        }
      </div>

      {adding && (
        <div className="profile-card">
          <div className="profile-card-title"><Icon id={editingCardId ? 'edit' : 'card'} size={15} /> {editingCardId ? 'Editar Cartão' : 'Novo Cartão'}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div style={{ width: '38px', height: '24px', background: CARD_COLORS[brand] || 'linear-gradient(135deg,#333,#555)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7px', fontWeight: 900, color: '#fff' }}>{brand || '—'}</div>
            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Bandeira detectada automaticamente</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="input-group" style={{ gridColumn: '1/-1' }}><label>Número</label><input placeholder="0000 0000 0000 0000" value={form.number} onChange={e => setF('number', e.target.value)} maxLength={19} /></div>
            <div className="input-group" style={{ gridColumn: '1/-1' }}><label>Nome no cartão</label><input placeholder="NOME SOBRENOME" value={form.holderName} onChange={e => setF('holderName', e.target.value)} style={{ textTransform: 'uppercase' }} /></div>
            <div className="input-group"><label>Validade (MM/AA)</label><input placeholder="12/28" value={form.expiryDate} onChange={e => setF('expiryDate', formatExpiry(e.target.value))} maxLength={5} /></div>
            <div className="input-group"><label>CVV</label><input placeholder={cvvLen === 4 ? '0000' : '000'} value={form.cvv} onChange={e => setF('cvv', onlyDigits(e.target.value).slice(0, cvvLen))} maxLength={cvvLen} type="password" /></div>
            <label style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', gridColumn: '1/-1' }}>
              <input type="checkbox" checked={preferred} onChange={e => setPreferred(e.target.checked)} />
              Definir como cartão principal
            </label>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            <button className="btn-primary" style={{ fontSize: '12px' }} onClick={editingCardId ? handleEdit : handleAdd} disabled={saving}><Icon id="check" size={12} /> {saving ? 'Salvando...' : (editingCardId ? 'Salvar edição' : 'Salvar')}</button>
            <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={() => { setAdding(false); resetForm(); }}>Cancelar</button>
          </div>
        </div>
      )}
    </>
  );
}

// ── Coupons Tab ────────────────────────────────────────────────
// ── Coupons Tab ────────────────────────────────────────────────
function CouponsTab({ userId }) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    listarCuponsCliente(userId)
      .then(data => {
        const formatted = (data || []).map(c => ({
          code: c.code,
          desc: c.description || (c.discountType === 'PERCENTAGE' ? `${c.discount}% off` : `R$${Number(c.discount || 0).toFixed(2)}`),
          exp: c.validTo ? new Date(c.validTo).toLocaleDateString('pt-BR') : 'Sem expiração',
          couponType: c.couponType || 'PROMOTIONAL'
        }));
        setCoupons(formatted);
      })
      .catch(() => setCoupons([]))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando cupons...</div>;

  if (!coupons?.length) return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="tag" size={15} /> Meus Cupons</div>
      <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Você não possui cupons disponíveis.</div>
    </div>
  );
  return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="tag" size={15} /> Meus Cupons</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {coupons.map(c => (
          <div key={c.code} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', border: '1px solid var(--border2)', borderRadius: '10px', background: 'var(--card2)' }}>
            <div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: '13px', color: 'var(--yellow)' }}>{c.code}</div>
              <div style={{ fontSize: '11px', color: 'var(--muted2)', marginTop: '2px' }}>{c.desc}</div>
              {c.exp && c.exp !== '—' && <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>Expira: {c.exp}</div>}
            </div>
            <div style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '6px', background: c.couponType === 'EXCHANGE' ? 'rgba(78,204,163,0.15)' : 'rgba(245,166,35,0.15)', color: c.couponType === 'EXCHANGE' ? 'var(--green)' : 'var(--yellow)', fontWeight: 700 }}>
              {c.couponType === 'EXCHANGE' ? 'Troca' : 'Promo'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Transactions Tab ───────────────────────────────────────────
function TransactionsTab({ userId }) {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    listarTransacoes(userId)
      .then(data => setTxns(data || []))
      .catch(() => setTxns([]))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;

  return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="dollar" size={15} /> Transações</div>
      {txns.length === 0
        ? <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Nenhuma transação encontrada.</div>
        : txns.map((t, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border2)' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '12px' }}>{t.description || t.type || 'Transação'}</div>
              <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{t.date || t.createdAt || '—'}</div>
            </div>
            <div style={{ fontWeight: 700, color: (t.amount || 0) >= 0 ? 'var(--green)' : 'var(--red)', fontSize: '13px' }}>
              {(t.amount || 0) >= 0 ? '+' : ''}R${Math.abs(t.amount || 0).toFixed(2).replace('.', ',')}
            </div>
          </div>
        ))
      }
    </div>
  );
}

// ── Ranking Tab ────────────────────────────────────────────────
const RANKS = [
  { id: 'Bronze',   min: 0,    color: '#cd7f32', desc: 'Iniciante', perks: 'Acesso ao catálogo completo' },
  { id: 'Silver',   min: 500,  color: '#c0c0c0', desc: 'Leitor frequente', perks: 'Frete reduzido · Promoções exclusivas' },
  { id: 'Gold',     min: 2000, color: '#ffd700', desc: 'Colecionador', perks: 'Frete fixo R$5 · 5% de cashback' },
  { id: 'Platinum', min: 5000, color: '#e5e4e2', desc: 'Mestre dos Quadrinhos', perks: 'Frete GRÁTIS · 10% de cashback · Acesso antecipado' },
];

function RankingTab({ currentUser }) {
  const rank = currentUser?.rank || 'Bronze';
  const balance = currentUser?.balance || 0;
  const rankData = RANKS.find(r => r.id === rank) || RANKS[0];
  const currentIdx = RANKS.findIndex(r => r.id === rank);
  const nextRank = RANKS[currentIdx + 1];

  return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="star" size={15} /> Programa de Fidelidade</div>
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <div style={{ fontSize: '48px', marginBottom: '4px' }}>
          {rank === 'Platinum' ? '👑' : rank === 'Gold' ? '🥇' : rank === 'Silver' ? '🥈' : '🥉'}
        </div>
        <div style={{ fontFamily: "'Bangers',cursive", fontSize: '28px', color: rankData.color, letterSpacing: '2px' }}>{rank}</div>
        <div style={{ fontSize: '12px', color: 'var(--muted2)', marginTop: '4px' }}>{rankData.desc}</div>
        <div style={{ fontSize: '13px', color: 'var(--yellow)', fontWeight: 700, marginTop: '8px' }}>
          Saldo: R${balance.toFixed(2).replace('.', ',')}
        </div>
      </div>
      <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: '10px', padding: '12px', marginBottom: '12px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', marginBottom: '6px' }}>BENEFÍCIOS ATUAIS</div>
        <div style={{ fontSize: '12px', color: 'var(--text)' }}>{rankData.perks}</div>
      </div>
      {RANKS.map((r, i) => (
        <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', borderRadius: '8px', background: r.id === rank ? 'rgba(245,166,35,0.08)' : 'transparent', border: `1px solid ${r.id === rank ? 'var(--yellow)' : 'transparent'}`, marginBottom: '4px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: r.color, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '12px', color: r.id === rank ? 'var(--yellow)' : 'var(--text)' }}>{r.id}</div>
            <div style={{ fontSize: '10px', color: 'var(--muted2)' }}>{r.perks}</div>
          </div>
          {r.id === rank && <span style={{ fontSize: '10px', color: 'var(--yellow)', fontWeight: 700 }}>Atual</span>}
          {nextRank && r.id === nextRank.id && <span style={{ fontSize: '10px', color: 'var(--muted)' }}>a partir de R${r.min}</span>}
        </div>
      ))}
    </div>
  );
}

// ── Password Tab ───────────────────────────────────────────────
function PasswordTab({ userId }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!current || !next) { toast.error('Preencha todos os campos'); return; }
    if (next !== confirm) { toast.error('As senhas não conferem'); return; }
    const pw = validatePasswordRules(next);
    if (!pw.ok) { toast.error('Senha inválida: ' + pw.errors.join(', ')); return; }
    setLoading(true);
    try {
      await atualizarCliente(userId, { currentPassword: current, password: next, confirmPassword: confirm });
      toast.success('Senha alterada com sucesso!');
      setCurrent(''); setNext(''); setConfirm('');
    } catch {
      toast.error('Erro ao alterar senha. Verifique a senha atual.');
    } finally { setLoading(false); }
  }

  return (
    <div className="profile-card">
      <div className="profile-card-title"><Icon id="lock" size={15} /> Alterar Senha</div>
      <div style={{ maxWidth: '360px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="input-group"><label>Senha atual</label><input type="password" value={current} onChange={e => setCurrent(e.target.value)} /></div>
        <div className="input-group">
          <label>Nova senha</label>
          <input type="password" placeholder="Mín. 8 chars, maiúsc., especial" value={next} onChange={e => setNext(e.target.value)} />
          <div className="pass-hint"><Icon id="lock" size={11} /> Mínimo 8 caracteres, maiúscula, minúscula e símbolo</div>
        </div>
        <div className="input-group"><label>Confirmar nova senha</label><input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} /></div>
        <button className="btn-primary" onClick={handleSave} disabled={loading}><Icon id="lock" size={13} /> {loading ? 'Salvando...' : 'Alterar Senha'}</button>
      </div>
    </div>
  );
}

// ── Main ProfilePage ───────────────────────────────────────────
export default function ProfilePage() {
  const { currentUser, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  const avatarPhoto = currentUser?.avatarPhoto || '';
  const profileBannerPhoto = currentUser?.profileBannerPhoto || '';

  async function handlePickAvatar(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type?.startsWith('image/')) {
      toast.error('Selecione um arquivo de imagem para a foto de perfil');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('A foto de perfil deve ter no máximo 2MB');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const updated = await atualizarMidiaPerfil(currentUser.id, {
        avatarPhoto: dataUrl,
        profileBannerPhoto,
      });
      updateUser({
        avatarPhoto: updated?.avatarPhoto || dataUrl,
        profileBannerPhoto: updated?.profileBannerPhoto || profileBannerPhoto,
      });
      toast.success('Foto de perfil atualizada!');
    } catch {
      toast.error('Não foi possível carregar a foto');
    }
  }

  async function handlePickBanner(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type?.startsWith('image/')) {
      toast.error('Selecione um arquivo de imagem para a capa');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('A imagem de fundo deve ter no máximo 3MB');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const updated = await atualizarMidiaPerfil(currentUser.id, {
        avatarPhoto,
        profileBannerPhoto: dataUrl,
      });
      updateUser({
        avatarPhoto: updated?.avatarPhoto || avatarPhoto,
        profileBannerPhoto: updated?.profileBannerPhoto || dataUrl,
      });
      toast.success('Foto de fundo atualizada!');
    } catch {
      toast.error('Não foi possível carregar a imagem de fundo');
    }
  }

  if (!currentUser) {
    return (
      <Layout>
        <div className="empty-state fade-in">
          <div className="empty-icon"><Icon id="user" size={56} /></div>
          <div className="empty-title">Acesso restrito</div>
          <div className="empty-sub">Faça login para acessar seu perfil</div>
          <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/login')}>
            <Icon id="lock" size={14} /> Fazer Login
          </button>
        </div>
      </Layout>
    );
  }

  const parts = (currentUser.name || '?').trim().split(' ');
  const initials = ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();

  function renderTab() {
    switch (activeTab) {
      case 'orders':       return <OrdersTab userId={currentUser.id} />;
      case 'data':         return <DataTab currentUser={currentUser} updateUser={updateUser} />;
      case 'addresses':    return <AddressesTab userId={currentUser.id} />;
      case 'cards':        return <CardsTab userId={currentUser.id} />;
      case 'coupons':      return <CouponsTab userId={currentUser.id} />;
      case 'transactions': return <TransactionsTab userId={currentUser.id} />;
      case 'ranking':      return <RankingTab currentUser={currentUser} />;
      case 'password':     return <PasswordTab userId={currentUser.id} />;
      default:             return null;
    }
  }

  return (
    <Layout>
      <div className="profile-wrap fade-in">
        {/* Sidebar */}
        <div className="profile-sidebar">
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePickAvatar}
          />
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePickBanner}
          />

          {/* Banner + Avatar */}
          <div className="profile-avatar">
            <div
              className="profile-avatar-banner"
              style={profileBannerPhoto ? {
                backgroundImage: `url(${profileBannerPhoto})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              } : undefined}
            >
              <button
                className="avatar-upload-banner"
                onClick={() => bannerInputRef.current?.click()}
                type="button"
              >
                <Icon id="edit" size={11} /> Capa
              </button>
            </div>
            <div className="profile-avatar-body">
              <div className="avatar-circle-wrap">
                <div className="avatar-circle" style={avatarPhoto ? {
                  backgroundImage: `url(${avatarPhoto})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                } : undefined}>
                  {!avatarPhoto ? (initials || '?') : null}
                </div>
                <button
                  className="avatar-upload-btn"
                  onClick={() => avatarInputRef.current?.click()}
                  type="button"
                >
                  <Icon id="edit" size={10} /> Foto
                </button>
              </div>
              <div className="avatar-name">{currentUser.name}</div>
              <div className="avatar-email">{currentUser.email}</div>
              <div className="avatar-badges">
                <span className="avatar-rank">
                  <Icon id="star" size={10} /> {currentUser.rank || 'Bronze'}
                </span>
                <span className="avatar-balance">
                  <Icon id="dollar" size={10} /> R${(currentUser.balance || 0).toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          </div>

          <div className="profile-divider" />

          {/* Menu */}
          <nav className="profile-menu">
            {TABS.map(t => (
              <button key={t.id} className={`pmenu-item${activeTab === t.id ? ' active' : ''}`} onClick={() => setActiveTab(t.id)}>
                <span className="pmenu-icon"><Icon id={t.icon} size={14} /></span>
                {t.label}
              </button>
            ))}
          </nav>

          <div className="profile-divider" style={{ margin: '4px 16px 8px' }} />

          <div style={{ padding: '0 10px 10px' }}>
            <button className="pmenu-item" style={{ color: 'var(--red)' }} onClick={logout}>
              <span className="pmenu-icon"><Icon id="logout" size={14} /></span>
              Sair da conta
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="profile-content">
          {renderTab()}
        </div>
      </div>
    </Layout>
  );
}
