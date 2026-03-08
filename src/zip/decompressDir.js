import { createReadStream } from 'fs';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createBrotliDecompress } from 'zlib';
import { pipeline } from 'stream';
import { promisify } from 'util';

const decompressDir = async () => {
  const pipe = promisify(pipeline);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const compressedPath = path.join(__dirname, '..', '..', 'workspace', 'compressed');
  const archivePath = path.join(compressedPath, 'archive.br');
  const decompressedPath = path.join(__dirname, '..', '..', 'workspace', 'decompressed');

  try {
    await mkdir(decompressedPath, { recursive: true });

    const sourceStream = createReadStream(archivePath);
    const brotliStream = createBrotliDecompress();

    let decompressedData = '';
    brotliStream.on('data', (chunk) => {
      decompressedData += chunk.toString();
    });

    await pipe(sourceStream, brotliStream);

    const archive = JSON.parse(decompressedData);
    const sortedEntries = archive.entries.sort((a, b) => {
      if (a.type === 'directory' && b.type === 'file') return -1;
      if (a.type === 'file' && b.type === 'directory') return 1;
      return 0;
    });

    for (const entry of sortedEntries) {
      const fullPath = path.join(decompressedPath, entry.path);
      if (entry.type === 'directory') {
        await mkdir(fullPath, { recursive: true });
      } else if (entry.type === 'file') {
        const content = Buffer.from(entry.content, 'base64');
        await writeFile(fullPath, content);
      }
    }

    console.log('Directory decompressed successfully.');
  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await decompressDir();
