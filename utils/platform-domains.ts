const platformDomains = [
  'localhost',
  'exhibitly.app',
  'exhibitly.vercel.app',
  'exhibitly-azure.vercel.app',
  'exhibitly.co',
  'exhibitly.art',
]

function asUrl(value: string) {
  return new URL(value.includes('://') ? value : `https://${value}`)
}

export function getPlatformOrigin(env: NodeJS.ProcessEnv = process.env) {
  return asUrl(
    env.NEXT_PUBLIC_APP_URL || env.NEXT_PUBLIC_BASE_URL || 'https://exhibitly.art'
  ).origin
}

export function isPlatformHostname(hostname: string, env: NodeJS.ProcessEnv = process.env) {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  const configuredDomains = [
    env.NEXT_PUBLIC_APP_URL,
    env.NEXT_PUBLIC_BASE_URL,
    env.VERCEL_URL,
    env.VERCEL_BRANCH_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
  ].filter((value): value is string => Boolean(value))
    .map(value => asUrl(value).hostname)

  // Only this project's configured deployment hosts belong to the platform.
  // Other vercel.app sites can still be artists' custom domains.
  return [...platformDomains, ...configuredDomains].some(
    domain => host === domain || host.endsWith(`.${domain}`)
  )
}

export function getAuthOrigin(origin: string | null, env: NodeJS.ProcessEnv = process.env) {
  if (origin) {
    const url = asUrl(origin)
    if ((url.protocol === 'https:' || url.protocol === 'http:') && isPlatformHostname(url.hostname, env)) {
      // The callback must return to the host that set the PKCE verifier cookie.
      return url.origin
    }
  }

  return env.NODE_ENV === 'development' ? 'http://localhost:3000' : getPlatformOrigin(env)
}
