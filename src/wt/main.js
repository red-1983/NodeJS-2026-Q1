import { Worker } from 'worker_threads';
import { cpus } from 'os';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const main = async () => {
  try {
    // 1. Read data and define paths
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const dataFilePath = path.join(__dirname, '..', '..', 'data.json');
    const workerFilePath = path.join(__dirname, 'worker.js');
    const numbers = JSON.parse(await readFile(dataFilePath, 'utf-8'));

    // 2. Split into N chunks (N = CPU cores)
    const numCores = cpus().length;
    const chunkSize = Math.ceil(numbers.length / numCores);
    const chunks = [];
    for (let i = 0; i < numbers.length; i += chunkSize) {
      chunks.push(numbers.slice(i, i + chunkSize));
    }

    // 3. Create N workers and collect sorted chunks
    const workerPromises = chunks.map((chunk) => {
      return new Promise((resolve, reject) => {
        const worker = new Worker(workerFilePath);
        worker.postMessage(chunk);
        worker.on('message', resolve);
        worker.on('error', reject);
        worker.on('exit', (code) => {
          if (code !== 0) {
            reject(new Error(`Worker stopped with exit code ${code}`));
          }
        });
      });
    });

    const sortedChunks = await Promise.all(workerPromises);

    // 4. Merge using k-way merge algorithm
    const finalSortedArray = [];
    const pointers = new Array(sortedChunks.length).fill(0);

    while (true) {
      let minVal = Infinity;
      let minIndex = -1;

      for (let i = 0; i < sortedChunks.length; i++) {
        if (pointers[i] < sortedChunks[i].length && sortedChunks[i][pointers[i]] < minVal) {
          minVal = sortedChunks[i][pointers[i]];
          minIndex = i;
        }
      }

      if (minIndex === -1) break; // All chunks are exhausted

      finalSortedArray.push(minVal);
      pointers[minIndex]++;
    }

    // 5. Log final sorted array
    console.log(finalSortedArray);
  } catch (error) {
    console.error('An error occurred in the main thread:', error);
  }
};

await main();
