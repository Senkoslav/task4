class StatsCollector {
    constructor() {
      this.roundsSwitched = 0
      this.roundsStayed = 0
      this.winsSwitch = 0
      this.winsStay = 0
    }
    recordRound(switched, won) {
      if (switched) {
        this.roundsSwitched++
        if (won) this.winsSwitch++
      } else {
        this.roundsStayed++
        if (won) this.winsStay++
      }
    }
    getEstimates() {
      return {
        pSwitchEstimate: this.roundsSwitched ? (this.winsSwitch / this.roundsSwitched) : null,
        pStayEstimate: this.roundsStayed ? (this.winsStay / this.roundsStayed) : null
      }
    }
  }
  
module.exports = StatsCollector;