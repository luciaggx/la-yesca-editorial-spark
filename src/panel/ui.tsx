import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

/* Piezas pequeñas del panel: campos grandes y fáciles de tocar en el móvil */

export const TINTA = "#1A1D15";
export const VERDE = "#2A3320";

const claseCampo =
  "w-full rounded-md border border-[#1A1D15]/20 bg-white px-3 py-2.5 text-[16px] text-[#1A1D15] " +
  "placeholder:text-[#1A1D15]/35 focus:outline-none focus:ring-2 focus:ring-[#2A3320]/40 focus:border-[#2A3320]";

export const Campo = ({
  etiqueta,
  valor,
  onCambio,
  placeholder,
  tipo = "text",
  ayuda,
  className = "",
  negrita = false,
  sugerencias,
}: {
  etiqueta?: string;
  valor: string;
  onCambio: (v: string) => void;
  placeholder?: string;
  tipo?: "text" | "url" | "number";
  ayuda?: string;
  className?: string;
  negrita?: boolean;
  sugerencias?: string;   /* id de un <datalist> con valores que se proponen al escribir */
}) => (
  <label className={`block ${className}`}>
    {etiqueta && <span className="block text-[13px] font-medium text-[#1A1D15]/70 mb-1">{etiqueta}</span>}
    <input
      type={tipo}
      inputMode={tipo === "number" ? "decimal" : undefined}
      value={valor}
      placeholder={placeholder}
      list={sugerencias}
      onChange={(e) => onCambio(e.target.value)}
      className={`${claseCampo} ${negrita ? "font-medium text-[17px]" : ""}`}
    />
    {ayuda && <span className="block text-[12px] text-[#1A1D15]/55 mt-1">{ayuda}</span>}
  </label>
);

export const Texto = ({
  etiqueta,
  valor,
  onCambio,
  placeholder,
  filas = 3,
  ayuda,
}: {
  etiqueta?: string;
  valor: string;
  onCambio: (v: string) => void;
  placeholder?: string;
  filas?: number;
  ayuda?: string;
}) => (
  <label className="block">
    {etiqueta && <span className="block text-[13px] font-medium text-[#1A1D15]/70 mb-1">{etiqueta}</span>}
    <textarea
      value={valor}
      rows={filas}
      placeholder={placeholder}
      onChange={(e) => onCambio(e.target.value)}
      className={`${claseCampo} resize-y leading-relaxed`}
    />
    {ayuda && <span className="block text-[12px] text-[#1A1D15]/55 mt-1">{ayuda}</span>}
  </label>
);

const BotonIcono = ({
  titulo,
  onClick,
  disabled,
  peligro,
  children,
}: {
  titulo: string;
  onClick: () => void;
  disabled?: boolean;
  peligro?: boolean;
  children: ReactNode;
}) => (
  <button
    type="button"
    title={titulo}
    aria-label={titulo}
    onClick={onClick}
    disabled={disabled}
    className={`grid place-items-center w-10 h-10 rounded-md border border-transparent transition-colors disabled:opacity-25 disabled:pointer-events-none ${
      peligro ? "text-[#A33A2C] hover:bg-[#A33A2C]/10" : "text-[#1A1D15]/70 hover:bg-[#1A1D15]/[0.06]"
    }`}
  >
    {children}
  </button>
);

/* Subir, bajar y quitar un elemento de una lista */
export const Acciones = ({
  indice,
  total,
  onMover,
  onBorrar,
  que,
}: {
  indice: number;
  total: number;
  onMover: (de: number, a: number) => void;
  onBorrar: () => void;
  que: string;
}) => (
  <div className="flex shrink-0">
    <BotonIcono titulo={`Subir ${que}`} onClick={() => onMover(indice, indice - 1)} disabled={indice === 0}>
      <ChevronUp className="w-5 h-5" />
    </BotonIcono>
    <BotonIcono titulo={`Bajar ${que}`} onClick={() => onMover(indice, indice + 1)} disabled={indice === total - 1}>
      <ChevronDown className="w-5 h-5" />
    </BotonIcono>
    <BotonIcono titulo={`Quitar ${que}`} onClick={onBorrar} peligro>
      <Trash2 className="w-[18px] h-[18px]" />
    </BotonIcono>
  </div>
);

export const BotonAnadir = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-2 rounded-md border border-dashed border-[#2A3320]/50 px-4 py-2.5 text-[15px] text-[#2A3320] hover:bg-[#2A3320]/[0.06] transition-colors"
  >
    <Plus className="w-4 h-4" />
    {children}
  </button>
);

export const Tarjeta = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-lg bg-[#FBFAF4] border border-[#1A1D15]/10 shadow-[0_1px_2px_rgba(26,29,21,0.06)] ${className}`}>
    {children}
  </div>
);

/* Cabecera de una tarjeta: el nombre de lo que se edita a la izquierda y los botones a la derecha */
export const Cabecera = ({ etiqueta, children }: { etiqueta: string; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-2 -mt-1.5 mb-1">
    <span className="text-[13px] font-medium text-[#1A1D15]/70">{etiqueta}</span>
    {children}
  </div>
);
