import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { describe, expect, it } from "vitest";
import { aTexto, limpiarCarta, limpiarEventos, limpiarRegalos, limpiarTakeAway, problemas } from "@/panel/limpiar";
import type { TakeAway } from "@/data/takeaway";
import { descifrarToken } from "@/panel/cifrado";
import { cambiosDeFotos, esRutaDeFoto, nombreSugerido } from "@/panel/imagenes";

const leer = (ruta: string) => readFileSync(ruta, "utf-8");

describe("panel: limpiar antes de publicar", () => {
  it("no cambia los datos que ya están en la web (si no, el panel vería cambios falsos)", () => {
    for (const [ruta, limpiar] of [
      ["src/data/carta.json", limpiarCarta],
      ["src/data/eventos.json", limpiarEventos],
      ["src/data/regalos.json", limpiarRegalos],
      ["src/data/takeaway.json", limpiarTakeAway],
    ] as const) {
      const texto = leer(ruta);
      expect(aTexto((limpiar as (x: unknown) => unknown)(JSON.parse(texto)))).toBe(texto);
    }
  });

  it("quita platos y apartados vacíos y espacios sobrantes", () => {
    expect(
      limpiarCarta([[
        { titulo: " Postres ", platos: [{ nombre: " Flan ", precio: " 6€ ", detalle: " " }, { nombre: "", precio: "3€" }], nota: "" },
        { titulo: "", platos: [] },
      ]]),
    ).toEqual([[{ titulo: "Postres", platos: [{ nombre: "Flan", precio: "6€" }] }]]);
  });

  it("avisa de menús sin precio y enlaces sin https", () => {
    const fallos = problemas([[{ titulo: "A", platos: [{ nombre: "x" }] }]], [], [
      { name: "Menú", price: NaN, enlace: "" },
      { name: "Otro", price: 30, enlace: "tienda.com" },
    ]);
    expect(fallos).toHaveLength(2);
  });

  it("Take Away: quita platos vacíos y avisa si falta el título, los platos o el https del enlace", () => {
    const vacio: TakeAway = {
      etiqueta: "", titulo: " ", subtitulo: "", descripcion: "",
      apartados: [{ titulo: "Postres", platos: [{ nombre: " ", precio: "6€" }] }],
      cierre: "", fotos: [], paginas: [], plataforma: "", enlace: "glovo.com",
    };
    expect(limpiarTakeAway(vacio).apartados).toEqual([]);
    expect(problemas([[{ titulo: "A", platos: [{ nombre: "x" }] }]], [], [], vacio)).toHaveLength(3);

    const bien: TakeAway = { ...vacio, titulo: "Para llevar", enlace: "https://glovoapp.com/x",
      apartados: [{ titulo: " Postres ", platos: [{ nombre: " Flan ", nota: " ", precio: " 6€ " }] }] };
    expect(limpiarTakeAway(bien).apartados).toEqual([{ titulo: "Postres", platos: [{ nombre: "Flan", precio: "6€" }] }]);
    expect(problemas([[{ titulo: "A", platos: [{ nombre: "x" }] }]], [], [], bien)).toEqual([]);
  });
});

describe("panel: fotos del Take Away", () => {
  const base: TakeAway = {
    etiqueta: "", titulo: "T", subtitulo: "", descripcion: "", cierre: "", plataforma: "", enlace: "",
    apartados: [{ titulo: "A", platos: [{ nombre: "Flan" }] }],
    fotos: [{ archivo: "takeaway/flan.jpg", nombre: "Flan" }, { archivo: "takeaway/callos.jpg", nombre: "Callos" }],
    paginas: [{ archivo: "takeaway/portada.jpg", nombre: "Portada" }],
  };

  it("sube las fotos nuevas que siguen en la lista y borra las publicadas que se han quitado", () => {
    const despues: TakeAway = {
      ...base,
      fotos: [{ archivo: "takeaway/flan.jpg", nombre: "Flan" }, { archivo: "takeaway/foto-nueva.jpg", nombre: "Tarta" }],
    };
    const nuevas = {
      "takeaway/foto-nueva.jpg": { base64: "AAA", url: "blob:1" },
      "takeaway/foto-descartada.jpg": { base64: "BBB", url: "blob:2" },  /* añadida y quitada antes de publicar */
    };
    expect(cambiosDeFotos(base, despues, nuevas)).toEqual([
      { ruta: "public/takeaway/foto-nueva.jpg", base64: "AAA" },
      { ruta: "public/takeaway/callos.jpg", borrar: true },
    ]);
  });

  it("nunca toca archivos fuera de la carpeta de fotos", () => {
    expect(esRutaDeFoto("takeaway/flan.jpg")).toBe(true);
    expect(esRutaDeFoto("panel-acceso.json")).toBe(false);
    expect(esRutaDeFoto("takeaway/../index.html")).toBe(false);
    const raro: TakeAway = { ...base, fotos: [{ archivo: "../src/main.tsx", nombre: "x" }] };
    expect(cambiosDeFotos(raro, { ...raro, fotos: [] }, {})).toEqual([]);
  });

  it("pide nombre para cada foto y propone uno a partir del archivo", () => {
    const sinNombre: TakeAway = { ...base, fotos: [{ archivo: "takeaway/a.jpg", nombre: " " }] };
    expect(problemas([[{ titulo: "A", platos: [{ nombre: "x" }] }]], [], [], sinNombre)).toHaveLength(1);
    expect(nombreSugerido("tarta-de-queso.jpg")).toBe("Tarta de queso");
    expect(nombreSugerido("IMG_2034.HEIC")).toBe("");
    expect(nombreSugerido("WhatsApp Image 2026-11-28 at 12.54.04.jpeg")).toBe("");
  });
});

describe("panel: acceso cifrado", () => {
  it("descifra un token cifrado igual que lo hace scripts/crear-acceso-panel.mjs", async () => {
    const c = webcrypto.subtle;
    const sal = webcrypto.getRandomValues(new Uint8Array(16));
    const iv = webcrypto.getRandomValues(new Uint8Array(12));
    const base = await c.importKey("raw", new TextEncoder().encode("una frase larga"), "PBKDF2", false, ["deriveKey"]);
    const clave = await c.deriveKey({ name: "PBKDF2", salt: sal, iterations: 1000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
    const datos = await c.encrypt({ name: "AES-GCM", iv }, clave, new TextEncoder().encode("github_pat_prueba"));
    const b64 = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as ArrayBuffer).toString("base64");
    const acceso = { version: 1 as const, repo: "a/b", rama: "main", iteraciones: 1000, sal: b64(sal), iv: b64(iv), datos: b64(datos) };

    await expect(descifrarToken(acceso, "una frase larga")).resolves.toBe("github_pat_prueba");
    await expect(descifrarToken(acceso, "otra")).rejects.toThrow();
  });
});
