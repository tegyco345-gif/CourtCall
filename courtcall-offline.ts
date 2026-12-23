import type { Plugin } from 'vite'

// Generate both a file://-safe copy and a same-origin, cache-first hosted shell.
export function courtCallOffline(): Plugin {
  return {
    name: 'courtcall-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['index.html']
        if (!page || page.type !== 'asset') this.error('CourtCall HTML was not emitted')
        const html = String(page.source)
        const assets = new Set<string>()
        const offline = html
          .replace(/<html\b/, '<html data-standalone')
          .replace(/^[ \t]*(?:<script\b[^>\n]*\bsrc="([^"]+)"[^>\n]*><\/script>|<link\b[^>\n]*\brel="stylesheet"[^>\n]*\bhref="([^"]+)"[^>\n]*>)/gm, (_, scriptUrl?: string, cssUrl?: string) => {
            const url = scriptUrl ?? cssUrl ?? ''
            const name = `assets/${url.split('/').pop()}`
            const file = bundle[name]
            assets.add(name)
            if (scriptUrl) {
              if (file?.type !== 'chunk' || file.imports.length || file.dynamicImports.length) {
                return this.error(`Expected a single self-contained CourtCall script, got ${url}`)
              }
              return `<script type="module">${file.code.replace(/<\/script/gi, '<\\/script')}</script>`
            }
            if (file?.type !== 'asset') return this.error(`Could not embed CourtCall stylesheet ${url}`)
            return `<style>${String(file.source).replace(/<\/style/gi, '<\\/style')}</style>`
          })
        if (assets.size !== 2) this.error('Expected one CourtCall script and one stylesheet')
        this.emitFile({ type: 'asset', fileName: 'courtcall-offline.html', source: offline })

        const cacheName = `courtcall-${[...assets].join('-')}`
        const source = `
const CACHE = ${JSON.stringify(cacheName)};
const SCOPE = self.registration.scope;
const SHELL = new URL('index.html', SCOPE).href;
const FILES = ${JSON.stringify(['index.html', 'courtcall-offline.html', ...assets])}.map(file => new URL(file, SCOPE).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('courtcall-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isHome = event.request.mode === 'navigate' && (url.href.split('?')[0] === SCOPE || url.pathname === new URL(SHELL).pathname && url.origin === new URL(SHELL).origin);
  if (!isHome && !FILES.includes(url.href)) return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(isHome ? SHELL : event.request)).then(result => result || fetch(event.request)));
});
`
        this.emitFile({ type: 'asset', fileName: 'courtcall-sw.js', source })
      },
    },
  }
}
