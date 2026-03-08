import { readFile } from 'fs/promises';
import { createReadStream } from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const verify = async () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const checksumsFilePath = path.join(__dirname, '..', '..', 'checksums.json');
  const workspacePath = path.join(__dirname, '..', '..', 'workspace');

  const calculateHash = (filePath) => {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = createReadStream(filePath);

      stream.on('error', (err) => reject(err));
      stream.on('data', (chunk) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('hex')));
    });
  };

  try {
    const checksumsContent = await readFile(checksumsFilePath, 'utf-8');
    const checksums = JSON.parse(checksumsContent);

    for (const [filename, expectedHash] of Object.entries(checksums)) {
      const filePath = path.join(workspacePath, filename);
      try {
        const actualHash = await calculateHash(filePath);
        const result = actualHash === expectedHash ? 'OK' : 'FAIL';
        console.log(`${filename} — ${result}`);
      } catch (fileError) {
        console.log(`${filename} — FAIL`);
      }
    }
  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await verify();
