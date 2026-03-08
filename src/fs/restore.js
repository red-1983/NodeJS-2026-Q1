import { readFile, writeFile, mkdir, stat } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
const restore = async () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const snapshotFilePath = path.join(__dirname, '..', '..', 'snapshot.json');
  const restorePath = path.join(__dirname, '..', '..', 'workspace_restored');

  try {
    try {
      await stat(restorePath);

      throw new Error(`Directory '${path.basename(restorePath)}' already exists.`);
    } catch (checkError) {
      if (checkError.code !== 'ENOENT') throw checkError;
    }

    const snapshotContent = await readFile(snapshotFilePath, 'utf-8').catch(() => {
      throw new Error(`Snapshot file not found at '${snapshotFilePath}'`);
    });
    const snapshotData = JSON.parse(snapshotContent);

    const sortedEntries = snapshotData.entries.sort((a, b) => {
      if (a.type === 'directory' && b.type === 'file') {
        return -1;
      }
      if (a.type === 'file' && b.type === 'directory') {
        return 1;
      }
      return 0;
    });

    for (const entry of sortedEntries) {
      const fullPath = path.join(restorePath, entry.path);
      if (entry.type === 'directory') {
        await mkdir(fullPath, { recursive: true });
      } else if (entry.type === 'file') {
        const content = Buffer.from(entry.content, 'base64');
        await writeFile(fullPath, content);
      }
    }

    console.log('Structure restored successfully in', restorePath);
  } catch (error) {
    throw new Error(`FS operation failed: ${error.message}`);
  }
};

await restore();
