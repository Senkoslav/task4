class ClassicMorty {
    constructor(gameIO) {
      this.io = gameIO
      this.name = 'ClassicMorty'
    }
  
    async hidePortalGun(N) {
      const r = await this.io.fairRandom.request(N, 'Morty hide')
      return {gunIndex: r.final, reveal: r.reveal, record: r.record}
    }

    async leaveBoxes(initialPick, gunIndex, N) {

      const r = await this.io.fairRandom.request(N - 1, 'Morty leave')

      if (r && r.record) {
        const mv = r.record.mortyValue
        const rv = r.record.rickValue
        const rg = r.record.range
        const fn = r.record.final
        this.io.printMorty(`Uh, okay, the 2nd fair number is (${mv} + ${rv}) % ${rg} = ${fn}`)
      }

      if (initialPick === gunIndex) {

        const others = [];
        for (let i = 0; i < N; i++) if (i !== initialPick) others.push(i)
        const otherBox = others[r.final]
        return {remaining: [initialPick, otherBox], reveal: r.reveal, record: r.record}
      } else {
        return {remaining: [initialPick, gunIndex], reveal: r.reveal, record: r.record}
      }
    }
  
    theoreticalProbabilities(N) {
      return {stay: 1 / N, switch: (N - 1) / N}
    }
  }
  
  module.exports.ClassicMorty = ClassicMorty;