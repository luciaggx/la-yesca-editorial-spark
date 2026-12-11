import { useState, useEffect, useCallback, type JSX } from "react";
import { MotionConfig } from "framer-motion";

import Navbar               from "@/components/Navbar";
import HeroSection          from "@/components/HeroSection";
import QueEsSection         from "@/components/QueEsSection";
import QuienesSomosSection  from "@/components/QuienesSomosSection";
import MenuSection          from "@/components/MenuSection";
import EventosSection       from "@/components/EventosSection";
import DeliverySection      from "@/components/DeliverySection";
import PedidoCasaSection    from "@/components/PedidoCasaSection";
import GiftExperienceSection from "@/components/GiftExperienceSection";
import BodegaSection        from "@/components/BodegaSection";
import ReservationSection   from "@/components/ReservationSection";
import FooterSection        from "@/components/FooterSection";
import CookieBanner         from "@/components/CookieBanner";
import LegalModal           from "@/components/LegalModal";
import { alAbrirLegal, type TipoLegal } from "@/lib/legal";
import { alAbrirConfiguracion } from "@/lib/consent";

const readHash = () => decodeURIComponent(window.location.hash.slice(1));

/* Cada sección es una pantalla propia: el menú lateral elige cuál se ve.
   /#carta es también la que abre el QR de las mesas. */
const secciones: Record<string, () => JSX.Element> = {
  "que-es":        () => <QueEsSection />,
  "quienes-somos": () => <QuienesSomosSection />,
  carta:           () => <MenuSection />,
  eventos:         () => <EventosSection />,
  "a-domicilio":   () => <PedidoCasaSection />,
  delivery:        () => <DeliverySection />,
  regala:          () => <GiftExperienceSection />,
  bodega:          () => <BodegaSection />,
  reservas:        () => <ReservationSection />,
};

const Index = () => {
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalType, setLegalType] = useState<TipoLegal | null>(null);
  const [hash, setHash] = useState(readHash);

  /* Los textos legales se abren desde cualquier pantalla; al ir a configurar cookies se cierran */
  useEffect(() => {
    const quitarLegal = alAbrirLegal((tipo) => { setLegalType(tipo); setLegalOpen(true); });
    const quitarCookies = alAbrirConfiguracion(() => setLegalOpen(false));
    return () => { quitarLegal(); quitarCookies(); };
  }, []);

  useEffect(() => {
    const onHash = () => setHash(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* Cada pantalla empieza arriba */
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, [hash]);

  const cerrarLegal = useCallback(() => setLegalOpen(false), []);

  const seccion = hash === "contacto"
    ? <FooterSection />
    : secciones[hash]?.();

  return (
    <MotionConfig reducedMotion="user">
    <div className="bg-background text-foreground overflow-x-clip">
      <Navbar />

      {seccion ? (
        /* La sección llena la pantalla bajo la barra, aunque sea corta */
        <main key={hash} className="pt-16 min-h-svh flex flex-col [&>*]:flex-1">
          {seccion}
        </main>
      ) : (
        /* Portada: una sola pantalla, sin scroll */
        <HeroSection />
      )}

      <CookieBanner />
      <LegalModal
        open={legalOpen}
        onClose={cerrarLegal}
        type={legalType}
      />
    </div>
    </MotionConfig>
  );
};

export default Index;
