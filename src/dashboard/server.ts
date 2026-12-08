import { createServer, Server } from 'node:http';
import { formatMinutes } from '../utils/duration';
import { logger } from '../utils/logger';

export interface Status {
  online: boolean;
  botName: string;
  servers: number;
  protectedServers: number;
  uptimeSeconds: number;
  memoryMb: number;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export function renderStatus(status: Status): string {
  const uptime = formatMinutes(Math.floor(status.uptimeSeconds / 60)) || 'under a minute';
  const rows = [
    ['Servers', status.servers],
    ['With a trap channel', status.protectedServers],
    ['Uptime', uptime],
    ['Memory', `${status.memoryMb} MB`],
  ]
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="30">
<title>Spam Tracker status</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; color: #564a44;
    font: 16px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Arial, sans-serif;
    background: radial-gradient(55% 60% at 8% 12%, rgba(226,186,178,.55), transparent 70%),
      radial-gradient(50% 55% at 92% 8%, rgba(238,214,160,.55), transparent 70%), #f6f2ec; }
  main { width: min(24rem, calc(100% - 2rem)); padding: 1.6rem; border-radius: 1.75rem;
    background: rgba(255,251,246,.78); border: 1px solid rgba(255,255,255,.72);
    box-shadow: 0 12px 32px -14px rgba(120,85,60,.24); }
  h1 { margin: 0; color: #8c4a4e; font-size: 1.6rem; letter-spacing: -.03em; }
  p { margin: .2rem 0 1.2rem; color: ${status.online ? '#4e8a6a' : '#b0605a'}; font-weight: 600; }
  dl { margin: 0; }
  dl div { display: flex; justify-content: space-between; padding: .65rem 0; border-top: 1px solid rgba(160,125,100,.14); }
  dt { color: #85786f; }
  dd { margin: 0; font-weight: 650; font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
<main>
  <h1>${escapeHtml(status.botName)}</h1>
  <p>${status.online ? 'Online' : 'Offline'}</p>
  <dl>${rows}</dl>
</main>
</body>
</html>`;
}

/**
 * A read-only status page. It listens on localhost only and has no actions, so
 * it needs no password. Use an SSH tunnel to view it from another machine.
 */
export function startDashboard(port: number, getStatus: () => Promise<Status>): Server {
  const server = createServer(async (request, response) => {
    if (request.method !== 'GET' || request.url !== '/') {
      response.writeHead(404).end();
      return;
    }
    try {
      const html = renderStatus(await getStatus());
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    } catch (error) {
      logger.error('Dashboard request failed', error);
      response.writeHead(500).end();
    }
  });

  server.on('error', (error) => logger.error('Dashboard could not start', error));
  server.listen(port, '127.0.0.1', () => logger.info(`Dashboard at http://127.0.0.1:${port}`));
  return server;
}
