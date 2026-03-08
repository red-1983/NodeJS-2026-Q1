import { parentPort } from 'worker_threads';

// Receive array from main thread
// Sort in ascending order
// Send back to main thread

parentPort.on('message', (data) => {
  // data is the array of numbers. Sort it numerically.
  const sortedData = data.sort((a, b) => a - b);
  // Send the sorted array back to the main thread.
  parentPort.postMessage(sortedData);
});
