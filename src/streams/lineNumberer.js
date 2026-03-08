import { Transform } from 'stream';

const lineNumberer = () => {
  let lineNumber = 1;
  let buffer = '';

  const lineTransform = new Transform({
    transform(chunk, encoding, callback) {
      const data = buffer + chunk.toString();
      const lines = data.split('\n');

      buffer = lines.pop();

      for (const line of lines) {
        this.push(`${lineNumber++} | ${line}\n`);
      }

      callback();
    },
    flush(callback) {
      if (buffer) {
        this.push(`${lineNumber++} | ${buffer}`);
      }
      callback();
    },
  });

  process.stdin.pipe(lineTransform).pipe(process.stdout);
};

lineNumberer();
