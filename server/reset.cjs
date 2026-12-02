/* eslint-disable no-console */
const fs = require('node:fs');
const path = require('node:path');

const seedPath = path.join(__dirname, 'db.seed.json');
const targetPath = path.join(__dirname, '..', 'db.json');

try {
  fs.copyFileSync(seedPath, targetPath);
  console.log(`[db:reset] db.json восстановлен из ${seedPath}`);
} catch (error) {
  console.error('[db:reset] Не удалось восстановить db.json:', error);
  process.exitCode = 1;
}
