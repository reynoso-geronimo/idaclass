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
        ]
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
