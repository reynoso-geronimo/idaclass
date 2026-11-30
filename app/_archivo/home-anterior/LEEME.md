# Home anterior (archivado el 2026-11-30)

El home que estaba en `app/(home)` hasta que se reemplazó por el home nuevo (copia del demo de Facundo Leston).
La carpeta empieza con `_`, así que Next.js no la publica como ruta: queda solo como respaldo.

Los imports relativos (`../../components/...`, `../../../public/...`) se pasaron a `@/` para que sigan resolviendo desde acá.

Para volver a usarlo: mover `page.jsx` y `_components/` de vuelta a `app/(home)/` (y archivar el home nuevo de la misma forma).
El home nuevo oculta en `/` el botón flotante global de WhatsApp (`components/contacto.jsx`); al restaurar este, sacar `pathname === "/"` de ese chequeo.
