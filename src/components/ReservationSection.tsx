import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import cuerdasDibujo from "@/assets/cuerdas-dibujo.png";

const GOOGLE_RESERVE_URL = "https://www.google.com/maps/reserve/v/dine/c/FMTRRPP6q6A?source=pa&hl=es-ES";
const THEFORK_URL        = "https://www.thefork.es/restaurante/la-yesca-taberna-r860597";

const platforms = [
  { name: "Google Reserve", description: "Reserva desde Google Maps o tu buscador", url: GOOGLE_RESERVE_URL },
  { name: "TheFork", description: "Reserva y acumula puntos YUMS", url: THEFORK_URL },
];

const ReservationSection = () => (
  <section id="reservas" className="seccion">
    <div className="marco grid md:grid-cols-12 gap-x-6 gap-y-10 md:items-center">
      <Reveal className="md:col-span-6">
        <h2 className="texto-titulo mb-5">Reservas</h2>
        <p className="hidden md:block texto-lead mb-12">Elige tu plataforma preferida</p>

        <div className="space-y-4 md:space-y-7">
          {platforms.map((platform) => (
            <a
              key={platform.name}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block"
            >
              <span className="flex items-center gap-2 texto-subtitulo">
                <span className="enlace-texto">{platform.name}</span>
                <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
              </span>
              <span className="hidden md:block texto-cuerpo mt-1">{platform.description}</span>
            </a>
          ))}
        </div>
        <p className="hidden md:block texto-cuerpo mt-9">
          ¿Sois más de 6 personas?{" "}
          <a href="mailto:layescataberna@gmail.com" className="enlace">
            Escríbenos para grupos
          </a>
        </p>
      </Reveal>

      {/* Dibujo de las flores secas colgadas, al lado del texto en ordenador y debajo en el móvil */}
      <Reveal delay={0.15} className="md:col-span-5 md:col-start-8">
        <figure className="w-[85%] md:w-full max-w-[420px] mx-auto md:mr-0">
          <img
            src={cuerdasDibujo}
            alt="Dibujo de ramilletes de flores secas colgados de cuerdas"
            width={1400}
            height={1920}
            loading="lazy"
            className="block w-full h-auto"
          />
        </figure>
      </Reveal>
    </div>
  </section>
);

export default ReservationSection;
