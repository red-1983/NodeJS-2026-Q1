import { readdir, readFile, writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const merge = async () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const partsPath = path.join(__dirname, '..', '..', 'workspace', 'parts');
  const mergedFilePath = path.join(__dirname, '..', '..', 'workspace', 'merged.txt');

  try {
    const args = process.argv.slice(2);
    const filesArgIndex = args.indexOf('--files');
    let filesToMerge = [];

    if (filesArgIndex !== -1 && args[filesArgIndex + 1]) {
      filesToMerge = args[filesArgIndex + 1].split(',');
    } else {
      const allFiles = await readdir(partsPath);
      filesToMerge = allFiles.filter((file) => path.extname(file) === '.txt').sort();
    }

    if (filesToMerge.length === 0) {
      throw new Error('No files to merge');
    }

    const readPromises = filesToMerge.map((fileName) => {
      const filePath = path.join(partsPath, fileName);
      return readFile(filePath, 'utf-8');
    });

    const contents = await Promise.all(readPromises);

    const mergedContent = contents.join('\n');

    await writeFile(mergedFilePath, mergedContent);

    console.log(`Successfully merged files into ${mergedFilePath}`);
  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await merge();
