const redirects = /*ALIASES*/ {}
export default {
  async scheduled(event,env) {
    const now=Date.now()
    // Resolve captures and service transitions before deciding which billing messages are current.
    await Promise.all([processMessages(env,now),reconcilePayments(env,now)
      .then(()=>processServices(env,now)).then(()=>processRenewals(env,Date.now()))])
  },
  async fetch(request, env) {
    try {
      let path = new URL(request.url).pathname
      if (path==='/api/payu/return' || path==='/api/payu/webhook')
        return await payuCallback(request,env,path.endsWith('/webhook'))
      if (path.startsWith('/follow-up/unsubscribe/')) return await emailStop(request,env)
      if (path==='/api/whatsapp/events') return await whatsappEvents(request,env)
      if (path.startsWith('/api/partner/')) return await handle(request, env)
      if (Object.hasOwn(redirects, path)) {
        const [dest, section] = redirects[path].split('#')
        return new Response(null, {
          status: section ? 308 : 302,
          headers: {
            Location: dest + new URL(request.url).search + (section ? '#' + section : ''),
            'Cache-Control': 'private, no-store',
          },
        })
      }
      if (path.endsWith('/')) path += 'index.html'
      else if (Object.hasOwn(files, path + '/index.html')) {
        // Directory pages use relative URLs for assets and navigation.
        return new Response(null, {
          status: 308,
          headers: { Location: path + '/' + new URL(request.url).search },
        })
      }
      const found = Object.hasOwn(files, path)
      const [type, data] = files[found ? path : '/404.html']
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
      const stream = new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
      return new Response(request.method === 'HEAD' ? null : stream, {
        status: found && path !== '/404.html' ? 200 : 404,
        headers: {
          'Content-Type': type,
          'Cache-Control': 'private, no-cache',
          'Referrer-Policy': 'same-origin',
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex',
          'Content-Security-Policy':
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; object-src 'none'; form-action 'self'" +
            (payuSettings(env)?.action?' '+new URL(payuSettings(env).action).origin:'') + "; frame-ancestors 'self'",
        },
      })
    } catch {
      return fail('Please try again. If the problem continues, contact Veehoster.', 500)
    }
  },
}
