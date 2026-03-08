import { readdir } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const findByExt = async () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const workspacePath = path.join(__dirname, '..', '..', 'workspace');

  const args = process.argv.slice(2);
  const extArgIndex = args.indexOf('--ext');
  let extension = 'txt';

  if (extArgIndex !== -1 && args[extArgIndex + 1]) {
    extension = args[extArgIndex + 1];
  }

  const targetExt = `.${extension.replace(/^\./, '')}`;

  const findFilesRecursive = async (dir) => {
    let foundFiles = [];
    const items = await readdir(dir, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      if (item.isDirectory()) {
        const subFiles = await findFilesRecursive(fullPath);
        foundFiles = foundFiles.concat(subFiles);
      } else if (item.isFile() && path.extname(fullPath) === targetExt) {
        foundFiles.push(fullPath);
      }
    }
    return foundFiles;
  };

  try {
    const allFiles = await findFilesRecursive(workspacePath);

    const relativePaths = allFiles.map((file) => path.relative(workspacePath, file));

    relativePaths.sort();

    relativePaths.forEach((p) => console.log(p));
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('FS operation failed');
    }
    throw error;
  }
};

await findByExt();
