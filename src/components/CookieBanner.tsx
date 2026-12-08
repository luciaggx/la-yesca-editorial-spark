import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { alAbrirConfiguracion, guardarConsentimiento, leerConsentimiento } from "@/lib/consent";
import { abrirLegal } from "@/lib/legal";

/* Aviso de cookies según la Guía de la AEPD (2023):
   - Aceptar y Rechazar en la primera capa, con el mismo peso visual.
   - Configurar para elegir por finalidad.
   - Se puede volver a abrir desde "Configurar cookies" en el pie para cambiar o retirar el permiso. */

/* Mismo estilo para los tres botones: ninguno destaca sobre el otro */
const boton = "flex-1 py-2.5 border border-foreground texto-small transition-colors hover:bg-foreground hover:text-background";

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);
  const [configurando, setConfigurando] = useState(false);
  const [mapas, setMapas] = useState(false);

  useEffect(() => {
    if (!leerConsentimiento()) setVisible(true);
    return alAbrirConfiguracion(() => {
      setMapas(leerConsentimiento()?.mapas ?? false);
      setConfigurando(true);
      setVisible(true);
    });
  }, []);

  const elegir = (permitirMapas: boolean) => {
    guardarConsentimiento(permitirMapas);
    setVisible(false);
    setConfigurando(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Configuración de cookies"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-[80] bg-background shadow-2xl px-5 py-5"
        >
          {!configurando ? (
            <>
              <p className="texto-small mb-4">
                Solo usamos cookies técnicas, necesarias para que la web funcione. Si aceptas, también
                cargaremos el mapa de Google Maps, que instala cookies de Google.{" "}
                <button
                  onClick={() => abrirLegal("cookies")}
                  className="underline underline-offset-2 text-foreground hover:text-accent transition-colors"
                >
                  Política de cookies
                </button>
                {" "}·{" "}
                <button
                  onClick={() => abrirLegal("privacidad")}
                  className="underline underline-offset-2 text-foreground hover:text-accent transition-colors"
                >
                  Privacidad
                </button>
              </p>

              <div className="flex gap-2">
                <button onClick={() => elegir(false)} className={boton}>Rechazar</button>
                <button onClick={() => { setMapas(false); setConfigurando(true); }} className={boton}>Configurar</button>
                <button onClick={() => elegir(true)} className={boton}>Aceptar</button>
              </div>
            </>
          ) : (
            <>
              <p className="texto-small font-medium mb-3">Configurar cookies</p>

              <div className="texto-small border-t border-foreground/15 py-3 flex justify-between gap-4">
                <div>
                  <p className="font-medium">Técnicas</p>
                  <p className="opacity-75">Recuerdan tu elección de cookies y guardan la carta para que cargue rápido. Siempre activas.</p>
                </div>
                <span className="shrink-0 opacity-75">Activas</span>
              </div>

              <label className="texto-small border-y border-foreground/15 py-3 mb-4 flex justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-medium">Mapa de Google Maps</p>
                  <p className="opacity-75">Muestra dónde estamos. Google LLC puede instalar cookies y conocer tu dirección IP.</p>
                </div>
                <input
                  type="checkbox"
                  checked={mapas}
                  onChange={(e) => setMapas(e.target.checked)}
                  className="shrink-0 mt-1 w-4 h-4 accent-foreground"
                />
              </label>

              <div className="flex gap-2">
                <button onClick={() => elegir(false)} className={boton}>Rechazar todo</button>
                <button onClick={() => elegir(mapas)} className={boton}>Guardar</button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
