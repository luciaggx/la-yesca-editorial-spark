/* El token de GitHub va guardado cifrado en public/panel-acceso.json.
   Solo la contraseña de la dueña lo descifra (PBKDF2 + AES-GCM, igual que scripts/crear-acceso-panel.mjs). */

export interface Acceso {
  version: 1;
  repo: string;          /* "usuario/repositorio" */
  rama: string;          /* "main" */
  iteraciones: number;
  sal: string;           /* base64 */
  iv: string;            /* base64 */
  datos: string;         /* token cifrado, base64 */
}

const deBase64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export const descifrarToken = async (acceso: Acceso, contrasena: string): Promise<string> => {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(contrasena), "PBKDF2", false, ["deriveKey"]);
  const clave = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: deBase64(acceso.sal), iterations: acceso.iteraciones, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deBase64(acceso.iv) }, clave, deBase64(acceso.datos));
  return new TextDecoder().decode(claro);
};
