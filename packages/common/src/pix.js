import { normalizeCnpj } from './brazil.js';

/**
 * Builds a BR Code (Pix static QR payload) for a single checkout attempt.
 * The returned string can be rendered with the existing QR encoder.
 * Pix settlement is not observed by this helper; a merchant must reconcile the credit.
 */

/** @param {string} id @param {string} value @returns {string} */
function emvField(id, value) {
  const length = Buffer.byteLength(value, 'utf8');
  if (!/^\d{2}$/.test(id) || length > 99) {
    throw new Error('Invalid BR Code field.');
  }
  return `${id}${String(length).padStart(2, '0')}${value}`;
}

/** @param {string} input @param {number} maxLength @param {string} label @returns {string} */
function normalizeDisplayText(input, maxLength, label) {
  const value = String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
  if (!value || value.length > maxLength) {
    throw new Error(`${label} must contain 1 to ${maxLength} ASCII characters.`);
  }
  return value;
}

/** @param {string} input @returns {string} */
function normalizePixKey(input) {
  const key = String(input || '').trim();
  if (!key || Buffer.byteLength(key, 'utf8') > 77 || /[\u0000-\u001F\u007F]/.test(key)) {
    throw new Error('A valid Pix key of up to 77 bytes is required.');
  }
  return key;
}

/** CRC-16/CCITT-FALSE used by BR Code. @param {string} input @returns {string} */
export function calculatePixCrc16(input) {
  let crc = 0xffff;
  for (const byte of Buffer.from(input, 'utf8')) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * @param {{
 *   pixKey: string,
 *   amountCents: bigint | number | string,
 *   merchantName: string,
 *   merchantCity: string,
 *   txid: string
 * }} options
 * @returns {string}
 */
export function buildPixStaticQrPayload(options) {
  if (!options || typeof options !== 'object') throw new Error('Pix charge details are required.');
  const pixKey = normalizePixKey(options.pixKey);
  const cents = BigInt(options.amountCents);
  if (cents <= 0n) throw new Error('Pix amount must be greater than zero.');
  const amount = `${cents / 100n}.${(cents % 100n).toString().padStart(2, '0')}`;
  const merchantName = normalizeDisplayText(options.merchantName, 25, 'Merchant name');
  const merchantCity = normalizeDisplayText(options.merchantCity, 15, 'Merchant city');
  const txid = String(options.txid || '').trim();
  if (!/^[A-Za-z0-9]{1,25}$/.test(txid)) {
    throw new Error('Pix txid must contain 1 to 25 ASCII letters or digits.');
  }

  const merchantAccount = emvField('00', 'br.gov.bcb.pix') + emvField('01', pixKey);
  const additionalData = emvField('05', txid);
  const fields = [
    emvField('00', '01'),
    emvField('01', '12'),
    emvField('26', merchantAccount),
    emvField('52', '0000'),
    emvField('53', '986'),
    emvField('54', amount),
    emvField('58', 'BR'),
    emvField('59', merchantName),
    emvField('60', merchantCity),
    emvField('62', additionalData),
    '6304'
  ].join('');

  return fields + calculatePixCrc16(fields);
}

/**
 * Builds the Ilustre receiver's Pix payload using its CNPJ as the Pix key.
 * The CNPJ and the merchant account name/city must come from trusted server configuration.
 * @param {{
 *   cnpj: string,
 *   amountCents: bigint | number | string,
 *   merchantName: string,
 *   merchantCity: string,
 *   txid: string
 * }} options
 * @returns {string}
 */
export function buildIlustrePixStaticQrPayload(options) {
  if (!options || typeof options !== 'object') throw new Error('Pix charge details are required.');
  return buildPixStaticQrPayload({
    ...options,
    pixKey: normalizeCnpj(options.cnpj)
  });
}
