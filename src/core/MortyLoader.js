const path = require('path')
class MortyLoader {
  static load(modulePath, className, gameIO) {
    let mod
    try {
      const resolved = path.resolve(modulePath)
      mod = require(resolved)
    } catch (e) {
      throw new Error(`Uhm, does this Morty even exist? Check your file path and class name`)
    }
    let MortyClass = null
    if (className) {
      MortyClass = mod[className] || mod.default || null
      if (!MortyClass) throw new Error(`Uhm, does this Morty even exist? Check your file path and class name`)
    } else {
      MortyClass = mod && (mod.default || mod) 
    }
    if (typeof MortyClass !== 'function') throw new Error(`You need pass boxes count, path to Morty's implementation and morty's class name as command line arguments!`)
    return new MortyClass(gameIO)
  }
}
module.exports = MortyLoader