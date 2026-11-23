# Orlando's Philly Steak

Sitio Astro bilingüe con páginas estáticas y blog renderizado en el servidor mediante la API de GoHighLevel (GHL).

## Despliegue en EasyPanel

1. Cree una aplicación desde el repositorio y seleccione el `Dockerfile` de la raíz como método de construcción.
2. Configure el puerto interno de la aplicación en **3000** y conecte el dominio `www.orlandophillysteak.com` con HTTPS. Configure también una redirección del dominio sin `www` al dominio principal, si corresponde.
3. Añada estas variables de entorno **de ejecución** en EasyPanel y despliegue la aplicación:

   ```env
   GHL_API_BASE_URL=https://services.leadconnectorhq.com
   GHL_API_VERSION=2021-07-28
   GHL_API_TOKEN=<token privado de GoHighLevel>
   GHL_LOCATION_ID=<id de la ubicación>
   GHL_BLOG_ID=<id del blog>
   ```

   La URL y versión tienen los valores indicados por defecto. El token y los IDs son necesarios para cargar el blog real. Mantenga el token en las variables privadas de EasyPanel, fuera del repositorio y de los argumentos de construcción de Docker. Si falla la API, el sitio muestra artículos de ejemplo: deben revisarse antes de publicar.
4. Compruebe la página principal, ambos idiomas, el blog y una entrada real, los formularios, el chat y los enlaces de pedido. Verifique `/robots.txt` y `/sitemap-index.xml` en el dominio público.

### Indexación del blog

`/sitemap-blog.xml` consulta los artículos publicados en GHL en cada solicitud. No requiere reconstruir la imagen para añadir una entrada. Astro lo incluye en `/sitemap-index.xml` junto con el sitemap de páginas estáticas; este índice se anuncia en `robots.txt`. Después del despliegue, compruebe que ambos sitemaps respondan correctamente y que el del blog contenga las URL reales; si GHL falla, devuelve 503 para indicar que se debe reintentar. En Google Search Console, envíe únicamente `https://www.orlandophillysteak.com/sitemap-index.xml` y revise una entrada con la herramienta de inspección de URL. El sitemap facilita el descubrimiento, pero no garantiza la indexación.

Las rutas inglesa y española muestran actualmente el mismo artículo de GHL, por lo que la versión inglesa se usa como canónica. Si en el futuro existen traducciones reales, se deberá adaptar esta configuración.

El dominio canónico está configurado en `astro.config.mjs`, `src/components/SEOHead.astro` y `public/robots.txt`. Si cambia el dominio, actualice los tres y reconstruya la imagen.

## Prueba local

Se requiere Node.js 22.12 o superior y pnpm 11.21.0. Copie `.env.example` a `.env` y complete los datos de GHL sin subirlos al repositorio. Las variables del blog se leen del entorno del proceso; para cargar el archivo local con Node:

```sh
pnpm install --frozen-lockfile
node --env-file-if-exists=.env ./node_modules/astro/bin/astro.mjs dev --background
pnpm astro dev status
pnpm astro dev logs
pnpm astro dev stop
```

Para probar la imagen, con Docker en funcionamiento:

```sh
docker build -t philly-steak .
docker run --rm -p 3000:3000 --env-file .env philly-steak
```

Abra `http://localhost:3000`. El servidor escucha en `0.0.0.0:3000`; el puerto puede cambiarse con la variable `PORT` y debe coincidir con el puerto interno configurado en EasyPanel.
