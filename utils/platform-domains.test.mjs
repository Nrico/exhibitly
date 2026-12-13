import assert from 'node:assert/strict'
import test from 'node:test'
import { getAuthOrigin, getPlatformOrigin, isPlatformHostname } from './platform-domains.ts'

test('the live Vercel alias remains on the platform for sign-in', () => {
  assert.equal(isPlatformHostname('exhibitly-azure.vercel.app', {}), true)
  assert.equal(isPlatformHostname('exhibitly.art', {}), true)
  assert.equal(isPlatformHostname('www.exhibitly.art', {}), true)
})

test('this project deployment and branch URLs are recognized', () => {
  const env = {
    VERCEL_URL: 'exhibitly-preview-enricos-projects.vercel.app',
    VERCEL_BRANCH_URL: 'exhibitly-git-fix-enricos-projects.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'exhibitly-new-alias.vercel.app',
  }
  for (const hostname of Object.values(env)) {
    assert.equal(isPlatformHostname(hostname, env), true)
  }
})

test('artist domains and unrelated Vercel sites are not treated as the platform', () => {
  for (const hostname of ['artist.example', 'artist.vercel.app', 'fakeexhibitly.art', 'exhibitly.art.evil.example']) {
    assert.equal(isPlatformHostname(hostname, {}), false, hostname)
  }
})

test('configured origins handle URLs and hostname casing', () => {
  const env = { NEXT_PUBLIC_APP_URL: 'https://portfolio.example:8443/' }
  assert.equal(isPlatformHostname('PORTFOLIO.EXAMPLE.', env), true)
  assert.equal(getPlatformOrigin(env), 'https://portfolio.example:8443')
  assert.equal(isPlatformHostname('localhost', {}), true)
})

test('production auth redirects default to the current canonical domain', () => {
  assert.equal(getPlatformOrigin({}), 'https://exhibitly.art')
  assert.equal(getPlatformOrigin({ NEXT_PUBLIC_BASE_URL: 'exhibitly-azure.vercel.app' }), 'https://exhibitly-azure.vercel.app')
  assert.equal(getPlatformOrigin({ NEXT_PUBLIC_APP_URL: 'https://exhibitly.art', NEXT_PUBLIC_BASE_URL: 'https://old.example' }), 'https://exhibitly.art')
})

test('auth callbacks keep the original platform host so PKCE cookies are available', () => {
  for (const origin of ['https://exhibitly.art', 'https://exhibitly-azure.vercel.app', 'http://localhost:3000']) {
    assert.equal(getAuthOrigin(origin, {}), origin)
  }
  const preview = 'exhibitly-preview-enricos-projects.vercel.app'
  assert.equal(getAuthOrigin(`https://${preview}`, { VERCEL_URL: preview }), `https://${preview}`)
})

test('auth callbacks reject other origins and use safe defaults', () => {
  assert.equal(getAuthOrigin('https://artist.example', {}), 'https://exhibitly.art')
  assert.equal(getAuthOrigin(null, {}), 'https://exhibitly.art')
  assert.equal(getAuthOrigin(null, { NODE_ENV: 'development' }), 'http://localhost:3000')
})
