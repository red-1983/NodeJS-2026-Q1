import { createReadStream, createWriteStream } from 'fs';
import { mkdir } from 'fs/promises';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const split = async () => {
  try {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const workspacePath = path.join(__dirname, '..', '..', 'workspace');
    const sourceFilePath = path.join(workspacePath, 'source.txt');
    const chunksPath = path.join(workspacePath, 'chunks');

    const args = process.argv.slice(2);
    const linesArgIndex = args.indexOf('--lines');
    const linesPerChunk = linesArgIndex !== -1 ? parseInt(args[linesArgIndex + 1], 10) : 10;

    if (isNaN(linesPerChunk) || linesPerChunk <= 0) {
      throw new Error('--lines must be a positive number.');
    }

    await mkdir(chunksPath, { recursive: true });

    const fileStream = createReadStream(sourceFilePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity,
    });

    let lineCounter = 0;
    let chunkCounter = 1;
    let currentWriteStream = null;

    const createNewChunk = () => {
      if (currentWriteStream) {
        currentWriteStream.end();
      }
      const chunkFilePath = path.join(chunksPath, `chunk_${chunkCounter++}.txt`);
      currentWriteStream = createWriteStream(chunkFilePath);
    };

    createNewChunk();

    rl.on('line', (line) => {
      if (lineCounter >= linesPerChunk) {
        createNewChunk();
        lineCounter = 0;
      }
      currentWriteStream.write(line + '\n');
      lineCounter++;
    });

    rl.on('close', () => {
      if (currentWriteStream) {
        currentWriteStream.end();
      }
      console.log('File has been split successfully.');
    });

    fileStream.on('error', () => {
      throw new Error('FS operation failed');
    });
  } catch (error) {
    console.error(`An error occurred: ${error.message}`);
  }
};

await split();
