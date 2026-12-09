export const required = (v) => (String(v ?? '').trim() ? null : 'Este campo es obligatorio');
export const email = (v) => (/^\S+@\S+\.\S+$/.test(String(v || '').trim()) ? null : 'Correo no válido');
export const minLength = (n) => (v) => (String(v || '').length >= n ? null : `Mínimo ${n} caracteres`);
export const positiveNumber = (v) => (Number(v) > 0 ? null : 'Escribe un número mayor que 0');
export const isValidRnc = (v) => /^(\d{9}|\d{11})$/.test(String(v || '').replace(/-/g, ''));
export const rnc = (v) => (!v || isValidRnc(v) ? null : 'RNC o cédula no válido (9 u 11 dígitos)');
export const sameAs = (getOther, msg = 'Los valores no coinciden') => (v, all) => (v === getOther(all) ? null : msg);

// fields: [{ key, rules: [fn(value, allValues)] }] -> { key: mensaje }
export function validate(fields, values) {
  const errors = {};
  for (const f of fields) {
    for (const rule of f.rules || []) {
      const msg = rule(values[f.key], values);
      if (msg) { errors[f.key] = msg; break; }
    }
  }
  return errors;
}
