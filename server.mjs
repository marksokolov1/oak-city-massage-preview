import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { appointmentOffices, inbox, sessions } from './content.mjs';
import { pages, renderPage } from './pages.mjs';

const publicDirectory = fileURLToPath(new URL('./public/', import.meta.url));
const locationLabels = new Set(appointmentOffices.map(office => office.label));
const sessionLabels = new Set(sessions.map(session => session.label));
const pageRoutes = new Map(pages.map(page => [page.path, page]));
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const oldRoutes = new Map([
  ['/index.html', '/'],
  ['/about', '/first-visit'],
  ['/contact', '/appointments'],
  ['/new-page-1', '/locations/raleigh'],
  ['/pregnancy-massage', '/services#prenatal'],
  ['/chair-massage', '/services#chair-massage'],
  ['/new-in-2017', '/services#couples-class'],
]);
const maxBodyLength = 4096;
const emailPattern = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/;
const phonePattern = /^[\d +().-]{7,35}$/;

function secureHeaders(response) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Content-Security-Policy',
    "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'");
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function reply(request, response, status, message) {
  response.statusCode = status;
  response.setHeader('Cache-Control', 'no-store');
  if (request.headers.accept?.includes('application/json')) {
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.end(JSON.stringify({ message }));
    return;
  }

  const title = status === 404 ? 'Page not found' : status < 300 ? 'Request received' : 'Please try again';
  response.setHeader('Content-Type', mimeTypes['.html']);
  response.end([
    '<!doctype html><html lang="en"><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<link rel="stylesheet" href="/styles.css"><title>' + title + ' | Oak City Massage</title>',
    '<main class="response-page"><div class="shell"><h1>' + title + '</h1><p>' +
      escapeHtml(message) + '</p>',
    '<div class="actions"><a class="button" href="/">Back to Oak City Massage</a>',
    '<a class="text-link" href="tel:+19193228382">Call 919-322-8382</a>',
    '<a class="text-link" href="sms:+19193228382">Text us</a></div></div></main></html>',
  ].join(''));
}

function readRequest(fields) {
  const value = key => (fields.get(key) ?? '').replace(/[\r\n]+/g, ' ').trim();
  const name = value('name');
  const phone = value('phone');
  const email = value('email');
  const location = value('location');
  const session = value('session');
  const availability = value('availability');

  if (!name || name.length > 100) return { error: 'Enter your name.' };
  if (!phone && !email) return { error: 'Enter a phone number or email so we can get back to you.' };
  if (phone && (!phonePattern.test(phone) || phone.replace(/\D/g, '').length < 7)) {
    return { error: 'Enter a valid phone number.' };
  }
  if (email && (email.length > 254 || !emailPattern.test(email))) {
    return { error: 'Enter a valid email address.' };
  }
  if (!locationLabels.has(location)) return { error: 'Choose a location.' };
  if (session && !sessionLabels.has(session)) return { error: 'Choose a session from the list.' };
  if (!availability || availability.length > 200) return { error: 'Enter your preferred days and times in 200 characters or fewer.' };
  return { name, phone, email, location, session, availability };
}

async function readFields(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length <= maxBodyLength) chunks.push(chunk);
  }
  if (length > maxBodyLength) return null;
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

function createRequestLimit() {
  const windows = new Map();
  const duration = 60_000;
  return key => {
    const now = Date.now();
    for (const [address, entry] of windows) {
      if (entry.expires <= now) windows.delete(address);
    }
    const entry = windows.get(key) ?? { count: 0, expires: now + duration };
    if (entry.count >= 6) return false;
    entry.count += 1;
    windows.set(key, entry);
    return true;
  };
}

async function emailRequest(data, configuration, send) {
  const response = await send('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + configuration.apiKey,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(7000),
    body: JSON.stringify({
      from: configuration.sender,
      to: [inbox],
      reply_to: data.email || undefined,
      subject: 'New Oak City Massage appointment request',
      text: [
        'Name: ' + data.name,
        'Phone: ' + (data.phone || '—'),
        'Email: ' + (data.email || '—'),
        'Preferred office: ' + data.location,
        'Preferred days and times: ' + data.availability,
        'Session: ' + (data.session || 'Help me choose'),
      ].join('\n'),
    }),
  });
  if (!response.ok) return false;
  const result = await response.json();
  return typeof result.id === 'string' && result.id.length > 0;
}

async function submitRequest(request, response, configuration, send, canSubmit) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return reply(request, response, 405, 'Use the appointment form to send a request.');
  }
  if (request.headers['sec-fetch-site'] === 'cross-site') {
    return reply(request, response, 403, 'Submit your request from the Oak City Massage website.');
  }
  if (!request.headers['content-type']?.startsWith('application/x-www-form-urlencoded')) {
    return reply(request, response, 415, 'Use the appointment form to send a request.');
  }
  if (Number(request.headers['content-length']) > maxBodyLength) {
    return reply(request, response, 413, 'Your appointment request is too long.');
  }
  const fields = await readFields(request);
  if (!fields) return reply(request, response, 413, 'Your appointment request is too long.');
  if (fields.get('website')) return reply(request, response, 400, 'Please use the visible appointment fields.');

  const data = readRequest(fields);
  if (data.error) return reply(request, response, 400, data.error);
  if (!configuration.apiKey || !configuration.sender) {
    return reply(request, response, 503, 'Website delivery is unavailable right now. You can email, call, or text us with your preferred times.');
  }
  if (!canSubmit(request.socket.remoteAddress)) {
    response.setHeader('Retry-After', '60');
    return reply(request, response, 429, 'Too many requests were submitted. Please wait a minute or call or text us.');
  }

  try {
    if (await emailRequest(data, configuration, send)) {
      return reply(request, response, 200, 'Thanks for your request. We’ll be in touch to confirm your appointment.');
    }
  } catch {
    return reply(request, response, 502, 'We couldn’t confirm delivery. Please call or text us to check on your request.');
  }
  return reply(request, response, 503, 'We couldn’t send your request through the website. You can email, call, or text us instead.');
}

async function servePage(request, response, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    return reply(request, response, 405, 'This page accepts GET and HEAD requests.');
  }

  const { pathname, search, searchParams } = url;
  const path = pathname.replace(/\/$/, '') || '/';
  const destination = oldRoutes.get(path);
  if (destination) {
    const [target, fragment] = destination.split('#');
    response.writeHead(308, { Location: `${target}${search}${fragment ? `#${fragment}` : ''}` }).end();
    return;
  }

  const page = pageRoutes.get(path);
  if (page) {
    if (path !== pathname) {
      response.writeHead(308, { Location: path + search }).end();
      return;
    }
    const html = renderPage(page, { search: searchParams });
    response.writeHead(200, {
      'Content-Type': mimeTypes['.html'],
      'Content-Length': Buffer.byteLength(html),
      'Cache-Control': 'no-cache',
    });
    response.end(request.method === 'HEAD' ? undefined : html);
    return;
  }

  if (pathname.startsWith('/blog/')) {
    const archive = new URL('https://alicia-miller-v85t.squarespace.com');
    archive.pathname = pathname;
    archive.search = search;
    response.writeHead(302, { Location: archive.href }).end();
    return;
  }

  const name = pathname;
  const extension = extname(name);
  const isPublicAsset = /^\/(?:images|fonts)\/[a-z0-9.-]+$/i.test(name);
  if (!isPublicAsset && !['/styles.css', '/site.js'].includes(name)) {
    return reply(request, response, 404, 'This page could not be found.');
  }

  const file = join(publicDirectory, name);
  const details = await stat(file).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!details?.isFile() || !mimeTypes[extension]) {
    return reply(request, response, 404, 'This page could not be found.');
  }

  response.writeHead(200, {
    'Content-Type': mimeTypes[extension],
    'Content-Length': details.size,
    'Cache-Control': ['.html', '.css', '.js'].includes(extension) ? 'no-cache' : 'public, max-age=3600',
  });
  if (request.method === 'HEAD') {
    response.end();
  } else {
    createReadStream(file).on('error', () => response.destroy()).pipe(response);
  }
}

export function createSiteServer({
  apiKey = process.env.RESEND_API_KEY,
  sender = process.env.APPOINTMENT_FROM,
  send = fetch,
} = {}) {
  const canSubmit = createRequestLimit();
  return createServer({ requestTimeout: 15_000 }, async (request, response) => {
    secureHeaders(response);
    try {
      const url = new URL(request.url, 'http://localhost');
      if (url.pathname === '/api/appointment') {
        await submitRequest(request, response, { apiKey, sender }, send, canSubmit);
      } else {
        await servePage(request, response, url);
      }
    } catch {
      if (response.headersSent) {
        response.destroy();
      } else {
        reply(request, response, 500, 'Something went wrong. Please try again or call or text us.');
      }
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 4173);
  const server = createSiteServer();
  server.listen(port, host, () => console.log('Oak City Massage | http://' + host + ':' + server.address().port));
}
