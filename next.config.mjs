// The private dashboard lives on its own subdomain; the public site stays on www. Other hosts
// (localhost, Vercel previews) serve both. Hosts are regular expressions.
const APP_URL = 'https://app.sunvalleycleaners.com';
const onApp = [{ type: 'host', value: 'app\\.sunvalleycleaners\\.com' }];
const onPublicSite = [{ type: 'host', value: '(?:www\\.)?sunvalleycleaners\\.com' }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: '/dashboard/:path*', has: onPublicSite, destination: `${APP_URL}/dashboard/:path*`, permanent: false },
      { source: '/api/auth/:path*', has: onPublicSite, destination: `${APP_URL}/api/auth/:path*`, permanent: false },
      { source: '/', has: onApp, destination: '/dashboard', permanent: false },
      {
        source: '/:path((?!dashboard(?:/|$)|api/|_next/|icon\\.svg).+)',
        has: onApp,
        destination: 'https://www.sunvalleycleaners.com/:path',
        permanent: false,
      },
      {
        source: '/locations/scottsdale-az',
        destination: '/',
        permanent: true,
      },
      {
        source: '/services/move-cleaning',
        destination: '/services/move-in-cleaning',
        permanent: true,
      },
    ]
  }
};

export default nextConfig;
