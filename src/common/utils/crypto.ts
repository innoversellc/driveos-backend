import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

// La llave debe ser exactamente 32 bytes (256 bits) en formato hex
// Generar con: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
const ENCRYPTION_KEY = process.env.DB_ENCRYPTION_KEY;

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length !== 64) {
  throw new Error(
    'DB_ENCRYPTION_KEY debe ser exactamente 64 caracteres hex (32 bytes). ' +
    'Genera una con: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
  );
}

const KEY_BUFFER = Buffer.from(ENCRYPTION_KEY, 'hex');

/**
 * Encripta texto plano con AES-256-GCM.
 * Retorna string en formato: iv_hex:tag_hex:encrypted_hex
 *
 * Usar para guardar connection strings de Supabase en la master DB.
 */
export function encrypt(plainText: string): string {
  const iv = randomBytes(12); // 96 bits para GCM
  const cipher = createCipheriv('aes-256-gcm', KEY_BUFFER, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ]);

  const tag = cipher.getAuthTag(); // 128 bits de autenticación

  // Formato: iv:tag:encrypted (todo en hex separado por ":")
  return [
    iv.toString('hex'),
    tag.toString('hex'),
    encrypted.toString('hex'),
  ].join(':');
}

/**
 * Desencripta el string generado por encrypt().
 * Lanza error si el texto fue alterado (autenticación GCM).
 */
export function decrypt(encryptedText: string): string {
  const parts = encryptedText.split(':');

  if (parts.length !== 3) {
    throw new Error('Formato de encrypted string inválido. Esperado: iv:tag:encrypted');
  }

  const [ivHex, tagHex, encryptedHex] = parts;

  const iv = Buffer.from(ivHex, 'hex');
  const tag = Buffer.from(tagHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');

  const decipher = createDecipheriv('aes-256-gcm', KEY_BUFFER, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

/**
 * Hashea texto con SHA-256 (para índices o comparaciones seguras).
 * No es reversible — usar solo para lookup, no para guardar datos reales.
 */
export function hashForLookup(text: string): string {
  const { createHash } = require('crypto');
  return createHash('sha256').update(text).digest('hex');
}
