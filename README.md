# TECHWARE Blog — Frontend

Aplicación web editorial desarrollada con **Next.js (App Router)**, **TypeScript** y **Tailwind CSS**, conectada a la API REST oficial de **TECHWARE Blog API**.

## Funcionalidades implementadas

- **Listado de artículos:** tarjetas editoriales con título, resumen, categoría, autor, fecha e imagen destacada (con placeholder limpio).
- **Búsqueda y filtrado en vivo:** búsqueda con *debounce* y filtros por categoría y etiqueta sin recargar la página.
- **Detalle del artículo (`/posts/[slug]`):** contenido completo, metadatos, tiempo estimado de lectura, etiquetas y artículos relacionados.
- **Autenticación JWT (`/login`, `/register`):** registro, inicio y cierre de sesión con persistencia del token y protección de rutas privadas (`ProtectedRoute`).
- **Control de roles y permisos (RBAC):** navegación, panel (`/dashboard`) y acciones de creación/edición/eliminación adaptadas a los roles `admin`, `author` y `user`.
- **Comentarios:** listado con estado vacío y publicación autenticada con JWT conforme a los endpoints disponibles en la API.
- **Estados de UI y responsividad:** diseño adaptable a móvil, tablet y escritorio, esqueletos de carga, manejo de errores con reintento y página `404` personalizada.

## Arquitectura

```text
src/
├── app/            # Rutas (Home, Login, Register, Dashboard, Posts y 404)
├── components/     # Navbar, Footer, ProtectedRoute, PostCard, PostForm, CommentSection
├── context/        # AuthContext (estado global de sesión JWT)
├── lib/            # Helpers puros de permisos RBAC (permissions.ts)
├── services/       # Cliente HTTP centralizado (apiClient.ts) y servicios por dominio
└── types/          # Tipos TypeScript (auth, post, comment)
```

## Cómo ejecutar en local

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea un archivo `.env.local` en la raíz con:
   ```env
   NEXT_PUBLIC_API_URL=[https://techware-blog-api.vercel.app/api/v1](https://techware-blog-api.vercel.app/api/v1)
   ```
3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Decisiones técnicas destacadas

- **Capa de red centralizada (`apiClient.ts`):** inyecta automáticamente el `Bearer` token y normaliza el contrato de errores `{ error, message, details }` de la API.
- **Permisos desacoplados (`permissions.ts`):** funciones puras (`canManagePost`, `canViewAllDrafts`, `canCreateComment`) que evitan lógica de roles dispersa en los componentes.
- **Alineación con OpenAPI/Swagger:** en comentarios se habilitan únicamente lectura y creación, respetando los endpoints expuestos por el backend.