#!/usr/bin/env node
/* Crea public/panel-acceso.json: el token de GitHub cifrado con la contraseña de la dueña.
   El panel (panel.html) solo puede publicar cambios si se escribe esa contraseña.

   Uso:  npm run panel:acceso
   Pide el token y la contraseña sin mostrarlos en pantalla. */

import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { webcrypto as crypto } from "node:crypto";

const ITERACIONES = 600_000;
const SALIDA = "public/panel-acceso.json";

/* Si no hay terminal (p. ej. datos por tubería), se leen las líneas en orden */
let lineas = null;
const siguienteLinea = () => {
  if (!lineas) {
    const rl = createInterface({ input: process.stdin });
    const cola = [];
    const esperando = [];
    rl.on("line", (l) => (esperando.length ? esperando.shift()(l) : cola.push(l)));
    rl.on("close", () => esperando.splice(0).forEach((ok) => ok("")));
    lineas = () => new Promise((ok) => (cola.length ? ok(cola.shift()) : esperando.push(ok)));
  }
  return lineas();
};

/* Pregunta sin mostrar lo que se escribe: enseña un * por cada carácter */
const preguntarOculto = async (pregunta) => {
  process.stdout.write(pregunta);
  if (!process.stdin.isTTY) {
    const r = await siguienteLinea();
    process.stdout.write("\n");
    return r.trim();
  }
  return new Promise((ok) => {
    const stdin = process.stdin;
    let valor = "";
    const terminar = () => {
      stdin.off("data", alPulsar);
      stdin.setRawMode(false);
      stdin.pause();
      process.stdout.write("\n");
      /* quita las marcas que algunos terminales añaden al pegar */
      ok(valor.replace(/\x1b\[[0-9;]*[~A-Za-z]/g, "").trim());
    };
    const alPulsar = (trozo) => {
      for (const c of trozo) {
        if (c === "\r" || c === "\n") return terminar();
        if (c === "\u0003") {
          process.stdout.write("\nCancelado.\n");
          process.exit(130);
        }
        if (c === "\u007f" || c === "\b") {
          if (valor) {
            valor = valor.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }
        valor += c;
        if (c >= " ") process.stdout.write("*");
      }
    };
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.on("data", alPulsar);
    stdin.resume();
  });
};

/* "https://github.com/usuario/repo.git" → "usuario/repo" */
const repoDeGit = () => {
  const url = execSync("git remote get-url origin", { encoding: "utf-8" }).trim();
  const m = url.match(/github\.com[:/]([^/]+\/[^/]+?)(\.git)?$/);
  if (!m) throw new Error(`No reconozco el repositorio de GitHub en: ${url}`);
  return m[1];
};

const aBase64 = (bytes) => Buffer.from(bytes).toString("base64");

const main = async () => {
  const repo = repoDeGit();
  const rama = "main";
  console.log(`\nRepositorio: ${repo} (rama ${rama})\n`);

  const token = await preguntarOculto("Token de GitHub (fine-grained, Contents: Read and write): ");
  if (!token) throw new Error("Falta el token.");

  /* Comprobar que el token puede escribir en el repositorio */
  console.log("Comprobando el token con GitHub…");
  let r;
  try {
    r = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error("No se pudo hablar con GitHub (¿hay internet?). Vuelve a intentarlo.");
  }
  if (!r.ok) throw new Error(`GitHub no acepta el token (${r.status}). ¿Tiene acceso a ${repo}?`);
  const info = await r.json();
  if (info.permissions && !info.permissions.push) throw new Error("El token puede leer pero no escribir. Dale «Contents: Read and write».");
  console.log("✓ El token funciona\n");

  const contrasena = await preguntarOculto("Contraseña para el panel: ");
  if (contrasena.length < 10) throw new Error("Usa una contraseña de al menos 10 caracteres (mejor una frase).");
  const repetida = await preguntarOculto("Repite la contraseña: ");
  if (contrasena !== repetida) throw new Error("Las contraseñas no coinciden.");

  const sal = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(contrasena), "PBKDF2", false, ["deriveKey"]);
  const clave = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: sal, iterations: ITERACIONES, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const datos = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, clave, new TextEncoder().encode(token));

  const acceso = { version: 1, repo, rama, iteraciones: ITERACIONES, sal: aBase64(sal), iv: aBase64(iv), datos: aBase64(new Uint8Array(datos)) };
  console.log("Cifrando…");
  writeFileSync(SALIDA, JSON.stringify(acceso, null, 2) + "\n");

  console.log(`\n✓ Guardado en ${SALIDA}`);
  console.log("  Haz commit y push de ese archivo para que el panel funcione en la web.\n");
};

main().catch((e) => {
  console.error(`\n✗ ${e.message}\n`);
  process.exitCode = 1;
});
