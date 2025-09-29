const ArgParser = require('./core/ArgParser');
const FairRandom = require('./core/FairRandom');
const MortyLoader = require('./core/MortyLoader');
const StatsCollector = require('./core/StatsCollector');
const Table = require('cli-table3');
const readlineSync = require('readline-sync');

function makeIO(mortyName) {
  return {
    prompt: (q) => readlineSync.question(q),
    printMorty: (line) => console.log(`${mortyName}: ${line}`)
  };
}

async function main() {
  try {
    const { boxes, modulePath, className } = ArgParser.parse(process.argv)
    const baseIO = { prompt: (q) => readlineSync.question(q), printMorty: (l) => console.log(`Morty: ${l}`) }
    const fairRandom = new FairRandom(baseIO)

    const Morty = MortyLoader.load(modulePath, className, { fairRandom, printMorty: baseIO.printMorty, prompt: baseIO.prompt })
    const mortyName = Morty.name || Morty.constructor?.name || 'Morty'

    const stats = new StatsCollector()

    baseIO.printMorty(`Oh geez, Rick, I'm gonna hide your portal gun in one of the ${boxes} boxes, okay?`)

    let play = true
    while (play) {
      const hideRes = await Morty.hidePortalGun(boxes)
      const gunIndex = hideRes.gunIndex

      let initialPick = null
      while (true) {
        const ans = baseIO.prompt(`Rick: What is your guess [0,${boxes})? `)
        const num = Number(ans)
        if (!Number.isInteger(num) || num < 0 || num >= boxes) {
          console.log('Please enter a valid integer index.')
          continue
        }
        initialPick = num; break
      }

      const leave = await Morty.leaveBoxes(initialPick, gunIndex, boxes)
      const remaining = leave.remaining
      baseIO.printMorty(`I'm keeping the box you chose (${initialPick}) and the box ${remaining.find(i=>i!==initialPick)}`)

      baseIO.printMorty(`You can switch your box (enter 0), or stick with it (enter 1).`)
      let choiceSwitch = null
      while (true) {
        const ans = baseIO.prompt('Your choice (0=switch, 1=stay): ')
        if (ans !== '0' && ans !== '1') { console.log('Enter 0 or 1'); continue; }
        choiceSwitch = ans === '0'; break
      }

      let finalPick = initialPick
      if (choiceSwitch) {
        finalPick = remaining.find(i => i !== initialPick)
      }

      fairRandom.revealAll()

      if (finalPick === gunIndex) {
        baseIO.printMorty('Aww man, you won, Rick!')
        stats.recordRound(choiceSwitch, true)
      } else {
        baseIO.printMorty('Aww man, you lost, Rick.')
        stats.recordRound(choiceSwitch, false)
      }

      const again = baseIO.prompt('D-do you wanna play another round (y/n)? ')
      if (!again || again.toLowerCase().startsWith('n')) play = false
    }

    const table = new Table({ head: ['Game results', 'Rick switched', 'Rick stayed'] })
    table.push([
      'Rounds', stats.roundsSwitched, stats.roundsStayed
    ]);
    table.push([
      'Wins', stats.winsSwitch, stats.winsStay
    ]);
    const est = stats.getEstimates();
    table.push([
      'P (estimate)', est.pSwitchEstimate !== null ? est.pSwitchEstimate.toFixed(3) : '?', est.pStayEstimate !== null ? est.pStayEstimate.toFixed(3) : '?'
    ]);

    const theo = Morty.theoreticalProbabilities(boxes) || { switch: '?', stay: '?' };
    table.push([
      'P (exact)', theo.switch.toFixed ? theo.switch.toFixed(3) : theo.switch, theo.stay.toFixed ? theo.stay.toFixed(3) : theo.stay
    ]);

    console.log('\nGAME STATS')
    console.log(table.toString())

  } catch (e) {
    console.error('Error:', e.message)
    process.exit(1)
  }
}

main();