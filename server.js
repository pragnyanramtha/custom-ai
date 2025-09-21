import express from 'express';
import cors from 'cors';
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const apiDir = join(__dirname, 'api');

const loadRoutes = async (dir, prefix = '') => {
  const files = readdirSync(dir, { withFileTypes: true });
  for (const file of files) {
    const fullPath = join(dir, file.name);
    if (file.isDirectory()) {
      await loadRoutes(fullPath, `${prefix}/${file.name}`);
    } else if (file.name.endsWith('.js')) {
      const route = `${prefix}/${file.name.replace('.js', '')}`.replace('[id]', ':id');
      const { default: handler } = await import(fullPath);
      app.all(route, (req, res) => {
        if (req.params.id) {
          req.query.id = req.params.id;
        }
        handler(req, res);
      });
    }
  }
};

await loadRoutes(apiDir, '/api');

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});