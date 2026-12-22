import { notFound } from "next/navigation";
import Inscripcion, { ESTADOS } from "@/models/Inscripcion";
import { emailBackoffice } from "@/lib/backoffice";
import { revisarInscripcion } from "./actions";

/**
 * Inscripciones del checkout sin registro (preventa de Personal Trainer): datos, plan, monto, estado y comprobante.
 * A diferencia del resto del backoffice, exige sesión con un email de BACKOFFICE_EMAILS (lib/backoffice.js):
 * acá hay DNI y comprobantes bancarios. Sin permiso responde 404.
 */
export const dynamic = "force-dynamic";
export const metadata = { title: "Inscripciones | Backoffice", robots: { index: false, follow: false } };

const pesos = (n) => "$" + Number(n).toLocaleString("es-AR");
const fecha = (d) => (d ? new Date(d).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "short", timeStyle: "short" }) : "");
const color = { pagada: "bg-green-100 text-green-800", comprobante_recibido: "bg-amber-100 text-amber-900", rechazada: "bg-red-100 text-red-800", pendiente_pago: "bg-gray-100 text-gray-700" };
const boton = "rounded-md px-3 py-1.5 text-sm font-semibold text-white";

export default async function Inscripciones() {
  if (!(await emailBackoffice())) notFound();
  const filas = (await Inscripcion.findAll({ order: [["id", "DESC"]], limit: 500 })).map((f) => f.toJSON());

  return (
    <main className="container py-6">
      <h1 className="text-2xl font-bold">Inscripciones</h1>
      <p className="mt-1 text-sm text-gray-600">{filas.length} inscripciones, las más nuevas primero. Las de tarjeta se confirman solas cuando Nave avisa el pago.</p>
      <div className="mt-4 overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              {["#", "Fecha", "Alumno", "Contacto", "Sede", "Pago", "Hoy", "Total", "Estado", "Comprobante", "Revisión"].map((t) => (
                <th key={t} scope="col" className="px-3 py-2">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {filas.map((f) => (
              <tr key={f.id} className="align-top">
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
                  {f.medio === "tarjeta" ? "Tarjeta" : "Transferencia"}
                  <br />
                  {f.plan === "cuotas" ? "Cuotas" : "Un pago"}
                </td>
                <td className="whitespace-nowrap px-3 py-2 font-semibold">{pesos(f.monto_hoy)}</td>
                <td className="whitespace-nowrap px-3 py-2">{pesos(f.monto_total)}</td>
                <td className="px-3 py-2">
                  <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${color[f.estado] || ""}`}>{ESTADOS[f.estado] || f.estado}</span>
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
                    <a href={`/backoffice/inscripciones/${f.id}/comprobante`} target="_blank" rel="noopener" className="font-semibold text-blue-700 underline">
                      Ver
                    </a>
                  ) : (
                    "—"
                  )}
                  {f.comprobante_subido_at && <span className="block text-xs text-gray-500">{fecha(f.comprobante_subido_at)}</span>}
                </td>
                <td className="px-3 py-2">
                  {f.medio === "transferencia" && ["comprobante_recibido", "rechazada"].includes(f.estado) && (
                    <form action={revisarInscripcion} className="flex gap-2">
                      <input type="hidden" name="id" value={f.id} />
                      <button name="estado" value="pagada" className={`${boton} bg-green-700`}>
                        Aprobar
                      </button>
                      {f.estado !== "rechazada" && (
                        <button name="estado" value="rechazada" className={`${boton} bg-red-700`}>
                          Rechazar
                        </button>
                      )}
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {!filas.length && (
              <tr>
                <td colSpan={11} className="px-3 py-8 text-center text-gray-500">
                  Todavía no hay inscripciones.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
