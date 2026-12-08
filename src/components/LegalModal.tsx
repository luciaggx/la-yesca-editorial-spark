import { useEffect, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ACTUALIZADO, TITULAR, type TipoLegal } from "@/lib/legal";
import { CLAVE_CONSENTIMIENTO, abrirConfiguracionCookies } from "@/lib/consent";

interface LegalModalProps {
  open: boolean;
  onClose: () => void;
  type: TipoLegal | null;
}

/* Un dato del titular que aún falta se ve marcado, para que no se publique sin completar */
const dato = (valor: string) =>
  valor || <span className="bg-yellow-200 text-black px-1">[pendiente de completar]</span>;

const H3 = ({ children }: { children: ReactNode }) => (
  <h3 className="font-semibold text-base mb-2 mt-6">{children}</h3>
);

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{children}</a>
);

const Titular = () => (
  <p className="mb-4">
    <strong>{TITULAR.nombre}</strong><br />
    NIF: {dato(TITULAR.nif)}<br />
    Domicilio: {TITULAR.domicilio}<br />
    Email: {TITULAR.email} · Teléfono: {TITULAR.telefono}
  </p>
);

const Fecha = () => <p className="mt-8 text-xs opacity-60">Última actualización: {ACTUALIZADO}.</p>;

/* ───────────── Aviso legal (LSSI, art. 10) ───────────── */
const avisoLegalContent = (
  <>
    <h2 className="font-display text-2xl mb-6">Aviso legal</h2>

    <p className="mb-4">En cumplimiento del artículo 10 de la Ley 34/2002, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI), se informa de los datos del titular de esta web{TITULAR.web && <> ({TITULAR.web})</>}.</p>

    <H3>1. Titular</H3>
    <Titular />
    <p className="mb-4">Datos registrales: {dato(TITULAR.registro)}</p>

    <H3>2. Objeto</H3>
    <p className="mb-4">Esta web presenta el restaurante La Yesca: su carta, bodega, eventos, menús para regalar y para llevar, y los medios para reservar mesa y ponerse en contacto. Navegar por ella atribuye la condición de usuario e implica aceptar este aviso legal.</p>

    <H3>3. Precios e información</H3>
    <p className="mb-4">Los precios de la carta, la bodega y los menús son informativos e incluyen IVA. Pueden cambiar sin previo aviso; en caso de diferencia prevalecen los vigentes en el establecimiento en el momento del consumo. Si tienes alguna alergia o intolerancia alimentaria, pide información al personal antes de pedir.</p>
    <p className="mb-4">Las reservas se gestionan a través de plataformas de terceros (Google Reserve y TheFork) y la compra de menús para regalar o llevar, en su caso, a través de la plataforma de venta enlazada; en ellas se aplican sus propias condiciones. El establecimiento dispone de hojas de reclamaciones a disposición de los clientes.</p>

    <H3>4. Propiedad intelectual e industrial</H3>
    <p className="mb-4">Los textos, fotografías, ilustraciones, logotipos, vídeos y diseño de esta web pertenecen a su titular o se usan con permiso o bajo licencia. No se permite su reproducción, distribución o transformación con fines comerciales sin autorización expresa. Las obras de dominio público que se usan se identifican en el pie de la página.</p>

    <H3>5. Responsabilidad</H3>
    <p className="mb-4">El titular procura que la información sea correcta y esté actualizada, pero no garantiza la ausencia de errores ni la disponibilidad continua de la web. Los enlaces a sitios de terceros (Google, TheFork, Instagram y otros) se ofrecen por comodidad; el titular no se responsabiliza de su contenido ni de sus políticas de privacidad.</p>

    <H3>6. Ley aplicable</H3>
    <p className="mb-4">Este aviso legal se rige por la legislación española. Para cualquier controversia, y salvo que la normativa de consumidores disponga otra cosa, serán competentes los juzgados y tribunales del domicilio del usuario.</p>

    <Fecha />
  </>
);

/* ───────────── Política de privacidad (RGPD art. 13, LOPDGDD) ───────────── */
const privacidadContent = (
  <>
    <h2 className="font-display text-2xl mb-6">Política de privacidad</h2>

    <p className="mb-4">De acuerdo con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), te explicamos qué datos personales tratamos, para qué y qué derechos tienes. Esta web no tiene formularios ni cuentas de usuario: solo tratamos los datos que tú nos envías por correo, teléfono o en las plataformas de reserva y compra.</p>

    <H3>1. Responsable del tratamiento</H3>
    <Titular />

    <H3>2. Qué datos tratamos y para qué</H3>
    <ul className="list-disc pl-5 mb-4 space-y-2">
      <li><strong>Consultas y eventos.</strong> Si nos escribes o llamas, usamos tu nombre, email, teléfono y lo que nos cuentes para responderte y, en su caso, preparar el presupuesto del evento.</li>
      <li><strong>Reservas.</strong> Si reservas por Google Reserve o TheFork, esas plataformas nos facilitan tu nombre, teléfono, fecha y número de comensales para gestionar la reserva. Cada plataforma trata tus datos también como responsable propio, según su política de privacidad.</li>
      <li><strong>Menús para regalar o llevar.</strong> Si compras a través de la plataforma de venta enlazada, recibimos los datos necesarios para preparar el pedido o canjear el menú. La plataforma trata los datos de pago; nosotros nunca los vemos.</li>
      <li><strong>Navegación.</strong> El servidor que aloja la web registra de forma técnica datos como la dirección IP para servir las páginas y protegerlas. Si aceptas el mapa, Google recibe además los datos que se explican en la Política de cookies.</li>
    </ul>
    <p className="mb-4">No enviamos publicidad ni comunicaciones comerciales, no elaboramos perfiles y no tomamos decisiones automatizadas sobre ti.</p>

    <H3>3. Base legal</H3>
    <ul className="list-disc pl-5 mb-4 space-y-1">
      <li>Reservas, pedidos y presupuestos: la ejecución de un contrato o de medidas precontractuales que nos pides (art. 6.1.b RGPD).</li>
      <li>Facturación y obligaciones fiscales: el cumplimiento de obligaciones legales (art. 6.1.c RGPD).</li>
      <li>Responder consultas y la seguridad de la web: nuestro interés legítimo en atenderte y en que la web funcione de forma segura (art. 6.1.f RGPD).</li>
      <li>Mapa de Google Maps: tu consentimiento, que puedes retirar cuando quieras (art. 6.1.a RGPD).</li>
    </ul>

    <H3>4. Cuánto tiempo los guardamos</H3>
    <ul className="list-disc pl-5 mb-4 space-y-1">
      <li>Consultas: el tiempo necesario para responderte y, como máximo, un año.</li>
      <li>Reservas: hasta que se celebra la reserva y, después, el plazo necesario para atender posibles reclamaciones.</li>
      <li>Facturas y datos contables: los plazos que exige la ley (en general, 6 años según el Código de Comercio).</li>
    </ul>

    <H3>5. Con quién se comparten</H3>
    <p className="mb-2">No vendemos ni cedemos tus datos. Solo acceden a ellos, por cuenta nuestra y con contrato de encargo, los proveedores que necesitamos para funcionar:</p>
    <ul className="list-disc pl-5 mb-4 space-y-1">
      <li>Google (correo electrónico y, si lo aceptas, el mapa).</li>
      <li>GitHub, Inc. (alojamiento de la web).</li>
      <li>Nuestra asesoría fiscal y contable, y las Administraciones Públicas cuando lo exija la ley.</li>
    </ul>

    <H3>6. Transferencias internacionales</H3>
    <p className="mb-4">Google LLC y GitHub, Inc. están en Estados Unidos y están adheridas al Marco de Privacidad de Datos UE-EE. UU., reconocido por la Comisión Europea como garantía adecuada (Decisión de 10 de julio de 2023).</p>

    <H3>7. Tus derechos</H3>
    <p className="mb-4">Puedes pedirnos acceder a tus datos, rectificarlos o suprimirlos, oponerte a su tratamiento, limitarlo, pedir su portabilidad y retirar tu consentimiento cuando quieras, escribiendo a <strong>{TITULAR.email}</strong> o a nuestra dirección postal. Te responderemos en el plazo de un mes. Si no quedas satisfecho, puedes reclamar ante la Agencia Española de Protección de Datos (<Ext href="https://www.aepd.es">www.aepd.es</Ext>).</p>

    <H3>8. Menores</H3>
    <p className="mb-4">Los menores de 14 años no deben enviarnos datos personales sin el consentimiento de sus padres o tutores.</p>

    <H3>9. Seguridad</H3>
    <p className="mb-4">Aplicamos medidas técnicas y organizativas adecuadas para proteger tus datos frente a pérdida, uso indebido o acceso no autorizado.</p>

    <Fecha />
  </>
);

/* ───────────── Política de cookies (LSSI art. 22.2, Guía AEPD 2023) ───────────── */
const cookiesContent = (
  <>
    <h2 className="font-display text-2xl mb-6">Política de cookies</h2>

    <p className="mb-4">Las cookies son pequeños archivos que una web guarda en tu dispositivo. Aquí incluimos también tecnologías parecidas, como el almacenamiento local del navegador (localStorage).</p>

    <p className="mb-4"><strong>En resumen:</strong> no usamos cookies de analítica ni de publicidad. Solo usamos las técnicas imprescindibles y, si tú lo aceptas, el mapa de Google Maps. Hasta que lo aceptes, el mapa no se carga y Google no instala nada.</p>

    <H3>Qué usamos</H3>
    <div className="overflow-x-auto mb-6">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-foreground/20">
            <th className="text-left py-2 pr-4 font-semibold">Nombre y titular</th>
            <th className="text-left py-2 pr-4 font-semibold">Finalidad</th>
            <th className="text-left py-2 pr-4 font-semibold">Tipo</th>
            <th className="text-left py-2 font-semibold">Duración</th>
          </tr>
        </thead>
        <tbody className="text-foreground/70 align-top">
          <tr className="border-b border-foreground/10">
            <td className="py-2 pr-4 text-foreground">{CLAVE_CONSENTIMIENTO}<br /><span className="opacity-70">Propia</span></td>
            <td className="py-2 pr-4">Recordar si aceptaste o rechazaste el mapa, para no volver a preguntarte.</td>
            <td className="py-2 pr-4">Técnica. No necesita consentimiento.</td>
            <td className="py-2">12 meses</td>
          </tr>
          <tr className="border-b border-foreground/10">
            <td className="py-2 pr-4 text-foreground">la-yesca-carta<br /><span className="opacity-70">Propia</span></td>
            <td className="py-2 pr-4">Guardar la última versión de la carta para que se vea al instante.</td>
            <td className="py-2 pr-4">Técnica. No necesita consentimiento.</td>
            <td className="py-2">Hasta que borres los datos del navegador</td>
          </tr>
          <tr className="border-b border-foreground/10">
            <td className="py-2 pr-4 text-foreground">NID, AEC, SOCS y otras<br /><span className="opacity-70">Google LLC (terceros)</span></td>
            <td className="py-2 pr-4">Mostrar el mapa de Google Maps. Google puede usarlas también para sus propios fines.</td>
            <td className="py-2 pr-4">De terceros. Solo con tu consentimiento.</td>
            <td className="py-2">Hasta 13 meses</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p className="mb-4">Más información sobre las cookies de Google en su <Ext href="https://policies.google.com/technologies/cookies?hl=es">política de cookies</Ext> y su <Ext href="https://policies.google.com/privacy?hl=es">política de privacidad</Ext>. Las transferencias de datos a Google LLC (EE. UU.) se amparan en el Marco de Privacidad de Datos UE-EE. UU.</p>

    <H3>Cómo aceptar, rechazar o cambiar tu elección</H3>
    <p className="mb-4">Al entrar por primera vez puedes aceptar, rechazar o configurar. Puedes cambiar de opinión o retirar tu consentimiento cuando quieras, igual de fácil, desde aquí:</p>
    <button
      type="button"
      onClick={abrirConfiguracionCookies}
      className="mb-4 px-4 py-2 border border-foreground text-foreground hover:bg-foreground hover:text-background transition-colors"
    >
      Configurar cookies
    </button>
    <p className="mb-2">Tu elección se guarda 12 meses; después te lo volveremos a preguntar. También puedes borrar o bloquear las cookies desde tu navegador:</p>
    <ul className="list-disc pl-5 mb-4 space-y-1">
      <li><Ext href="https://support.google.com/chrome/answer/95647?hl=es">Chrome</Ext></li>
      <li><Ext href="https://support.mozilla.org/es/kb/Borrar%20cookies">Firefox</Ext></li>
      <li><Ext href="https://support.apple.com/es-es/105082">Safari</Ext></li>
      <li><Ext href="https://support.microsoft.com/es-es/microsoft-edge/eliminar-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09">Edge</Ext></li>
    </ul>

    <H3>Enlaces a otras webs</H3>
    <p className="mb-4">Al pulsar en los enlaces de Google Reserve, TheFork, Instagram o la plataforma de venta sales de esta web; allí se aplican sus propias políticas de cookies.</p>

    <H3>Contacto</H3>
    <p className="mb-4">Para cualquier duda, escríbenos a <strong>{TITULAR.email}</strong>.</p>

    <Fecha />
  </>
);

const titulos: Record<TipoLegal, string> = {
  "aviso-legal": "Aviso legal",
  privacidad: "Política de privacidad",
  cookies: "Política de cookies",
};

const contenidos: Record<TipoLegal, ReactNode> = {
  "aviso-legal": avisoLegalContent,
  privacidad: privacidadContent,
  cookies: cookiesContent,
};

const LegalModal = ({ open, onClose, type }: LegalModalProps) => {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && type && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[90] bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={titulos[type]}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed inset-x-4 bottom-0 top-16 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl z-[91] bg-background border border-foreground/10 rounded-t-2xl md:rounded-2xl shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-foreground/10 flex-shrink-0">
              <span className="font-body text-xs tracking-[0.2em] uppercase text-foreground/50">
                {titulos[type]}
              </span>
              <button
                onClick={onClose}
                className="p-1.5 rounded-sm text-foreground/50 hover:text-foreground hover:bg-foreground/5 transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="overflow-y-auto flex-1 px-6 py-6 text-sm text-foreground/80 leading-relaxed">
              {contenidos[type]}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LegalModal;
