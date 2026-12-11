# Panel de La Yesca

La dueña entra en **`/panel.html`** (`https://www.layescataberna.es/panel.html`; mientras no esté conectado el dominio,
`https://luciaggx.github.io/la-yesca-editorial-spark/panel.html`),
escribe su contraseña y puede cambiar **La carta**, **Eventos**, **Regala La Yesca** y **Take Away**.
Al pulsar **Publicar en la web** se hace un commit en `main` y GitHub Actions vuelve a desplegar la web (1–2 minutos).

## Puesta en marcha (una sola vez)

1. **Crear un token de GitHub** en <https://github.com/settings/personal-access-tokens/new> (fine-grained):
   - *Repository access*: **Only select repositories** → `la-yesca-editorial-spark`
   - *Permissions* → **Contents: Read and write** y **Actions: Read-only** (esto último solo para que el panel avise de cuándo la web ya está actualizada)
   - *Expiration*: la que quieras (al caducar hay que repetir estos pasos)
2. **Cifrarlo con la contraseña de la dueña**:
   ```sh
   npm run panel:acceso
   ```
   Pide el token y la contraseña (sin mostrarlos) y crea `public/panel-acceso.json`.
3. **Commit y push** de `public/panel-acceso.json`. Listo.

Para cambiar la contraseña o renovar el token, repite los pasos 2 y 3.

## Cómo funciona

- Los datos están en `src/data/carta.json`, `src/data/eventos.json`, `src/data/regalos.json` y `src/data/takeaway.json`.
- Las fotos del Take Away (platos y carta original) están en `public/takeaway/`. El panel las reduce a 1200 px, las sube al publicar y borra del repositorio las que se quitan.
- La web no tiene servidor: el panel habla directamente con la API de GitHub usando el token.
- El token va cifrado (PBKDF2 600.000 iteraciones + AES-GCM). El archivo es público, así que la seguridad
  depende de la contraseña: usa una frase larga (mínimo 10 caracteres, mejor 4–5 palabras).
- El token solo tiene permiso sobre este repositorio. Si alguien lo consiguiera, lo peor que podría hacer
  es cambiar este repositorio, y se puede revocar al momento en GitHub.
- La carta ya **no** se lee de la hoja de Google. Para volver a la hoja, pon el enlace CSV en `CARTA_CSV_URL`
  (`src/data/carta.ts`); entonces la hoja manda sobre el panel.
