import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, Loader2, LogOut } from "lucide-react";
import type { Carta } from "@/data/carta";
import type { Evento } from "@/data/eventos";
import type { GiftMenu } from "@/data/regalos";
import { urlFoto, type TakeAway } from "@/data/takeaway";
import { descifrarToken, type Acceso } from "./cifrado";
import { ErrorGitHub, comprobarAcceso, estadoDespliegue, leerJson, publicar, shaActual, type Repo } from "./github";
import { cambiosDeFotos, type ImagenNueva } from "./imagenes";
import { aTexto, limpiarCarta, limpiarEventos, limpiarRegalos, limpiarTakeAway, problemas } from "./limpiar";
import EditorCarta from "./EditorCarta";
import EditorEventos from "./EditorEventos";
import EditorRegalos from "./EditorRegalos";
import EditorTakeAway from "./EditorTakeAway";
import { Tarjeta } from "./ui";

/* Panel de la dueña: entra con su contraseña, edita la carta, los eventos, Regala La Yesca y el Take Away,
   y al publicar se hace un commit en GitHub que vuelve a desplegar la web sola. */

const RUTAS = {
  carta: "src/data/carta.json",
  eventos: "src/data/eventos.json",
  regalos: "src/data/regalos.json",
  takeaway: "src/data/takeaway.json",
} as const;

type Seccion = keyof typeof RUTAS;
const SECCIONES = Object.keys(RUTAS) as Seccion[];

const NOMBRES: Record<Seccion, string> = {
  carta: "La carta",
  eventos: "Eventos",
  regalos: "Regala La Yesca",
  takeaway: "Take Away",
};

const CLAVE_SESION = "la-yesca-panel";
const URL_WEB = import.meta.env.BASE_URL;

interface Datos {
  carta: Carta;
  eventos: Evento[];
  regalos: GiftMenu[];
  takeaway: TakeAway;
}

const limpiadores = { carta: limpiarCarta, eventos: limpiarEventos, regalos: limpiarRegalos, takeaway: limpiarTakeAway } as const;
const limpiar = <S extends Seccion>(s: S, d: Datos) => (limpiadores[s] as (x: unknown) => Datos[S])(d[s]);
const textoLimpio = (s: Seccion, d: Datos) => aTexto(limpiar(s, d));
/* Un valor por sección, p. ej. el texto limpio de cada una */
const porSeccion = <T,>(f: (s: Seccion) => T) => Object.fromEntries(SECCIONES.map((s) => [s, f(s)])) as Record<Seccion, T>;

const mensajeError = (e: unknown) => {
  if (e instanceof ErrorGitHub) {
    if (e.estado === 401) return "La llave de acceso a GitHub ha caducado o no es válida. Hay que crear una nueva.";
    if (e.estado === 403 || e.estado === 404) return "La llave de acceso no tiene permiso sobre la web. Hay que revisarla.";
    return `GitHub respondió: ${e.message}`;
  }
  if (e instanceof TypeError) return "No hay conexión a internet. Comprueba la conexión y vuelve a intentarlo.";
  return String(e instanceof Error ? e.message : e);
};

/* ───────────── Entrada ───────────── */

const Entrada = ({ acceso, onEntrar }: { acceso: Acceso; onEntrar: (token: string, recordar: boolean) => Promise<void> }) => {
  const [contrasena, setContrasena] = useState("");
  const [recordar, setRecordar] = useState(false);
  const [error, setError] = useState("");
  const [entrando, setEntrando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEntrando(true);
    setError("");
    let token: string;
    try {
      token = await descifrarToken(acceso, contrasena);
    } catch {
      setError("Contraseña incorrecta.");
      setEntrando(false);
      return;
    }
    try {
      await onEntrar(token, recordar);
    } catch (err) {
      setError(mensajeError(err));
      setEntrando(false);
    }
  };

  return (
    <div className="min-h-[100dvh] grid place-items-center px-5 py-12 bg-[#E1E8D9]">
      <form onSubmit={enviar} className="w-full max-w-[380px]">
        <p className="text-[12px] tracking-[0.24em] uppercase text-[#1A1D15]/60 mb-3">Panel de la web</p>
        <h1 className="text-[34px] leading-tight font-light text-[#1A1D15] mb-8">La Yesca</h1>
        <label className="block">
          <span className="block text-[14px] text-[#1A1D15]/75 mb-1.5">Contraseña</span>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            className="w-full rounded-md border border-[#1A1D15]/20 bg-white px-3.5 py-3 text-[17px] focus:outline-none focus:ring-2 focus:ring-[#2A3320]/40"
          />
        </label>
        <label className="flex items-center gap-2.5 mt-4 text-[14px] text-[#1A1D15]/75 cursor-pointer select-none">
          <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} className="w-[18px] h-[18px] accent-[#2A3320]" />
          Recordarme en este dispositivo
        </label>
        {error && <p className="mt-4 text-[14px] text-[#A33A2C]" role="alert">{error}</p>}
        <button
          type="submit"
          disabled={!contrasena || entrando}
          className="mt-6 w-full rounded-md bg-[#2A3320] text-[#E9E6D4] py-3.5 text-[16px] tracking-wide disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          {entrando && <Loader2 className="w-4 h-4 animate-spin" />}
          Entrar
        </button>
      </form>
    </div>
  );
};

/* ───────────── Barra de publicar ───────────── */

type Publicacion =
  | { fase: "inactiva" }
  | { fase: "guardando" }
  | { fase: "desplegando" }
  | { fase: "listo" }
  | { fase: "sin-seguimiento" }
  | { fase: "error"; mensaje: string };

const Barra = ({
  cambiadas,
  publicacion,
  onPublicar,
  onDescartar,
  onCerrar,
}: {
  cambiadas: Seccion[];
  publicacion: Publicacion;
  onPublicar: () => void;
  onDescartar: () => void;
  onCerrar: () => void;
}) => {
  const ocupada = publicacion.fase === "guardando";
  let contenido: React.ReactNode = null;

  if (publicacion.fase === "guardando") {
    contenido = <Estado icono={<Loader2 className="w-5 h-5 animate-spin" />} texto="Guardando los cambios…" />;
  } else if (publicacion.fase === "desplegando") {
    contenido = (
      <Estado
        icono={<Loader2 className="w-5 h-5 animate-spin" />}
        texto="Guardado. La web se está actualizando (suele tardar 1 o 2 minutos)…"
      />
    );
  } else if (publicacion.fase === "listo" || publicacion.fase === "sin-seguimiento") {
    contenido = (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Estado
          icono={<Check className="w-5 h-5" />}
          texto={
            publicacion.fase === "listo"
              ? "¡Listo! Los cambios ya se ven en la web."
              : "Guardado. En unos 2 minutos se verá en la web."
          }
        />
        <div className="flex gap-2">
          <a href={URL_WEB} target="_blank" rel="noopener noreferrer" className="rounded-md bg-[#E9E6D4] text-[#2A3320] px-4 py-2.5 text-[15px] inline-flex items-center gap-1.5">
            Ver la web <ArrowUpRight className="w-4 h-4" />
          </a>
          <button type="button" onClick={onCerrar} className="rounded-md px-4 py-2.5 text-[15px] text-[#E9E6D4]/80 hover:text-[#E9E6D4]">
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  if (!contenido && cambiadas.length) {
    contenido = (
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-[15px] leading-snug">
          {publicacion.fase === "error" ? (
            <span className="text-[#F3B6A8]">{publicacion.mensaje}</span>
          ) : (
            <>
              Cambios sin publicar en <strong className="font-medium">{cambiadas.map((s) => NOMBRES[s]).join(", ")}</strong>
            </>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={onDescartar}
            disabled={ocupada}
            className="rounded-md px-4 py-3 text-[15px] text-[#E9E6D4]/80 hover:text-[#E9E6D4] border border-[#E9E6D4]/25"
          >
            Descartar
          </button>
          <button
            type="button"
            onClick={onPublicar}
            disabled={ocupada}
            className="flex-1 sm:flex-none rounded-md bg-[#E9E6D4] text-[#2A3320] px-5 py-3 text-[15px] font-medium hover:bg-white transition-colors"
          >
            Publicar en la web
          </button>
        </div>
      </div>
    );
  }

  if (!contenido && publicacion.fase === "error") {
    contenido = <span className="text-[#F3B6A8] text-[15px]">{publicacion.mensaje}</span>;
  }

  if (!contenido) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 bg-[#2A3320] text-[#E9E6D4] shadow-[0_-6px_24px_rgba(26,29,21,0.18)]">
      <div className="max-w-[860px] mx-auto px-4 md:px-6 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">{contenido}</div>
    </div>
  );
};

const Estado = ({ icono, texto }: { icono: React.ReactNode; texto: string }) => (
  <p className="flex items-center gap-2.5 text-[15px] py-1.5">
    {icono}
    {texto}
  </p>
);

/* ───────────── Panel ───────────── */

const PanelApp = () => {
  const [acceso, setAcceso] = useState<Acceso | null | "falta">(null);
  const [repo, setRepo] = useState<Repo | null>(null);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [originales, setOriginales] = useState<Record<Seccion, string> | null>(null);
  const [shas, setShas] = useState<Record<Seccion, string> | null>(null);
  const [seccion, setSeccion] = useState<Seccion>("carta");
  const [errorCarga, setErrorCarga] = useState("");
  const [publicacion, setPublicacion] = useState<Publicacion>({ fase: "inactiva" });
  /* Fotos del Take Away añadidas en esta sesión, por ruta (p. ej. "takeaway/foto-….jpg") */
  const [nuevas, setNuevas] = useState<Record<string, ImagenNueva>>({});
  const [restaurando, setRestaurando] = useState(true);

  /* Lee los datos actuales de la web desde GitHub */
  const cargar = useCallback(async (r: Repo) => {
    const leidos = await Promise.all(SECCIONES.map((s) => leerJson<unknown>(r, RUTAS[s])));
    const nuevos = Object.fromEntries(SECCIONES.map((s, i) => [s, leidos[i].datos])) as unknown as Datos;
    setDatos(nuevos);
    setOriginales(porSeccion((s) => textoLimpio(s, nuevos)));
    setShas(Object.fromEntries(SECCIONES.map((s, i) => [s, leidos[i].sha])) as Record<Seccion, string>);
  }, []);

  const entrar = useCallback(
    async (token: string, recordar: boolean, a: Acceso) => {
      const r: Repo = { token, repo: a.repo, rama: a.rama };
      await comprobarAcceso(r);
      await cargar(r);
      (recordar ? localStorage : sessionStorage).setItem(CLAVE_SESION, token);
      setRepo(r);
    },
    [cargar],
  );

  /* Al abrir: busca el acceso cifrado y, si ya había sesión, entra directamente */
  useEffect(() => {
    fetch(`${URL_WEB}panel-acceso.json`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(async (a: Acceso) => {
        setAcceso(a);
        const guardado = sessionStorage.getItem(CLAVE_SESION) ?? localStorage.getItem(CLAVE_SESION);
        if (guardado) {
          try {
            await entrar(guardado, !!localStorage.getItem(CLAVE_SESION), a);
          } catch (e) {
            if (e instanceof ErrorGitHub && (e.estado === 401 || e.estado === 403)) salirDeSesion();
            else setErrorCarga(mensajeError(e));
          }
        }
        setRestaurando(false);
      })
      .catch(() => setAcceso("falta"));
  }, [entrar]);

  const cambiadas = useMemo(
    () => (datos && originales ? SECCIONES.filter((s) => textoLimpio(s, datos) !== originales[s]) : []),
    [datos, originales],
  );

  /* Avisa antes de cerrar la pestaña con cambios sin publicar */
  useEffect(() => {
    if (!cambiadas.length) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [cambiadas.length]);

  const editar = <S extends Seccion>(s: S) => (valor: Datos[S]) => {
    setDatos((d) => (d ? { ...d, [s]: valor } : d));
    if (publicacion.fase !== "guardando" && publicacion.fase !== "desplegando") setPublicacion({ fase: "inactiva" });
  };

  const publicarCambios = async () => {
    if (!repo || !datos || !shas || !cambiadas.length) return;

    const fallos = problemas(datos.carta, datos.eventos, datos.regalos, datos.takeaway);
    if (fallos.length) {
      setPublicacion({ fase: "error", mensaje: fallos[0] });
      return;
    }

    setPublicacion({ fase: "guardando" });
    try {
      /* Si alguien cambió estos archivos en GitHub mientras se editaba, preguntar antes de pisarlos */
      const actuales = await Promise.all(cambiadas.map((s) => shaActual(repo, RUTAS[s])));
      const pisadas = cambiadas.filter((s, i) => actuales[i] !== shas[s]);
      if (
        pisadas.length &&
        !confirm(
          `${pisadas.map((s) => NOMBRES[s]).join(" y ")} se ha cambiado desde otro sitio mientras editabas. ` +
            "¿Publicar tu versión igualmente? (se sustituirá la otra)",
        )
      ) {
        setPublicacion({ fase: "inactiva" });
        return;
      }

      const limpios = porSeccion((s) => limpiar(s, datos)) as unknown as Datos;
      const fotos = cambiosDeFotos(JSON.parse(originales!.takeaway), limpios.takeaway, nuevas);
      const sha = await publicar(
        repo,
        [...cambiadas.map((s) => ({ ruta: RUTAS[s], contenido: aTexto(limpios[s]) })), ...fotos],
        `Panel: cambios en ${cambiadas.map((s) => NOMBRES[s]).join(", ")}`,
      );

      const nuevosShas = { ...shas };
      await Promise.all(cambiadas.map(async (s) => (nuevosShas[s] = await shaActual(repo, RUTAS[s], sha))));
      setShas(nuevosShas);
      /* Ya subidas: se guarda solo la vista previa hasta que la web las tenga */
      setNuevas((n) => Object.fromEntries(Object.entries(n).map(([k, v]) => [k, { url: v.url }])));
      setDatos(limpios);
      setOriginales(porSeccion((s) => textoLimpio(s, limpios)));
      setPublicacion({ fase: "desplegando" });
      seguirDespliegue(repo, sha);
    } catch (e) {
      setPublicacion({ fase: "error", mensaje: mensajeError(e) });
    }
  };

  /* Pregunta a GitHub cada pocos segundos si la web ya se ha vuelto a publicar */
  const seguirDespliegue = async (r: Repo, sha: string) => {
    const limite = Date.now() + 8 * 60_000;
    while (Date.now() < limite) {
      await new Promise((ok) => setTimeout(ok, 8000));
      const estado = await estadoDespliegue(r, sha);
      if (estado === "listo") return setPublicacion((p) => (p.fase === "desplegando" ? { fase: "listo" } : p));
      if (estado === "desconocido") return setPublicacion((p) => (p.fase === "desplegando" ? { fase: "sin-seguimiento" } : p));
      if (estado === "fallo")
        return setPublicacion((p) =>
          p.fase === "desplegando"
            ? { fase: "error", mensaje: "Los cambios están guardados, pero la web no se pudo actualizar. Avisa a quien lleva la web." }
            : p,
        );
    }
    setPublicacion((p) => (p.fase === "desplegando" ? { fase: "sin-seguimiento" } : p));
  };

  const descartar = () => {
    if (!originales || !confirm("¿Descartar todos los cambios sin publicar?")) return;
    setDatos(porSeccion((s) => JSON.parse(originales[s])) as unknown as Datos);
    /* Las fotos añadidas y aún sin publicar se olvidan */
    setNuevas((n) => Object.fromEntries(Object.entries(n).filter(([, v]) => !v.base64)));
    setPublicacion({ fase: "inactiva" });
  };

  const salir = () => {
    if (cambiadas.length && !confirm("Tienes cambios sin publicar. ¿Salir igualmente?")) return;
    salirDeSesion();
    setRepo(null);
    setDatos(null);
  };

  /* ── Pantallas ── */

  if (acceso === null) return <Centro><Loader2 className="w-6 h-6 animate-spin text-[#2A3320]" /></Centro>;

  if (acceso === "falta")
    return (
      <Centro>
        <Tarjeta className="max-w-[440px] p-6 text-[15px] leading-relaxed text-[#1A1D15]/80">
          El panel todavía no está configurado. Hay que crear el acceso con <code>npm run panel:acceso</code> y publicarlo.
        </Tarjeta>
      </Centro>
    );

  if (errorCarga)
    return (
      <Centro>
        <Tarjeta className="max-w-[440px] p-6 text-[15px] leading-relaxed">
          <p className="text-[#A33A2C] mb-4">{errorCarga}</p>
          <button type="button" onClick={() => location.reload()} className="rounded-md bg-[#2A3320] text-[#E9E6D4] px-4 py-2.5">
            Volver a intentarlo
          </button>
        </Tarjeta>
      </Centro>
    );

  if (!repo || !datos) {
    if (restaurando)
      return <Centro><Loader2 className="w-6 h-6 animate-spin text-[#2A3320]" /></Centro>;
    return <Entrada acceso={acceso} onEntrar={(token, recordar) => entrar(token, recordar, acceso)} />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#E1E8D9] text-[#1A1D15] pb-40">
      <header className="sticky top-0 z-10 bg-[#E1E8D9]/95 backdrop-blur border-b border-[#1A1D15]/10">
        <div className="max-w-[860px] mx-auto px-4 md:px-6 pt-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#1A1D15]/55">Panel</p>
            <h1 className="text-[22px] font-light leading-tight">La Yesca</h1>
          </div>
          <div className="flex items-center gap-1">
            <a href={URL_WEB} target="_blank" rel="noopener noreferrer" className="rounded-md px-3 py-2 text-[14px] text-[#1A1D15]/75 hover:bg-[#1A1D15]/[0.06] inline-flex items-center gap-1">
              Ver la web <ArrowUpRight className="w-4 h-4" />
            </a>
            <button type="button" onClick={salir} className="rounded-md px-3 py-2 text-[14px] text-[#1A1D15]/75 hover:bg-[#1A1D15]/[0.06] inline-flex items-center gap-1.5">
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>
        <nav className="max-w-[860px] mx-auto px-4 md:px-6 mt-3 flex gap-1 overflow-x-auto" aria-label="Secciones">
          {SECCIONES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSeccion(s)}
              aria-current={s === seccion ? "page" : undefined}
              className={`relative whitespace-nowrap px-4 py-3 text-[15px] border-b-2 transition-colors ${
                s === seccion ? "border-[#2A3320] text-[#1A1D15] font-medium" : "border-transparent text-[#1A1D15]/60 hover:text-[#1A1D15]"
              }`}
            >
              {NOMBRES[s]}
              {cambiadas.includes(s) && <span className="absolute top-2.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#B5761E]" aria-label="con cambios" />}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-[860px] mx-auto px-4 md:px-6 pt-8">
        {seccion === "carta" && <EditorCarta carta={datos.carta} onCambio={editar("carta")} />}
        {seccion === "eventos" && <EditorEventos eventos={datos.eventos} onCambio={editar("eventos")} />}
        {seccion === "regalos" && <EditorRegalos menus={datos.regalos} onCambio={editar("regalos")} />}
        {seccion === "takeaway" && (
          <EditorTakeAway
            takeaway={datos.takeaway}
            onCambio={editar("takeaway")}
            vistaPrevia={(archivo) => nuevas[archivo]?.url ?? urlFoto(archivo)}
            onImagenNueva={(archivo, imagen) => setNuevas((n) => ({ ...n, [archivo]: imagen }))}
          />
        )}
      </main>

      <Barra
        cambiadas={cambiadas}
        publicacion={publicacion}
        onPublicar={publicarCambios}
        onDescartar={descartar}
        onCerrar={() => setPublicacion({ fase: "inactiva" })}
      />
    </div>
  );
};

const salirDeSesion = () => {
  sessionStorage.removeItem(CLAVE_SESION);
  localStorage.removeItem(CLAVE_SESION);
};

const Centro = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-[100dvh] grid place-items-center px-5 bg-[#E1E8D9]">{children}</div>
);

export default PanelApp;
