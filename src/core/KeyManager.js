const crypto = require('crypto')
class KeyManager {
  static generateKey(bytes = 32) {
    return crypto.randomBytes(bytes)
  }
  static generateKeyHex(bytes = 32) {
    return crypto.randomBytes(bytes).toString('hex')
  }
}

module.exports = KeyManager;
