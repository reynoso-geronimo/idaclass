import Link from "next/link";
import { notFound } from "next/navigation";
import Inscripcion, { ESTADOS } from "@/models/Inscripcion";
import { emailBackoffice } from "@/lib/backoffice";
import { revisarInscripcion } from "./actions";

/**
 * Inscripciones del checkout sin registro (preventa de Personal Trainer): datos, plan, monto, estado y comprobante.
 * A diferencia del resto del backoffice, exige sesión de Google con un email de BACKOFFICE_EMAILS (lib/backoffice.js):
 * acá hay DNI y comprobantes bancarios. Sin permiso responde 404.
 *
 * Dos listas:
 *  - "Para revisar": TODAS las que esperan una decisión (comprobante recibido o pago a revisar), sin tope y con la
 *    más vieja primero, para que ninguna quede fuera de vista por antigua.
 *  - "Todas": el historial completo, de a 100 por página.
 */
export const dynamic = "force-dynamic";
export const metadata = { title: "Inscripciones | Backoffice", robots: { index: false, follow: false } };

const POR_PAGINA = 100;
const PARA_REVISAR = ["comprobante_recibido", "pago_a_revisar"];
const COLUMNAS = ["#", "Fecha", "Alumno", "Contacto", "Sede", "Pago", "Hoy", "Total", "Estado", "Comprobante", "Decisión"];

const pesos = (n) => "$" + Number(n).toLocaleString("es-AR");
const fecha = (d) => (d ? new Date(d).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "short", timeStyle: "short" }) : "");
const color = {
  pagada: "bg-green-100 text-green-800",
  comprobante_recibido: "bg-amber-100 text-amber-900",
  pago_a_revisar: "bg-amber-100 text-amber-900",
  rechazada: "bg-red-100 text-red-800",
  pendiente_pago: "bg-gray-100 text-gray-700",
  pago_no_iniciado: "bg-gray-100 text-gray-500",
};
const boton = "rounded-md px-3 py-1.5 text-sm font-semibold text-white";

function Fila({ f, pagina }) {
  const transferencia = f.medio === "transferencia";
  return (
    <tr className="align-top">
      <td className="px-3 py-2">{f.id}</td>
      <td className="whitespace-nowrap px-3 py-2">{fecha(f.created_at)}</td>
      <td className="px-3 py-2">
        <b>
          {f.nombre} {f.apellido}
        </b>
        <br />
        DNI {f.dni}
      </td>
      <td className="px-3 py-2">
        {f.email}
        <br />
        {f.telefono}
      </td>
      <td className="px-3 py-2">{f.sede_nombre}</td>
      <td className="whitespace-nowrap px-3 py-2">
        {transferencia ? "Transferencia" : "Tarjeta"}
        <br />
        {f.plan === "cuotas" ? "Cuotas" : "Un pago"}
      </td>
      <td className="whitespace-nowrap px-3 py-2 font-semibold">{pesos(f.monto_hoy)}</td>
      <td className="whitespace-nowrap px-3 py-2">{pesos(f.monto_total)}</td>
      <td className="px-3 py-2">
        <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${color[f.estado] || ""}`}>{ESTADOS[f.estado] || f.estado}</span>
        {/* Para ubicar el pago en Nave: la referencia la genera el checkout y viaja con el pago (external_payment_id);
            el id de Nave aparece recién cuando llega su aviso. */}
        {!transferencia && f.external_payment_id && <span className="mt-1 block break-all text-xs text-gray-500">Ref. del pago: {f.external_payment_id}</span>}
        {f.payment_id_nave && <span className="mt-1 block break-all text-xs text-gray-500">Id en Nave: {f.payment_id_nave}</span>}
        {f.revisado_por && (
          <span className="mt-1 block text-xs text-gray-500">
            {f.revisado_por}
            <br />
            {fecha(f.revisado_at)}
          </span>
        )}
      </td>
      <td className="px-3 py-2">
        {f.comprobante_archivo ? (
          // El link lleva el archivo que se está listando: si el alumno subió otro, avisa en vez de mostrar el nuevo.
          <a href={`/backoffice/inscripciones/${f.id}/comprobante?v=${encodeURIComponent(f.comprobante_archivo)}`} target="_blank" rel="noopener" className="font-semibold text-blue-700 underline">
            Ver
          </a>
        ) : (
          "—"
        )}
        {f.comprobante_subido_at && <span className="block text-xs text-gray-500">{fecha(f.comprobante_subido_at)}</span>}
      </td>
      <td className="px-3 py-2">
        {transferencia && f.comprobante_archivo && ["comprobante_recibido", "rechazada"].includes(f.estado) && (
          <form action={revisarInscripcion} className="flex gap-2">
            <input type="hidden" name="id" value={f.id} />
            <input type="hidden" name="pagina" value={pagina} />
            {/* La decisión vale solo para este comprobante y este estado: si alguno cambió, el servidor no aplica nada. */}
            <input type="hidden" name="comprobante" value={f.comprobante_archivo} />
            <input type="hidden" name="estado" value={f.estado} />
            <button name="decision" value="aprobar" className={`${boton} bg-green-700`}>
              Aprobar
            </button>
            {f.estado === "comprobante_recibido" && (
              <button name="decision" value="rechazar" className={`${boton} bg-red-700`}>
                Rechazar
              </button>
            )}
          </form>
        )}
        {!transferencia && ["pendiente_pago", "pago_a_revisar"].includes(f.estado) && (
          <form action={revisarInscripcion}>
            <input type="hidden" name="id" value={f.id} />
            <input type="hidden" name="pagina" value={pagina} />
            <input type="hidden" name="estado" value={f.estado} />
            <button name="decision" value="confirmar_tarjeta" className={`${boton} bg-green-700`}>
              Confirmar pago
            </button>
            <span className="mt-1 block max-w-[220px] text-xs text-gray-500">
              {f.estado === "pago_a_revisar" ? "Nave aprobó un pago que no coincide con el monto esperado." : "Solo si Nave no lo confirmó solo."} Buscalo en Nave por la referencia del pago antes de confirmar.
            </span>
          </form>
        )}
      </td>
    </tr>
  );
}

function Tabla({ filas, pagina, vacio }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase text-gray-600">
          <tr>
            {COLUMNAS.map((t) => (
              <th key={t} scope="col" className="px-3 py-2">
                {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {filas.map((f) => (
            <Fila key={f.id} f={f} pagina={pagina} />
          ))}
          {!filas.length && (
            <tr>
              <td colSpan={COLUMNAS.length} className="px-3 py-8 text-center text-gray-500">
                {vacio}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default async function Inscripciones({ searchParams }) {
  if (!(await emailBackoffice())) notFound();
  const q = await searchParams;
  const pedida = Math.max(1, Math.floor(Number(q.pagina)) || 1);

  const [pendientes, total] = await Promise.all([
    // Por orden de llegada a la cola (a_revisar_desde), sea comprobante o pago con tarjeta.
    Inscripcion.findAll({ where: { estado: PARA_REVISAR }, order: [["a_revisar_desde", "ASC"], ["id", "ASC"]] }),
    Inscripcion.count(),
  ]);
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const pagina = Math.min(pedida, paginas);
  const todas = await Inscripcion.findAll({ order: [["id", "DESC"]], limit: POR_PAGINA, offset: (pagina - 1) * POR_PAGINA });
  const json = (filas) => filas.map((f) => f.toJSON());

  const aviso =
    q.aviso === "ok"
      ? ["border-green-300 bg-green-50 text-green-900", `Listo: se guardó la decisión sobre la inscripción #${Number(q.id) || ""}.`]
      : q.aviso === "conflicto"
        ? ["border-amber-400 bg-amber-50 text-amber-900", `No se aplicó nada a la inscripción #${Number(q.id) || ""}: cambió mientras la revisabas (el alumno subió otro comprobante o alguien más ya decidió). Mirala de nuevo acá abajo.`]
        : null;

  return (
    <main className="container py-6">
      <h1 className="text-2xl font-bold">Inscripciones</h1>
      {aviso && (
        <p role="status" className={`mt-3 rounded-lg border px-4 py-3 text-sm font-semibold ${aviso[0]}`}>
          {aviso[1]}
        </p>
      )}

      <h2 className="mt-6 text-lg font-bold">Para revisar ({pendientes.length})</h2>
      <p className="text-sm text-gray-600">Comprobantes recibidos y pagos con tarjeta a revisar, del más viejo al más nuevo.</p>
      <Tabla filas={json(pendientes)} pagina={pagina} vacio="No hay nada esperando revisión." />

      <h2 className="mt-8 text-lg font-bold">Todas ({total})</h2>
      <p className="text-sm text-gray-600">Las más nuevas primero. Las de tarjeta se confirman solas cuando Nave avisa el pago.</p>
      <Tabla filas={json(todas)} pagina={pagina} vacio="Todavía no hay inscripciones." />

      {paginas > 1 && (
        <nav aria-label="Páginas" className="mt-4 flex items-center gap-4 text-sm">
          {pagina > 1 ? (
            <Link href={`/backoffice/inscripciones?pagina=${pagina - 1}`} className="font-semibold text-blue-700 underline">
              Anterior
            </Link>
          ) : (
            <span className="text-gray-400">Anterior</span>
          )}
          <span>
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas ? (
            <Link href={`/backoffice/inscripciones?pagina=${pagina + 1}`} className="font-semibold text-blue-700 underline">
              Siguiente
            </Link>
          ) : (
            <span className="text-gray-400">Siguiente</span>
          )}
        </nav>
      )}
    </main>
  );
}
