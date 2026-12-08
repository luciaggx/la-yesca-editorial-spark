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

/* Pregunta sin mostrar lo que se escribe */
const preguntarOculto = (pregunta) =>
  new Promise((ok) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.stdoutMuted = false;
    rl._writeToOutput = (s) => {
      if (!rl.stdoutMuted) rl.output.write(s);
      else if (s.includes("\n") || s.includes("\r")) rl.output.write("\n");
    };
    rl.question(pregunta, (r) => {
      rl.close();
      ok(r.trim());
    });
    rl.stdoutMuted = true;
  });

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
  const r = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
  });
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
  writeFileSync(SALIDA, JSON.stringify(acceso, null, 2) + "\n");

  console.log(`\n✓ Guardado en ${SALIDA}`);
  console.log("  Haz commit y push de ese archivo para que el panel funcione en la web.\n");
};

main().catch((e) => {
  console.error(`\n✗ ${e.message}\n`);
  process.exit(1);
});
