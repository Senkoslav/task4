class LazyMorty {
    constructor(gameIO) {
      this.io = gameIO
      this.name = 'LazyMorty'
    }
  
    async hidePortalGun(N) {
      const r = await this.io.fairRandom.request(N, 'Morty hide')
      return {gunIndex: r.final, reveal: r.reveal, record: r.record}
    }
  
    async leaveBoxes(initialPick, gunIndex, N) {
      const keep = [initialPick]
      if (initialPick !== gunIndex) keep.push(gunIndex)
      if (initialPick === gunIndex) {
        for (let i = 0; i < N; i++) {
          if (i !== initialPick) { keep.push(i); break; }
        }
      }
      const unique = Array.from(new Set(keep)).slice(0, 2)
      return {remaining: unique, reveal: null, record: null}
    }
  
    theoreticalProbabilities(N) {
      return {stay: 1 / N, switch: (N - 1) / N}
    }
  }
  
  module.exports.LazyMorty = LazyMorty;