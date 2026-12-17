/**
 * Brazilian money helpers. Financial arithmetic stays in integer centavos.
 * API input accepts canonical decimal strings (1234.56) and pt-BR strings (1.234,56).
 */

/**
 * @param {string | number} value
 * @returns {bigint}
 */
export function toCentavos(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error('Valor monetário inválido.');
    value = value.toString();
  }
  const input = String(value).trim();
  let decimal = input;

  if (input.includes(',')) {
    const brazilian = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(input);
    if (!brazilian) throw new Error('Valor BRL inválido. Use, por exemplo, 1234,56 ou 1.234,56.');
    decimal = input.replace(/\./g, '').replace(',', '.');
  } else if (!/^\d+(?:\.\d{1,2})?$/.test(input)) {
    throw new Error('Valor BRL inválido. Use até duas casas decimais.');
  }

  const [whole = '0', fraction = ''] = decimal.split('.');
  const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  if (cents <= 0n) throw new Error('O valor deve ser maior que zero.');
  return cents;
}

/**
 * Formats integer centavos as canonical API decimal text, without a currency symbol.
 * @param {bigint | number | string} value
 * @returns {string}
 */
export function toReaisString(value) {
  const cents = BigInt(value);
  if (cents < 0n) throw new Error('Valor negativo não é permitido.');
  return `${cents / 100n}.${(cents % 100n).toString().padStart(2, '0')}`;
}

/**
 * Formats integer centavos for Brazilian Portuguese display.
 * @param {bigint | number | string} value
 * @returns {string}
 */
export function formatBRL(value) {
  const cents = BigInt(value);
  if (cents < 0n) throw new Error('Valor negativo não é permitido.');
  const whole = cents / 100n;
  const fraction = (cents % 100n).toString().padStart(2, '0');
  const formattedWhole = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(whole);
  return `R$\u00a0${formattedWhole},${fraction}`;
}

/**
 * Normalizes Brazilian phone input to national digits (DDD + number).
 * It does not validate ownership or deliver OTP.
 * @param {string | number} value
 * @returns {string}
 */
export function normalizeBrazilianPhone(value) {
  let digits = String(value ?? '').replace(/\D/g, '');
  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) digits = digits.slice(2);
  return digits;
}

/**
 * @param {string | number} value
 * @returns {boolean}
 */
export function isValidBrazilianPhone(value) {
  return /^[1-9]\d{9,10}$/.test(normalizeBrazilianPhone(value));
}
