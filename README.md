# ColeRadar

Aplicación web para viajar en colectivo por Rosario: muestra las líneas con sus recorridos y paradas, cuánto falta para que llegue cada colectivo, cómo llegar de un punto a otro y los avisos de desvíos, cortes y paros vigentes.

Trabajo Práctico Final de Metodologías y Desarrollos Web (UAI, Turno Mañana, 2026).

- **Frontend:** https://cole-radar.vercel.app
- **API:** https://coleradar-api.onrender.com (por ejemplo, [`/api/health`](https://coleradar-api.onrender.com/api/health))

> El backend está en el plan gratuito de Render, que lo apaga cuando no se usa: el primer pedido después de un rato puede tardar entre 30 y 60 segundos.

## Funcionalidades

**Vista pública**

- **Líneas:** listado con búsqueda por número y ficha de cada línea con el recorrido de ida y vuelta y sus paradas en el mapa.
- **Paradas y arribos:** próximos colectivos de una parada, por número o desde el mapa, indicando si el dato es en tiempo real o programado. Desde un arribo se ve en el mapa dónde estaría el colectivo.
- **Paradas cercanas:** las paradas próximas a la ubicación del usuario, con su permiso.
- **Cómo llego:** planificador de viajes de A a B en colectivo, caminando o en bicicleta, con buscador de direcciones y mapa de cada tramo.
- **Lugares de interés:** listado paginado y mapa de hospitales, facultades, terminales, parques y estadios, con acceso directo a "Cómo llego".
- **Avisos:** desvíos, cortes, refuerzos y paros vigentes en el inicio y en la ficha de cada línea afectada.

**Panel de administración** (solo rol `admin`)

- CRUD de avisos y de lugares, con paginación, validación en el formulario y modal de confirmación antes de eliminar (baja lógica o física).
- **Novedades del Ente de la Movilidad:** el backend lee los desvíos que publica el Ente y un LLM (Claude) arma un borrador de aviso con cada uno. El admin lo revisa y lo publica; nada se publica solo.

**Cuentas**

- Registro, inicio y cierre de sesión. Todo usuario nuevo recibe el rol `user`, que no puede entrar al panel.
- Las rutas privadas abiertas por URL sin sesión redirigen al inicio de sesión.

## Integrantes

| Integrante | Modelo propio | Otras áreas a cargo |
|---|---|---|
| Santiago Andrés Passerini | `notices` (avisos de servicio) | Backend base y autenticación, transporte (líneas, paradas, arribos), novedades del Ente, deploy en Render |
| Ignacio Criscenti | `places` (lugares de interés) | Frontend base, pantallas de login y registro, planificador "Cómo llego", deploy en Vercel |

### Modelo `notices` (avisos de servicio)

| Atributo | Tipo | Validación |
|---|---|---|
| `title` | texto | requerido, 5 a 120 caracteres |
| `description` | texto | requerido, hasta 2000 caracteres |
| `type` | texto (enum) | `desvio`, `corte`, `refuerzo`, `paro` u `otro` |
| `affectedLines` | lista de texto | nombres de línea de la API municipal (ej. `101 NEGRO`); al menos una, sin repetir |
| `startsAt` | fecha | requerida |
| `endsAt` | fecha | opcional, posterior a `startsAt` |
| `priority` | número | entero de 1 a 5 |
| `active` | booleano | baja lógica |
| `createdBy` | referencia | usuario admin que lo publicó |

### Modelo `places` (lugares de interés)

| Atributo | Tipo | Validación |
|---|---|---|
| `name` | texto | requerido, único entre los activos, 3 a 100 caracteres |
| `aliases` | lista de texto | nombres alternativos ("el Monumento") |
| `category` | texto (enum) | `salud`, `educacion`, `transporte`, `cultura`, `deporte`, `gobierno` u `otro` |
| `address` | texto | requerido |
| `lat`, `lng` | número | dentro del área de Rosario |
| `imageUrl` | texto (URL) | opcional |
| `featured` | booleano | destacado en la vista pública |
| `active` | booleano | baja lógica |

En los dos modelos, `DELETE /api/<recurso>/:id` hace la baja lógica (`active = false`) y `DELETE /api/<recurso>/:id?hard=true` la física.

## Stack

| Capa | Tecnologías |
|---|---|
| Frontend | React 19, Vite, TypeScript, React Router, React Hook Form, Zod, Redux Toolkit con RTK Query, Tailwind CSS, shadcn/ui, Leaflet con react-leaflet |
| Backend | Node.js, Express 5, TypeScript, Mongoose, Zod |
| Base de datos | MongoDB Atlas |
| Autenticación | Better Auth (email y contraseña, plugin de roles) |
| LLM | Claude, con el SDK oficial de Anthropic |
| Despliegue | Vercel (frontend) y Render (backend) |

## Arquitectura

Monorepo con tres workspaces de npm:

```
ColeRadar/
├── frontend/   React (Vercel)
├── backend/    API REST con Express (Render)
└── shared/     Tipos y esquemas Zod que usan los dos
```

- **`shared/`** es el contrato entre frontend y backend: los mismos esquemas Zod validan los formularios en el navegador y los pedidos en el servidor. También tiene la lectura de la API municipal, que usan las pantallas.
- **El backend** sigue las capas `routes → controller → service → model`. Los errores se lanzan como `HttpError` y los responde un manejador central, con los códigos 201, 400 (con el detalle de Zod), 401, 403 y 404.
- **En producción**, Vercel reenvía `/api/*` al backend de Render (ver `frontend/vercel.json`).

### De dónde salen los datos

| Dato | Fuente | Quién lo pide |
|---|---|---|
| Avisos, lugares, usuarios y sesiones | MongoDB Atlas | El backend |
| Líneas, recorridos y paradas | API de la Municipalidad, copiada a Mongo con `npm run sync:transit` | El backend lee la copia |
| Arribos, planificador y direcciones | API de la Municipalidad | El navegador, directo |
| Desvíos para las novedades del panel | Documento de desvíos y blog del Ente de la Movilidad | El backend, cuando el admin toca "Buscar novedades" |

La API de la Municipalidad (`https://ws.rosario.gob.ar/ubicaciones/public`) no les responde a los servidores en la nube, pero sí a los navegadores. Por eso los datos que cambian poco se copian a Mongo desde una PC, y los que cambian todo el tiempo los pide el navegador directamente.

## Instalación y ejecución local

### Requisitos previos

- Node.js 22 o superior y npm.
- Una base de MongoDB, por ejemplo un cluster gratuito de MongoDB Atlas.
- Opcional: una clave de la API de Anthropic, solo para "Buscar novedades" en el panel de avisos.

### Pasos

1. Clonar el repositorio e instalar las dependencias. La instalación también compila `shared/`.

   ```bash
   git clone https://github.com/Sap3252/ColeRadar.git
   cd ColeRadar
   npm install
   ```

2. Crear los archivos de variables de entorno a partir de los ejemplos y completarlos (ver [Variables de entorno](#variables-de-entorno)).

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. Cargar los datos de ejemplo: avisos, lugares y los usuarios de prueba `admin@coleradar.com` y `usuario@coleradar.com`, con las contraseñas definidas en `backend/.env`.

   ```bash
   npm run seed
   ```

4. Copiar a la base las líneas, recorridos y paradas de la API municipal. Hay que correrlo desde una PC en Argentina: la API municipal no les responde a los servidores en la nube.

   ```bash
   npm run sync:transit
   ```

5. Levantar el backend y el frontend, cada uno en su terminal.

   ```bash
   npm run dev:backend    # http://localhost:3000
   npm run dev:frontend   # http://localhost:5173
   ```

### Scripts

Desde la raíz del repositorio:

| Script | Qué hace |
|---|---|
| `npm run dev:backend` | Backend en modo desarrollo, con recarga automática |
| `npm run dev:frontend` | Frontend en modo desarrollo |
| `npm run build:backend` | Compila el backend a `backend/dist` |
| `npm run build:frontend` | Compila el frontend a `frontend/dist` |
| `npm run seed` | Carga avisos, lugares y usuarios de prueba |
| `npm run sync:transit` | Copia a Mongo las líneas, recorridos y paradas de la API municipal |
| `npm run sync:detours` | Trae las novedades del Ente de la Movilidad desde una PC, por si el servidor no llega a su sitio |

## Variables de entorno

Los valores reales no se versionan: cada paquete tiene su `.env.example` con todas las variables y sin secretos.

### `backend/.env`

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor. Por defecto, `3000` |
| `NODE_ENV` | `development`, `production` o `test` |
| `MONGODB_URI` | Cadena de conexión a MongoDB |
| `FRONTEND_URL` | URL del frontend, para CORS y las cookies de sesión |
| `BETTER_AUTH_SECRET` | Secreto de Better Auth, de al menos 32 caracteres. Se genera con `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `BETTER_AUTH_URL` | URL pública del backend |
| `SEED_ADMIN_PASSWORD` | Contraseña del admin de prueba que crea `npm run seed` (mínimo 8 caracteres) |
| `SEED_USER_PASSWORD` | Contraseña del usuario de prueba que crea `npm run seed` (mínimo 8 caracteres) |
| `MUNICIPAL_API_URL` | Opcional. Dirección de la API municipal; si no se define, se usa la oficial |
| `ANTHROPIC_API_KEY` | Opcional. Clave de la API de Anthropic para los borradores de avisos; sin ella el servidor arranca igual |

### `frontend/.env`

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL del backend, por ejemplo `http://localhost:3000` |

## API

Lectura pública; escritura solo para usuarios con rol `admin`.

| Recurso | Endpoints |
|---|---|
| Avisos | `GET /api/notices` · `GET /api/notices/:id` · `POST /api/notices` · `PATCH /api/notices/:id` · `DELETE /api/notices/:id[?hard=true]` |
| Lugares | `GET /api/places` · `GET /api/places/:id` · `POST /api/places` · `PATCH /api/places/:id` · `DELETE /api/places/:id[?hard=true]` |
| Transporte | `GET /api/transit/lines` · `GET /api/transit/lines/:id` · `GET /api/transit/stops/near?lat=&lng=&radius=` · `GET /api/transit/stops/:id` |
| Novedades del Ente (admin) | `GET /api/notice-suggestions` · `POST /api/notice-suggestions/sync` · `GET /api/notice-suggestions/:id` · `PATCH /api/notice-suggestions/:id` |
| Autenticación | `/api/auth/*` (Better Auth) |
| Estado | `GET /api/health` |

Los listados de avisos y lugares aceptan `?page=&limit=`.

## Fuentes de datos

- Datos de transporte: Municipalidad de Rosario.
- Desvíos: Ente de la Movilidad de Rosario.
- Mapas: © colaboradores de OpenStreetMap.
