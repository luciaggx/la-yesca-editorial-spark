import arbolSeta from "@/assets/arbol-seta.png";
import { irASeccion } from "@/lib/scroll";
import Reveal from "./Reveal";
import { abrirLegal } from "@/lib/legal";
import { abrirConfiguracionCookies, guardarConsentimiento, useConsentimiento } from "@/lib/consent";

const MAPA_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3035.8!2d-4.1478!3d40.5894!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd4000000000000%3A0x0!2sC.+San+Quint%C3%ADn%2C+4%2C+28200+San+Lorenzo+de+El+Escorial%2C+Madrid!5e0!3m2!1ses!2ses!4v1700000000000";
const ABRIR_EN_MAPS = "https://www.google.com/maps/search/?api=1&query=Calle+San+Quint%C3%ADn+4%2C+28200+San+Lorenzo+de+El+Escorial";

/* El mapa de Google instala cookies de terceros: solo se carga con permiso.
   Sin permiso se ve un hueco del mismo tamaño con la opción de cargarlo o abrirlo en Google Maps. */
const MapaConsentido = () => {
  const consentimiento = useConsentimiento();
  const clases = "w-full h-[210px] md:h-[460px]";

  if (consentimiento?.mapas) {
    return (
      <iframe
        title="Ubicación La Yesca"
        src={MAPA_URL}
        width="100%"
        height="460"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={clases}
      />
    );
  }

  return (
    <div className={`${clases} bg-background/60 border border-foreground/15 flex flex-col items-center justify-center text-center gap-4 px-6`}>
      <p className="texto-small max-w-xs">
        El mapa lo ofrece Google Maps, que instala cookies de Google. Lo cargamos solo si nos das permiso.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => guardarConsentimiento(true)} className="texto-small px-4 py-2 border border-foreground hover:bg-foreground hover:text-background transition-colors">
          Cargar el mapa
        </button>
        <a href={ABRIR_EN_MAPS} target="_blank" rel="noopener noreferrer" className="texto-small px-4 py-2 border border-foreground hover:bg-foreground hover:text-background transition-colors">
          Abrir en Google Maps
        </a>
      </div>
    </div>
  );
};

const menu = [
  { label: "La Carta", id: "carta" },
  { label: "La Bodega", id: "bodega" },
  { label: "Regala La Yesca", id: "regala" },
  { label: "Eventos", id: "eventos" },
  { label: "Delivery", id: "a-domicilio" },
  { label: "Take Away", id: "delivery" },
  { label: "Reservas", id: "reservas" },
];

const FooterSection = () => (
  <footer id="contacto">
    <div className="seccion bg-tono">
      <div className="marco grid md:grid-cols-12 gap-x-6 gap-y-6 md:gap-y-12 md:items-start">
        <Reveal className="md:col-span-5">
          <h2 className="texto-titulo mb-3 md:mb-8">¿Dónde estamos?</h2>
          <p className="texto-cuerpo mb-4 md:mb-8">
            La Yesca está en pleno corazón de San Lorenzo de El Escorial, escondida en un
            pequeño callejón de granito, justo detrás del mercado municipal.
          </p>
          <p className="texto-lead">Calle San Quintín, 4</p>
          <p className="texto-cuerpo mb-3 md:mb-6">28200 San Lorenzo de El Escorial, Madrid</p>
          <a href="tel:+34686186079" className="enlace texto-cuerpo block w-fit mb-2 md:mb-3">
            686 186 079
          </a>
          <a href="mailto:layescataberna@gmail.com" className="enlace texto-cuerpo">
            layescataberna@gmail.com
          </a>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-6 md:col-start-7">
          <MapaConsentido />
        </Reveal>
      </div>
    </div>

    {/* Cierre: la página acaba como empieza, con el verde y la seta del inicio */}
    <div className="marco-hero hero-texto bg-background">
      <div className="pt-9 pb-6 md:pt-[clamp(56px,7vw,112px)] md:pb-[clamp(40px,5vw,72px)] flex flex-wrap items-end justify-between gap-x-12 gap-y-10">
        <Reveal>
          <p className="font-light text-[32px] md:text-[clamp(40px,4.6vw,72px)] leading-none tracking-[-0.015em] mb-2 md:mb-5">Taberna o viceversa</p>
          <p className="hero-lead mb-5 md:mb-9">Cocina de fuego y tradición</p>
          <button type="button" onClick={() => irASeccion("reservas")} className="hero-boton">
            Reservar mesa
          </button>
        </Reveal>
        <Reveal delay={0.1} className="hidden md:block w-[250px] shrink-0">
          <img src={arbolSeta} alt="" width={600} height={748} loading="lazy" className="w-full h-auto" />
        </Reveal>
      </div>

      <div className="hero-pie flex flex-wrap justify-between gap-x-10 gap-y-3 py-5 md:py-7">
        <nav aria-label="Secciones" className="flex flex-wrap gap-x-8 gap-y-3">
          {menu.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => irASeccion(item.id)}
              className="uppercase tracking-[inherit] transition-colors hover:text-[#4A5530]"
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <a href="mailto:layescataberna@gmail.com" className="transition-colors hover:text-[#4A5530]">Contacto</a>
          <a href="https://www.instagram.com/la.yescataberna/" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[#4A5530]">Instagram</a>
        </div>
      </div>

      <div className="border-t border-[#1A1D15]/20 pt-4 pb-6 md:pt-6 md:pb-8 texto-small flex flex-col gap-2">
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          <p>© {new Date().getFullYear()} La Yesca</p>
          <button type="button" onClick={() => abrirLegal("aviso-legal")} className="enlace">
            Aviso legal
          </button>
          <button type="button" onClick={() => abrirLegal("privacidad")} className="enlace">
            Política de privacidad
          </button>
          <button type="button" onClick={() => abrirLegal("cookies")} className="enlace">
            Política de cookies
          </button>
          <button type="button" onClick={abrirConfiguracionCookies} className="enlace">
            Configurar cookies
          </button>
        </div>
        {/* Obras de dominio público que usa la web (ver src/assets/mundo/credits.json).
            El Aviso legal remite aquí, así que se ve también en el móvil. */}
        <p className="opacity-75">
          Ilustraciones de dominio público, vía Wikimedia Commons:{" "}
          <a className="enlace" href="https://commons.wikimedia.org/wiki/File:Vista_del_patio_de_los_reyes_en_el_real_monasterio_de_San_Lorenzo_del_escorial_mirado_desde_el_portico_LCCN2003673045.tif" target="_blank" rel="noopener noreferrer">Vista del patio de los reyes</a>{" "}
          (Library of Congress) y{" "}
          <a className="enlace" href="https://commons.wikimedia.org/wiki/File:Die_S%C3%A4ugthiere_in_Abbildungen_nach_der_Natur,_mit_Beschreibungen_(Plate_CCXLVII.A)_(8608949561).jpg" target="_blank" rel="noopener noreferrer">lámina del ciervo</a>{" "}
          (J. C. D. von Schreber, <i>Die Säugthiere</i>).
        </p>
      </div>
    </div>
  </footer>
);

export default FooterSection;
