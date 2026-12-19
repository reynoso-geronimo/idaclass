"use client";

import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem } from "@/components/ui/accordion";
import { badgeVariants } from "@/components/ui/badge";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { cn } from "@/lib/utils";
import { METODOLOGIA, PRACTICAS, INSCRIPCION_HREF } from "./datos";
import Carril from "./carril";
import { Revelar } from "./movimiento";
import { BotonHome, Disco, Golpe, Trama, bajada, bloque, envoltura, h2 } from "./ui";

/**
 * Desplegable del home (también lo usa preguntas.jsx): con la primera línea asomando mientras está cerrado.
 * Con `numero`, lleva adelante "01 |", como en la landing del stream.
 */
export function Desplegable({ value, numero, titulo, badge, asoma, children, className }) {
  return (
    <AccordionItem
      value={value}
      className={cn(
        "rounded-[14px] border border-[rgb(11_34_51/0.1)] bg-white shadow-[0_1px_2px_rgb(11_34_51/0.07),0_16px_36px_-14px_rgb(14_74_99/0.38)] transition-colors data-[state=open]:border-[rgb(31_179_229/0.6)]",
        className
      )}
    >
      <AccordionPrimitive.Header className="flex">
        <AccordionPrimitive.Trigger className="group grid min-h-11 flex-1 grid-cols-[minmax(0,1fr)_32px] items-start gap-x-3.5 gap-y-1 rounded-[14px] py-3 pl-[18px] pr-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-celeste">
          <span className="flex items-center text-[17px] font-medium leading-[1.35] text-home-fondo lg:text-[18px]">
            {numero && (
              <span className="mr-3 shrink-0 border-r border-[rgb(11_34_51/0.18)] pr-3 text-[26px] font-bold leading-none tracking-[-0.02em] text-home-celeste-hondo lg:text-[30px]">
                {String(numero).padStart(2, "0")}
              </span>
            )}
            <span>
              {titulo}
              {badge && (
                <span className={cn(badgeVariants({ variant: "outline" }), "ml-2.5 -translate-y-0.5 rounded-full border-home-celeste-hondo px-2.5 py-0 text-[12px] font-medium text-home-celeste-hondo")}>{badge}</span>
              )}
            </span>
          </span>
          <span className="col-start-2 row-start-1 grid size-8 place-content-center rounded-full border border-[rgb(11_34_51/0.16)] text-home-fondo transition-[transform,background-color,border-color,color] duration-200 group-data-[state=open]:rotate-180 group-data-[state=open]:border-home-celeste group-data-[state=open]:bg-home-celeste">
            <ChevronDown className="size-4" />
          </span>
          {asoma && (
            <span className="col-start-1 line-clamp-1 text-[15px] font-medium leading-[1.5] text-home-tinta group-data-[state=open]:hidden">
              {asoma}
            </span>
          )}
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionContent className="px-[18px] pb-5 text-[15px] font-medium leading-[1.6] text-home-tinta lg:text-[16px]">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

/** 4 · Metodología: los desplegables, el primero abierto con la fila de prácticas. */
export default function Metodologia() {
  return (
    <section id="diferencias" className={`relative overflow-x-clip ${bloque} lg:pb-9`}>
      <Disco className="-left-[210px] bottom-10 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <Trama className="-right-[60px] top-0" />
      <div className={`${envoltura} lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-6`}>
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <Golpe />
          <Revelar as="h2" demora={0.08} className={h2}>
            Estudiá con una <strong>metodología moderna</strong>
          </Revelar>
          <Revelar as="p" demora={0.14} className={bajada}>
            Aprendé con dinámicas reales pensadas para transformar la teoría en criterio, habilidades y práctica profesional.
          </Revelar>
          <div className="mt-8 hidden lg:flex">
            <BotonHome href={INSCRIPCION_HREF}>Inscribirme ahora</BotonHome>
          </div>
        </div>

        <Accordion type="single" collapsible defaultValue="practicas" className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-2.5 lg:col-span-7 lg:mt-0">
          {METODOLOGIA.map((m, i) => (
            <Revelar key={m.id} demora={0.24 + i * 0.07}>
              <Desplegable value={m.id} numero={i + 1} titulo={m.titulo} badge={m.badge} asoma={m.texto}>
                <p>{m.texto}</p>
                {m.conPracticas && (
                  <div className="mt-4">
                    <Carril etiqueta="Práctica" className="lg:grid-cols-4 lg:gap-4">
                      {PRACTICAS.map((f) => (
                        <li key={f.foto} className="w-[62vw] max-w-[240px] lg:w-auto">
                          <figure>
                            <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                              <Image src={f.foto} alt={f.alt} fill sizes="(min-width: 1024px) 220px, 62vw" className="object-cover" />
                            </div>
                            <figcaption className="mt-2 text-[13px] leading-[1.45] text-home-tinta">{f.texto}</figcaption>
                          </figure>
                        </li>
                      ))}
                    </Carril>
                  </div>
                )}
              </Desplegable>
            </Revelar>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
