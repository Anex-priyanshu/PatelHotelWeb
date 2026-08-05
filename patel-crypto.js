/**
 * Patel Hotel — End-to-End Cryptographic Engine (AES-256 CBC)
 * Interoperable with Android Native App (PatelCrypto.kt)
 */
const PatelCrypto = (function () {
  const SECRET_KEY = "PATEL_HOTEL_E2EE_SECURE_KEY_2026_PRO!"; // 32 bytes = 256 bits
  const IV = "PatelHotelIV2026!";                         // 16 bytes = 128 bits
  const ENC_PREFIX = "__enc__";

  function encrypt(plainText) {
    if (!plainText || typeof plainText !== 'string') return plainText;
    if (plainText.startsWith(ENC_PREFIX)) return plainText;
    try {
      if (typeof CryptoJS !== 'undefined') {
        const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);
        const iv = CryptoJS.enc.Utf8.parse(IV);
        const encrypted = CryptoJS.AES.encrypt(plainText, key, {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        });
        return ENC_PREFIX + encrypted.toString();
      }
    } catch (e) { }
    return plainText;
  }

  function decrypt(cipherText) {
    if (!cipherText || typeof cipherText !== 'string') return cipherText;
    const trimmed = cipherText.trim();
    if (!trimmed.startsWith(ENC_PREFIX)) return trimmed;
    try {
      const rawCipher = trimmed.substring(ENC_PREFIX.length);
      if (typeof CryptoJS !== 'undefined') {
        const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);
        const iv = CryptoJS.enc.Utf8.parse(IV);
        const decrypted = CryptoJS.AES.decrypt(rawCipher, key, {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        });
        const str = decrypted.toString(CryptoJS.enc.Utf8);
        return str || cipherText;
      }
    } catch (e) { }
    return cipherText;
  }

  return { encrypt, decrypt };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PatelCrypto;
}
