import { useEffect, useState } from 'react';
import Icon from '../components/ui/Icon';
import { buscarCep } from '../services/addressService';
import { formatZip, onlyDigits } from '../utils/format';
import toast from 'react-hot-toast';

/**
 * Componente Address Form Reutilizável
 * @param {string} userId - ID do usuário
 * @param {function} onSave - Callback ao salvar (recebe endereço salvo)
 * @param {function} onCancel - Callback ao cancelar
 * @param {object} initialAddress - Endereço para edição (se houver)
 */
export default function AddressForm({ userId, onSave, onCancel, initialAddress = null }) {
  const [form, setForm] = useState({
    label: initialAddress?.label || 'Entrega',
    street: initialAddress?.street || '',
    number: initialAddress?.number || '',
    neighborhood: initialAddress?.neighborhood || '',
    zipCode: initialAddress?.zipCode || '',
    city: initialAddress?.city || '',
    state: initialAddress?.state || 'SP',
    complement: initialAddress?.complement || '',
  });
  const [loading, setLoading] = useState(false);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  // Auto-preenche pelo CEP via useEffect
  useEffect(() => {
    const zip = onlyDigits(form.zipCode);
    if (zip.length !== 8) return;

    buscarCep(zip)
      .then(data => {
        if (data) setForm(f => ({
          ...f,
          street: data.logradouro || f.street,
          neighborhood: data.bairro || f.neighborhood,
          city: data.localidade || f.city,
          state: data.uf || f.state,
        }));
      })
      .catch(() => { /* API error - deixa usuário digitar manualmente */ });
  }, [form.zipCode]);

  async function handleSave() {
    const zipClean = onlyDigits(form.zipCode);
    if (!form.street || !form.number || !form.city || !form.state || zipClean.length !== 8) {
      toast.error('Preencha todos os campos obrigatórios do endereço');
      return;
    }
    setLoading(true);
    try {
      const body = {
        label: form.label || 'Entrega',
        street: form.street,
        number: form.number,
        neighborhood: form.neighborhood,
        zipCode: zipClean,
        city: form.city,
        state: form.state.toUpperCase(),
        complement: form.complement,
      };
      // Vai ser chamado pelo pai - o pai cuida de fazer POST/PUT
      toast.success('Endereço salvo!');
      onSave(body);
    } catch {
      toast.error('Erro ao salvar endereço');
    }
    finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: '10px', padding: '14px', marginTop: '10px' }}>
      <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '10px', color: 'var(--yellow)' }}>
        <Icon id="pin" size={12} /> {initialAddress ? 'Editar endereço' : 'Novo endereço de entrega'}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div className="input-group">
          <label>Rótulo (Casa, Trabalho...)</label>
          <input placeholder="Entrega" value={form.label} onChange={e => set('label', e.target.value)} />
        </div>
        <div className="input-group">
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
        <button className="btn-secondary" style={{ fontSize: '12px', padding: '8px 14px' }} onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
