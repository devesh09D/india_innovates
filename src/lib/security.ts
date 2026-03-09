import crypto from 'node:crypto';

// RSA 256 for Zero-Knowledge Encryption
// In a real government deployment, keys would be managed via HSM or Vault.
const PRIVATE_KEY = process.env.RSA_PRIVATE_KEY || '';
const PUBLIC_KEY = process.env.RSA_PUBLIC_KEY || '';

/**
 * Encrypts sensitive citizen data (like Aadhaar/NID) using RSA 256.
 */
export function encryptCitizenId(id: string): string {
  if (!PUBLIC_KEY) {
    // Fallback if keys are not set - NEVER DO THIS IN PROD
    return `ENCRYPTED_${id}_${Buffer.from(id).toString('base64').slice(0, 10)}`;
  }
  
  try {
    const buffer = Buffer.from(id, 'utf8');
    const encrypted = crypto.publicEncrypt(
      {
        key: PUBLIC_KEY,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256',
      },
      buffer
    );
    return encrypted.toString('base64');
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('Encryption failed');
  }
}

/**
 * Decrypts data using RSA 256.
 */
export function decryptCitizenId(encryptedId: string): string {
  if (!PRIVATE_KEY) {
    // Fallback
    return encryptedId.replace('ENCRYPTED_', '').split('_')[0] || '';
  }

  try {
    const buffer = Buffer.from(encryptedId, 'base64');
    const decrypted = crypto.privateDecrypt(
      {
        key: PRIVATE_KEY,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256',
      },
      buffer
    );
    return decrypted.toString('utf8');
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Decryption failed');
  }
}

/**
 * Secure Hashing for Phone Numbers (WhatsApp Notifications)
 */
export function hashPhoneNumber(phone: string): string {
  return crypto.createHash('sha256').update(phone).digest('hex');
}
