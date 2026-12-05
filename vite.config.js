import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs/promises';
import path from 'node:path';

const MOCK_STORAGE_DIR = path.resolve(process.cwd(), 'mock_storage');

const ALLOWED_FILES = {
  users: 'user_creds.json',
  books: 'books.json',
};

/**
 * Vite plugin that exposes `/api/mock-storage/:collection` during `npm run dev`
 * so the React frontend reads and persists directly to `mock_storage/*.json`.
 */
function mockStoragePlugin() {
  return {
    name: 'mock-storage-json-api',
    configureServer(server) {
      server.middlewares.use('/api/mock-storage', async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0].replace(/^\/+/, '');
        const fileName = ALLOWED_FILES[urlPath];

        if (!fileName) {
          return next();
        }

        const filePath = path.join(MOCK_STORAGE_DIR, fileName);

        if (req.method === 'GET') {
          try {
            const raw = await fs.readFile(filePath, 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(raw);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: `Failed to read ${fileName}: ${err.message}` }));
          }
          return;
        }

        if (req.method === 'PUT' || req.method === 'POST') {
          try {
            let body = '';
            for await (const chunk of req) {
              body += chunk;
            }
            const parsed = JSON.parse(body);
            await fs.mkdir(MOCK_STORAGE_DIR, { recursive: true });
            await fs.writeFile(filePath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, file: fileName }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: `Failed to write ${fileName}: ${err.message}` }));
          }
          return;
        }

        return next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mockStoragePlugin()],
});
