import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
};

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'serve-and-copy-static-assets',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const cleanUrl = (req.url || '/').split('?')[0];
          if (cleanUrl === '/styles.css' || cleanUrl === '/app.js') {
            const fileName = cleanUrl.slice(1);
            const filePath = path.resolve(__dirname, fileName);
            if (fs.existsSync(filePath)) {
              const stat = fs.statSync(filePath);
              const ext = path.extname(filePath).toLowerCase();
              res.statusCode = 200;
              res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
              res.setHeader('Content-Length', String(stat.size));
              res.setHeader('Cache-Control', 'no-store');
              fs.createReadStream(filePath).pipe(res);
              return;
            }
          }
          next();
        });

        server.middlewares.use('/assets', (req, res, next) => {
          const cleanUrl = (req.url || '/').split('?')[0];
          const baseDir = path.resolve(__dirname, 'assets');
          const filePath = path.resolve(baseDir, '.' + decodeURIComponent(cleanUrl));
          if (!filePath.startsWith(baseDir + path.sep) || !fs.existsSync(filePath)) {
            next();
            return;
          }
          const stat = fs.statSync(filePath);
          if (!stat.isFile()) {
            next();
            return;
          }
          const ext = path.extname(filePath).toLowerCase();
          res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');

          // Support HTTP Range requests for smooth MP4 video scrubbing/looping
          const range = req.headers.range;
          if (range && ext === '.mp4') {
            const match = /bytes=(\d*)-(\d*)/.exec(range);
            const start = match && match[1] ? Number(match[1]) : 0;
            const rawEnd = match && match[2] ? Number(match[2]) : stat.size - 1;
            const end = Math.min(rawEnd, stat.size - 1);
            if (Number.isNaN(start) || Number.isNaN(end) || start > end || start < 0) {
              res.statusCode = 416;
              res.setHeader('Content-Range', `bytes */${stat.size}`);
              res.end();
              return;
            }
            const chunkSize = end - start + 1;
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
            res.setHeader('Accept-Ranges', 'bytes');
            res.setHeader('Content-Length', String(chunkSize));
            fs.createReadStream(filePath, { start, end }).pipe(res);
            return;
          }

          res.setHeader('Content-Length', String(stat.size));
          res.setHeader('Accept-Ranges', 'bytes');
          fs.createReadStream(filePath).pipe(res);
        });
      },
      closeBundle(error?: Error) {
        if (error) return;
        const distDir = path.resolve(__dirname, 'dist');
        if (!fs.existsSync(distDir)) return;

        // Copy static HTML/CSS/JS runtime assets for clean production bundles
        const filesToCopy = ['styles.css', 'app.js', '.nojekyll'];
        for (const file of filesToCopy) {
          const src = path.resolve(__dirname, file);
          if (fs.existsSync(src)) {
            fs.copyFileSync(src, path.join(distDir, file));
          }
        }

        const assetsSrc = path.resolve(__dirname, 'assets');
        if (fs.existsSync(assetsSrc)) {
          fs.cpSync(assetsSrc, path.join(distDir, 'assets'), {
            recursive: true,
            force: true,
          });
        }
      },
    },
  ],
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
