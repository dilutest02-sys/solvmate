export interface ApiOriginOptions {
  platform: 'web' | 'native';
  development: boolean;
  configuredOrigin?: string;
  devServerHost?: string | null;
}

function validatedOrigin(value: string, development: boolean): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('The Solvmate API origin is invalid.');
  }
  if (
    (url.protocol !== 'https:' && !(development && url.protocol === 'http:')) ||
    url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
    value.includes('?') || value.includes('#')
  ) {
    throw new Error('Configure a secure Solvmate API origin without a path or credentials.');
  }
  return url.origin;
}

/** Web always stays same-origin, including SSR. Native must resolve an explicit server. */
export function resolveApiOrigin(options: ApiOriginOptions): string {
  if (options.platform === 'web') return '';
  const configured = options.configuredOrigin?.trim();
  if (configured) return validatedOrigin(configured, options.development);
  if (options.development && options.devServerHost) {
    const host = options.devServerHost.split('/')[0];
    return validatedOrigin(`http://${host}`, true);
  }
  throw new Error('The Solvmate API server is not configured for this build.');
}
