import path from 'path';
import { fileURLToPath } from 'url';

const dynamic = async () => {
  const pluginName = process.argv[2];

  if (!pluginName) {
    console.error('Error: Plugin name must be provided as a CLI argument.');
    process.exit(1);
  }

  try {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));

    const pluginPath = path.join(__dirname, '..', '..', 'plugins', `${pluginName}.js`);

    const pluginModule = await import(pluginPath);

    const result = pluginModule.run();
    console.log(result);
  } catch (error) {
    console.log('Plugin not found');
    process.exit(1);
  }
};

await dynamic();
