import type { WineType } from "@/data/bodega";

/* Botella dibujada para los vinos que aún no tienen foto. El color del vidrio
   y del vino cambia según el tipo. */
const colores: Record<WineType, { vidrio: string; capsula: string }> = {
  espumoso: { vidrio: "#7E8A5A", capsula: "#C2A65A" },
  blanco: { vidrio: "#C9C79A", capsula: "#8C8A6A" },
  naranja: { vidrio: "#C98E4E", capsula: "#7A5A3A" },
  rosado: { vidrio: "#E2A39A", capsula: "#B9867E" },
  tinto: { vidrio: "#5E2A2E", capsula: "#2E2A26" },
  generoso: { vidrio: "#A8763A", capsula: "#4A3A2A" },
  vermut: { vidrio: "#7A3A2A", capsula: "#2E2A26" },
  dulce: { vidrio: "#C9A24A", capsula: "#6A5A3A" },
};

const cuerpo =
  "M135 60 h30 v110 q0 30 30 55 q15 13 15 40 v200 q0 10 -10 10 h-100 q-10 0 -10 -10 v-200 q0 -27 15 -40 q30 -25 30 -55 z";

const BotellaDibujada = ({ tipo, className }: { tipo: WineType; className?: string }) => {
  const { vidrio, capsula } = colores[tipo];
  return (
    <svg viewBox="0 0 300 500" className={className} aria-hidden="true">
      <path d={cuerpo} fill={vidrio} stroke="#141414" strokeWidth="3" strokeLinejoin="round" />
      <rect
        x="131"
        y={tipo === "espumoso" ? 52 : 56}
        width="38"
        height={tipo === "espumoso" ? 90 : 56}
        rx="3"
        fill={capsula}
        stroke="#141414"
        strokeWidth="3"
      />
      <rect x="102" y="300" width="96" height="112" fill="#F4F1E6" stroke="#141414" strokeWidth="2.5" />
      <line x1="118" y1="336" x2="182" y2="336" stroke="#141414" strokeWidth="2.5" />
      <line x1="126" y1="352" x2="174" y2="352" stroke="#141414" strokeOpacity="0.5" strokeWidth="2" />
      <line x1="126" y1="364" x2="174" y2="364" stroke="#141414" strokeOpacity="0.5" strokeWidth="2" />
      <path d="M104 272 v170" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round" fill="none" />
    </svg>
  );
};

export default BotellaDibujada;
