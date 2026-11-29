import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import CartaPapel from "./CartaPapel";

/* Los vinos, con fotos y precios, están en la sección La Bodega */
const MenuSection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <section id="carta" ref={ref} className="seccion">
      <div className="marco">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="texto-titulo mb-5 md:mb-16"
        >
          La Carta
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <CartaPapel />
        </motion.div>
      </div>
    </section>
  );
};

export default MenuSection;
