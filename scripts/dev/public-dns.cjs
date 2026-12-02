/**
 * Development-only DNS fallback.
 *
 * Some home routers refuse to resolve `*.neon.tech` on the system resolver while
 * public resolvers answer normally. Prisma opens TCP connections through
 * `dns.lookup`, which talks to the OS resolver, so the database becomes
 * unreachable even though Clerk and the browser keep working.
 *
 * Preload this file to fall back to a public resolver only when the system
 * resolver fails. Nothing is contacted when the local DNS already answers.
 *
 *   NODE_OPTIONS=--require=./scripts/dev/public-dns.cjs
 */
const dns = require('node:dns');

const servers = (process.env.SOLVMATE_DNS_SERVERS ?? '1.1.1.1,8.8.8.8')
  .split(',')
  .map((server) => server.trim())
  .filter(Boolean);

const CACHE_TTL_MS = 60_000;
const cache = new Map();
const originalLookup = dns.lookup.bind(dns);

if (servers.length > 0) {
  dns.setServers(servers);
}

function resolveRecords(hostname) {
  const cached = cache.get(hostname);
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.records);

  const collect = (family, method) =>
    new Promise((resolve) => {
      dns[method](hostname, (error, addresses) => {
        resolve(error || !addresses ? [] : addresses.map((address) => ({ address, family })));
      });
    });

  return Promise.all([collect(4, 'resolve4'), collect(6, 'resolve6')]).then(([v4, v6]) => {
    const records = [...v4, ...v6];
    if (records.length > 0) cache.set(hostname, { records, expiresAt: Date.now() + CACHE_TTL_MS });
    return records;
  });
}

dns.lookup = function lookup(hostname, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  } else if (typeof options === 'number') {
    options = { family: options };
  }
  const settings = options ?? {};

  originalLookup(hostname, settings, (error, address, family) => {
    if (!error) return callback(null, address, family);

    resolveRecords(hostname)
      .then((records) => {
        const wanted = settings.family === 4 || settings.family === 6
          ? records.filter((record) => record.family === settings.family)
          : records;
        if (wanted.length === 0) return callback(error, address, family);
        if (settings.all) return callback(null, wanted);
        callback(null, wanted[0].address, wanted[0].family);
      })
      .catch(() => callback(error, address, family));
  });
};
