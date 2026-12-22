"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";

const MAX = 8 * 1024 * 1024; // el servidor vuelve a controlarlo (lib/comprobantes.js)

/** Carga del comprobante de transferencia: foto o PDF, hasta 8 MB. */
export default function Comprobante({ token, yaSubido }) {
  const router = useRouter();
  const archivo = useRef(null);
  const [nombre, setNombre] = useState("");
  const [estado, setEstado] = useState({ tipo: "", texto: "" });
  const [subiendo, setSubiendo] = useState(false);

  const subir = async (e) => {
    e.preventDefault();
    const f = archivo.current?.files?.[0];
    if (!f) return setEstado({ tipo: "error", texto: "Elegí el archivo del comprobante." });
    if (f.size > MAX) return setEstado({ tipo: "error", texto: "El archivo pesa más de 8 MB. Probá con una foto o un PDF más liviano." });
    setSubiendo(true);
    setEstado({ tipo: "", texto: "" });
    try {
      const datos = new FormData();
      datos.append("archivo", f);
      const r = await fetch(`/api/inscripciones/${token}/comprobante`, { method: "POST", body: datos });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "No pudimos subir el comprobante. Probá de nuevo.");
      setEstado({ tipo: "ok", texto: "Comprobante recibido." });
      setNombre("");
      if (archivo.current) archivo.current.value = "";
      router.refresh();
    } catch (error) {
      setEstado({ tipo: "error", texto: error.message });
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <form onSubmit={subir} className="mt-3 grid gap-3">
      <label className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[rgb(11_34_51/0.3)] bg-home-luz px-4 py-3 text-[15px] font-medium text-home-fondo focus-within:ring-2 focus-within:ring-home-celeste">
        <Upload aria-hidden="true" className="size-5 shrink-0 text-home-celeste-hondo" />
        <span className="min-w-0 break-all">{nombre || (yaSubido ? "Elegir otro archivo (reemplaza al anterior)" : "Elegir foto o PDF del comprobante")}</span>
        <input
          ref={archivo}
          type="file"
          name="archivo"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="sr-only"
          onChange={(e) => {
            setNombre(e.target.files?.[0]?.name || "");
            setEstado({ tipo: "", texto: "" });
          }}
        />
      </label>
      <button
        type="submit"
        disabled={subiendo}
        className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-home-celeste px-4 text-[16px] font-bold text-home-fondo outline-none transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-home-fondo focus-visible:ring-offset-2 disabled:opacity-70"
      >
        {subiendo && <Loader2 aria-hidden="true" className="size-5 animate-spin" />}
        {subiendo ? "Subiendo…" : "Enviar comprobante"}
      </button>
      <p role="status" className={estado.tipo === "error" ? "text-[14px] font-bold text-[#D9480F]" : "text-[14px] font-bold text-[#2B8A3E]"}>
        {estado.texto}
      </p>
      <p className="text-[13px] font-medium text-home-tinta">JPG, PNG, WEBP o PDF, hasta 8 MB.</p>
    </form>
  );
}
