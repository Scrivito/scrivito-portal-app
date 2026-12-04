import fs from 'fs'
import path from 'path'
import { parseProductionHeadersFile } from './headers.config.ts'

class ProductionHeaders {
  middleware({ directory }) {
    const headers = parseProductionHeadersFile(
      fs.readFileSync(path.join(directory, '_headers'), 'utf-8'),
    )

    return async (ctx, next) => {
      await next()
      ctx.set(headers)
    }
  }
}

export default {
  directory: 'dist-ssr',
  port: 8080,
  rewrite: [{ from: '/:path([^.]+)', to: '/:path.html' }],
  spa: 'index.html',
  spaAssetTestFs: true,
  staticMaxage: 31536000,
  // ProductionHeaders plus local-web-server's default stack (see `ws --default-stack`)
  stack: [
    ProductionHeaders,
    'lws-basic-auth',
    'lws-body-parser',
    'lws-request-monitor',
    'lws-log',
    'lws-cors',
    'lws-json',
    'lws-compress',
    'lws-rewrite',
    'lws-blacklist',
    'lws-conditional-get',
    'lws-mime',
    'lws-range',
    'lws-spa',
    'lws-static',
    'lws-index',
  ],
}
