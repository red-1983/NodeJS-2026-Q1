import { Transform } from 'stream';

const filter = () => {
  const args = process.argv.slice(2);
  const patternIndex = args.indexOf('--pattern');
  let pattern = '';

  if (patternIndex !== -1 && args[patternIndex + 1]) {
    pattern = args[patternIndex + 1];
  }

  if (!pattern) {
    console.error('Error: --pattern argument is required.');
    process.exit(1);
  }

  let buffer = '';
  const filterTransform = new Transform({
    transform(chunk, encoding, callback) {
      const data = buffer + chunk.toString();
      const lines = data.split('\n');

      buffer = lines.pop();

      for (const line of lines) {
        if (line.includes(pattern)) {
          this.push(line + '\n');
        }
      }
      callback();
    },
    flush(callback) {
      if (buffer && buffer.includes(pattern)) {
        this.push(buffer);
      }
      callback();
    },
  });

  process.stdin.pipe(filterTransform).pipe(process.stdout);
};

filter();
