class ArgParser {
    static parse(argv) {
      const args = argv.slice(2)
      if (!args.length) throw new Error('You need pass boxes count, path to Morty\'s implementation and morty\'s class name as command line arguments!')
      if (args.length < 2) throw new Error('You need pass boxes count, path to Morty\'s implementation and morty\'s class name as command line arguments!')
      const boxes = Number(args[0])
      if (!Number.isInteger(boxes) || boxes <= 2) throw new Error('Invalid box count. Must be an integer > 2. Example: 3');
      const modulePath = args[1]
      const className = args[2] || null
      return { boxes, modulePath, className }
    }
  }
  module.exports = ArgParser;