export function isValidCPF(cpf) {
  const c = (cpf || '').replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(c[i]) * (10 - i);
  let r = (sum * 10) % 11;
  if (r === 10 || r === 11) r = 0;
  if (r !== parseInt(c[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(c[i]) * (11 - i);
  r = (sum * 10) % 11;
  if (r === 10 || r === 11) r = 0;
  return r === parseInt(c[10]);
}

export function isValidPhone(phone) {
  const d = (phone || '').replace(/\D/g, '');
  return d.length >= 10 && d.length <= 11;
}

export function validatePasswordRules(pass) {
  const errors = [];
  if ((pass || '').length < 8) errors.push('mínimo 8 caracteres');
  if (!/[A-Z]/.test(pass)) errors.push('uma letra maiúscula');
  if (!/[a-z]/.test(pass)) errors.push('uma letra minúscula');
  if (!/[^A-Za-z0-9]/.test(pass)) errors.push('um símbolo especial');
  return { ok: errors.length === 0, errors };
}

export function detectCardBrand(number) {
  const n = (number || '').replace(/\D/g, '');
  if (/^4/.test(n)) return 'Visa';
  if (/^5[1-5]/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  if (/^6(?:011|5)/.test(n)) return 'Discover';
  if (/^(?:2131|1800|35)/.test(n)) return 'JCB';
  if (/^3(?:0[0-5]|[68])/.test(n)) return 'Diners';
  return '';
}

export function normalizeText(str) {
  return (str || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}
