/* Lo justo de la API de GitHub para leer los JSON de la web y publicarlos en un solo commit */

const API = "https://api.github.com";

export class ErrorGitHub extends Error {
  constructor(public estado: number, mensaje: string) {
    super(mensaje);
  }
}

export interface Repo {
  token: string;
  repo: string;   /* "usuario/repositorio" */
  rama: string;
}

const pedir = async <T,>({ token }: Repo, ruta: string, init: RequestInit = {}): Promise<T> => {
  const r = await fetch(API + ruta, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!r.ok) {
    const cuerpo = await r.json().catch(() => ({}));
    throw new ErrorGitHub(r.status, cuerpo.message ?? r.statusText);
  }
  return r.json();
};

const textoDeBase64 = (b64: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

/* Comprueba que el token sirve para escribir en el repositorio */
export const comprobarAcceso = async (r: Repo) => {
  const info = await pedir<{ permissions?: { push?: boolean } }>(r, `/repos/${r.repo}`);
  if (info.permissions && !info.permissions.push) {
    throw new ErrorGitHub(403, "El token no tiene permiso para guardar cambios en la web.");
  }
};

/* Lee un JSON del repositorio tal y como está ahora en la rama publicada */
export const leerJson = async <T,>(r: Repo, ruta: string, ref = r.rama): Promise<{ datos: T; sha: string }> => {
  const archivo = await pedir<{ content: string; sha: string }>(
    r,
    `/repos/${r.repo}/contents/${ruta}?ref=${encodeURIComponent(ref)}`,
  );
  return { datos: JSON.parse(textoDeBase64(archivo.content)), sha: archivo.sha };
};

/* Huella (sha) actual de un archivo, para saber si alguien lo cambió mientras se editaba */
export const shaActual = async (r: Repo, ruta: string, ref = r.rama) =>
  (await pedir<{ sha: string }>(r, `/repos/${r.repo}/contents/${ruta}?ref=${encodeURIComponent(ref)}`)).sha;

/* Commit + push de varios archivos a la vez. Devuelve el sha del commit nuevo */
export const publicar = async (r: Repo, archivos: { ruta: string; contenido: string }[], mensaje: string) => {
  const rama = await pedir<{ object: { sha: string } }>(r, `/repos/${r.repo}/git/ref/heads/${r.rama}`);
  const padre = await pedir<{ tree: { sha: string } }>(r, `/repos/${r.repo}/git/commits/${rama.object.sha}`);

  const arbol = await pedir<{ sha: string }>(r, `/repos/${r.repo}/git/trees`, {
    method: "POST",
    body: JSON.stringify({
      base_tree: padre.tree.sha,
      tree: archivos.map((a) => ({ path: a.ruta, mode: "100644", type: "blob", content: a.contenido })),
    }),
  });

  const commit = await pedir<{ sha: string }>(r, `/repos/${r.repo}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message: mensaje, tree: arbol.sha, parents: [rama.object.sha] }),
  });

  await pedir(r, `/repos/${r.repo}/git/refs/heads/${r.rama}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });

  return commit.sha;
};

export type EstadoDespliegue = "esperando" | "en-curso" | "listo" | "fallo" | "desconocido";

/* Estado del despliegue (GitHub Actions) que lanza ese commit. Si el token no puede verlo, "desconocido" */
export const estadoDespliegue = async (r: Repo, sha: string): Promise<EstadoDespliegue> => {
  try {
    const { workflow_runs } = await pedir<{ workflow_runs: { status: string; conclusion: string | null }[] }>(
      r,
      `/repos/${r.repo}/actions/runs?head_sha=${sha}&per_page=5`,
    );
    const run = workflow_runs[0];
    if (!run) return "esperando";
    if (run.status !== "completed") return "en-curso";
    return run.conclusion === "success" ? "listo" : "fallo";
  } catch {
    return "desconocido";
  }
};
