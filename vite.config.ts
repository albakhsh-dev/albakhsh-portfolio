import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const META_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "form-action 'none'",
  "script-src 'self'",
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'none'",
  "manifest-src 'self'",
].join('; ');

const PREVIEW_HTTP_CSP = `${META_CSP}; frame-ancestors 'none'`;

const COMMON_SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-DNS-Prefetch-Control': 'off',
  'X-Permitted-Cross-Domain-Policies': 'none',
};

function injectProductionCspMeta(): Plugin {
  return {
    name: 'inject-production-csp-meta',
    apply: 'build',
    transformIndexHtml(html) {
      if (/http-equiv=["']Content-Security-Policy["']/i.test(html)) {
        return html;
      }
      return html.replace(
        /(<meta\s+name=["']viewport["'][^>]*>)/i,
        `$1\n  <meta http-equiv="Content-Security-Policy" content="${META_CSP}">`
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), injectProductionCspMeta()],
  server: {
    port: 5173,
    host: '127.0.0.1',
    fs: {
      strict: true,
      deny: ['.env', '.env.*', '*.{crt,pem,key}', '.git/**', 'server.js', 'server.cjs'],
    },
    headers: COMMON_SECURITY_HEADERS,
  },
  preview: {
    port: 4173,
    host: '127.0.0.1',
    headers: {
      ...COMMON_SECURITY_HEADERS,
      'Content-Security-Policy': PREVIEW_HTTP_CSP,
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-three': ['three'],
          'vendor-motion': ['gsap', 'lenis'],
        },
      },
    },
  },
})
