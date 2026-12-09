import { defineConfig } from '@adonisjs/static'

export default defineConfig({
  enabled: true,
  prefixes: ['/css', '/js', '/favicon.svg'],
  etag: true,
  lastModified: true,
  dotFiles: 'ignore',
})
