import { readdir, stat, readFile, writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const snapshot = async () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const workspacePath = path.join(__dirname, '..', '..', 'workspace');
  const snapshotFilePath = path.join(__dirname, '..', '..', 'snapshot.json');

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
        const stats = await stat(absolutePath);

        entries.push({
          path: relativePath,
          type: 'file',
          size: stats.size,
          content: content.toString('base64'),
        });
      }
    }
    return entries;
  };

  try {
    const entries = await scanDir(workspacePath, workspacePath);

    const snapshotData = {
      rootPath: workspacePath,
      entries: entries,
    };

    await writeFile(snapshotFilePath, JSON.stringify(snapshotData, null, 2));
    console.log('Snapshot created successfully at', snapshotFilePath);
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('FS operation failed');
    }

    throw error;
  }
};

await snapshot();
