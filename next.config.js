/** @type {import('next').NextConfig} */
const nextConfig = {
    // Next.js 15+: `experimental.serverComponentsExternalPackages` pasó a ser `serverExternalPackages`.
    serverExternalPackages: ['sequelize'],
    // La página del curso de Personal Trainer pasa a ser la landing de compra (app/personal-trainer).
    // Solo ese curso: el resto de /cursos-formacion/[nombre] sigue igual. 308 (permanente).
    async redirects() {
        return [
            {
                source: '/cursos-formacion/Personal%20Trainer',
                destination: '/personal-trainer',
                permanent: true,
            },
            // La copia vieja del checkout ya no existe: sus links llevan al actual, con los mismos parámetros.
            {
                source: '/checkoutv2',
                destination: '/checkout',
                permanent: false,
            },
        ]
    },
    // El 404 del backoffice: proxy.js marca con esta cabecera los pedidos sin permiso y acá se los manda a una
    // dirección que no existe.
    async rewrites() {
        return {
            beforeFiles: [
                {
                    source: '/backoffice/:path*',
                    has: [{ type: 'header', key: 'x-sin-permiso' }],
                    destination: '/no-existe',
                },
            ],
        }
    },
    images: {
        // Next.js 16 solo permite quality 75 por defecto; el sitio usa quality={100} en varias imágenes.
        qualities: [75, 100],
        remotePatterns: [
          {
            protocol: 'https',
            hostname: 'source.unsplash.com',
          },
          {
            protocol: 'https',
            hostname: 'flagcdn.com',
          },
          {
            protocol: 'https',
            hostname: 'aceternity.com',
          },
        ],
      },

}

module.exports = nextConfig
