import { readdir, readFile, stat, mkdir } from 'fs/promises';
import { createWriteStream } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createBrotliCompress } from 'zlib';
import { Readable, pipeline } from 'stream';
import { promisify } from 'util';

const compressDir = async () => {
  const pipe = promisify(pipeline);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const toCompressPath = path.join(__dirname, '..', '..', 'workspace', 'toCompress');
  const compressedPath = path.join(__dirname, '..', '..', 'workspace', 'compressed');
  const archivePath = path.join(compressedPath, 'archive.br');

  const scanDir = async (currentDir, baseDir) => {
    let entries = [];
    const items = await readdir(currentDir, { withFileTypes: true });

    for (const item of items) {
      const absolutePath = path.join(currentDir, item.name);
      const relativePath = path.relative(baseDir, absolutePath);

      if (item.isDirectory()) {
        entries.push({ path: relativePath, type: 'directory' });
        const subEntries = await scanDir(absolutePath, baseDir);
        entries = entries.concat(subEntries);
      } else if (item.isFile()) {
        const content = await readFile(absolutePath);
        entries.push({
          path: relativePath,
          type: 'file',
          content: content.toString('base64'),
        });
      }
    }
    return entries;
  };

  try {
    await mkdir(compressedPath, { recursive: true });

    const entries = await scanDir(toCompressPath, toCompressPath);
    const archiveData = JSON.stringify({ entries });

    const sourceStream = Readable.from(archiveData);
    const brotliStream = createBrotliCompress();
    const destinationStream = createWriteStream(archivePath);

    await pipe(sourceStream, brotliStream, destinationStream);

    console.log('Directory compressed successfully.');
  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await compressDir();
