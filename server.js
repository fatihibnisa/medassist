import http from 'node:http';
import { config } from './src/config.js';
import { db } from './src/db.js';
import { initApp, handle } from './src/app.js';

await initApp();
const server = http.createServer(handle);

server.requestTimeout = 60000;
server.headersTimeout = 20000;
server.listen(config.port, config.host, () => {
  console.log('MedAssist ishga tushdi: ' + config.publicUrl + '  (port ' + config.port + ', ' + (config.isProd ? 'production' : 'development') + ')');
  if (config.demoSeed) console.log('[demo] Kirish: shifokor 90 000 00 01 / bemor 90 000 00 10 / admin 90 000 00 99 — parol Demo12345');
});

function shutdown(sig) {
  console.log('\n' + sig + ' — to‘xtatilmoqda…');
  server.close(() => { try { db.close(); } catch { /* ignore */ } process.exit(0); });
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
