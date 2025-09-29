const cryptoFR = require('crypto')
const KeyManager = require('./KeyManager')

class FairRandom {
  constructor(io) {
    this.io = io
    this.log = []
  }

  async request(range, label = 'value') {
    if (!Number.isInteger(range) || range <= 0) throw new Error('range must be positive integer')
    const key = KeyManager.generateKey(32)
    const mortyValue = cryptoFR.randomInt(0, range)
    let hmacHex
    try {
      const hmac = cryptoFR.createHmac('sha3-512', key)
      hmac.update(String(mortyValue))
      hmacHex = hmac.digest('hex').toUpperCase()
    } catch (e) {
      const hmac = cryptoFR.createHmac('sha256', key)
      hmac.update(String(mortyValue))
      hmacHex = hmac.digest('hex').toUpperCase()
      this.io.printMorty('WARNING: SHA3 not available in this Node.js runtime — used SHA256 as fallback. For full compliance use Node.js >=20.')
    }

    this.io.printMorty(`${label.toUpperCase()} HMAC=${hmacHex}`)

    let rickValue = null;
    while (true) {
      const answer = this.io.prompt(`Rick, enter your number [0,${range}): `)
      if (answer === null) throw new Error('Input cancelled')
      const num = Number(answer);
      if (!Number.isInteger(num) || num < 0 || num >= range) {
        this.io.printMorty(`Please enter an integer in [0,${range}).`)
        continue
      }
      rickValue = num
      break
    }

    const final = (mortyValue + rickValue) % range

    const rec = { label, range, mortyValue, rickValue, final, key, hmacHex }
    this.log.push(rec)

    return {
      final,
      reveal: () => {
        const keyHex = rec.key.toString('hex').toUpperCase()
        this.io.printMorty(`${label.toUpperCase()} Morty's value=${rec.mortyValue}`)
        this.io.printMorty(`${label.toUpperCase()} KEY=${keyHex}`)
        this.io.printMorty(`${label.toUpperCase()} Final=(${rec.mortyValue} + ${rec.rickValue}) % ${rec.range} = ${rec.final}`)
      },
      record: rec
    }
  }

  revealAll() {
    for (const r of this.log) {
      const keyHex = r.key.toString('hex').toUpperCase()
      this.io.printMorty(`REVEAL ${r.label}: morty=${r.mortyValue} rick=${r.rickValue} final=${r.final} KEY=${keyHex} HMAC=${r.hmacHex}`)
    }
  }
}

module.exports = FairRandom;