import { useEffect, useState } from "react";

/* Consentimiento de cookies (LSSI art. 22.2 y Guía de cookies de la AEPD).
   Lo único que necesita permiso es el mapa de Google Maps: hasta que se acepta,
   el mapa no se carga y Google no instala nada.
   La elección se guarda 12 meses; pasado ese tiempo se vuelve a preguntar.
   Si un día se añade otro servicio (analítica, píxeles…), se añade aquí una categoría,
   se sube VERSION para que todos vuelvan a elegir y se describe en la Política de Cookies. */

export type Consentimiento = {
  mapas: boolean;
  fecha: string;
  version: number;
};

export const CLAVE_CONSENTIMIENTO = "layesca_cookie_consent";
const VERSION = 2;
const DURACION_MS = 365 * 24 * 60 * 60 * 1000;
const EVENTO = "layesca:consent";
const EVENTO_ABRIR = "layesca:abrir-cookies";

export const leerConsentimiento = (): Consentimiento | null => {
  try {
    const crudo = localStorage.getItem(CLAVE_CONSENTIMIENTO);
    if (!crudo) return null;
    const c = JSON.parse(crudo) as Consentimiento;
    if (c.version !== VERSION) return null;
    if (Date.now() - new Date(c.fecha).getTime() > DURACION_MS) return null;
    return c;
  } catch {
    return null;
  }
};

export const guardarConsentimiento = (mapas: boolean) => {
  const c: Consentimiento = { mapas, fecha: new Date().toISOString(), version: VERSION };
  try { localStorage.setItem(CLAVE_CONSENTIMIENTO, JSON.stringify(c)); } catch { /* sin almacenamiento */ }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: c }));
};

/* Abre el panel de configuración desde cualquier sitio (p. ej. el enlace del pie) */
export const abrirConfiguracionCookies = () => window.dispatchEvent(new Event(EVENTO_ABRIR));

export const alAbrirConfiguracion = (fn: () => void) => {
  window.addEventListener(EVENTO_ABRIR, fn);
  return () => window.removeEventListener(EVENTO_ABRIR, fn);
};

export const useConsentimiento = () => {
  const [c, setC] = useState<Consentimiento | null>(leerConsentimiento);
  useEffect(() => {
    const actualizar = () => setC(leerConsentimiento());
    window.addEventListener(EVENTO, actualizar);
    window.addEventListener("storage", actualizar);
    return () => {
      window.removeEventListener(EVENTO, actualizar);
      window.removeEventListener("storage", actualizar);
    };
  }, []);
  return c;
};
