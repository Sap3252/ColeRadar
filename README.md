<div align="center">

<img src="docs/readme/cover.jpg" alt="ColeRadar: viajá sabiendo cuánto falta" width="100%" />

### Abrí tu parada. Mirá cuánto falta. Subite al que te conviene.

Arribos en tiempo real, recorridos, cómo llegar y los desvíos del día para los **colectivos de Rosario**,<br/>
con un asistente que responde con **datos reales**, nunca inventados.

[![Probar ColeRadar](https://img.shields.io/badge/▶_Probar_ColeRadar-cole--radar.vercel.app-ffb61d?style=for-the-badge&labelColor=1b2530)](https://cole-radar.vercel.app)
[![Swagger](https://img.shields.io/badge/API-Swagger_2.0-85EA2D?style=for-the-badge&logo=swagger&logoColor=white&labelColor=1b2530)](https://coleradar-api.onrender.com/api/docs)

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?logo=mongodb&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-D97757?logo=anthropic&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?logo=leaflet&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?logo=render&logoColor=black)

<sub>Trabajo Práctico Final de Metodologías y Desarrollos Web · UAI · Turno Mañana · 2026</sub>

</div>

---

## 🚏 El problema

Esperar el colectivo en Rosario es mirar la esquina y adivinar. Los datos existen (la Municipalidad publica los arribos y el Ente de la Movilidad, los desvíos), pero están repartidos en sitios distintos, no se leen bien en el celular y nadie te avisa que tu línea hoy no pasa por tu parada porque hay una obra.

## 💡 La solución

**ColeRadar** junta todo en una sola app pensada para el celular: abrís tu parada y ves **cuánto falta para cada colectivo** y si el dato es en tiempo real o programado. Desde ahí ves dónde viene en el mapa, cómo llegar a cualquier lado y qué desvíos hay hoy. Y si no querés tocar nada, le preguntás al asistente: *"¿cuándo pasa el 101 por Sabin y Avellaneda?"*.

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/readme/mobile-parada.jpg" width="190" alt="Parada con el próximo colectivo y el radar de arribos" /><br/><sub><b>1. Mirá cuánto falta</b></sub></td>
    <td align="center"><img src="docs/readme/mobile-linea.jpg" width="190" alt="Recorrido de una línea en el mapa" /><br/><sub><b>2. Seguí el recorrido</b></sub></td>
    <td align="center"><img src="docs/readme/mobile-como-llego.jpg" width="190" alt="Cómo llego, con el viaje en el mapa y los pasos" /><br/><sub><b>3. Planeá el viaje</b></sub></td>
    <td align="center"><img src="docs/readme/mobile-asistente.jpg" width="190" alt="El asistente respondiendo cuándo pasa una línea" /><br/><sub><b>4. O preguntale al asistente</b></sub></td>
  </tr>
</table>
</div>

> [!NOTE]
> El backend está en el plan gratuito de Render, que lo apaga cuando no se usa: el primer pedido después de un rato puede tardar entre 30 y 60 segundos.

---

## ✨ Qué lo hace distinto

| | |
|---|---|
| 📡 **Radar de arribos** | El próximo colectivo en grande y el resto en una escala de 0 a 20 minutos, para ver de un vistazo cuál llega primero. Cada arribo dice si es en tiempo real o programado, y si viene atrasado. |
| 🤖 **Un asistente que no inventa** | Es un agente sobre Claude con herramientas: cada horario, línea o desvío sale de los datos de la app o de la API municipal, nunca del texto del modelo. |
| 🌐 **Pensado para una API que bloquea la nube** | La API de la Municipalidad no les responde a los servidores en la nube. Los arribos y el planificador los pide el navegador directo, y hasta las herramientas del asistente se ejecutan en el navegador cuando hace falta. |
| 🚧 **Desvíos del Ente con IA** | El admin toca "Buscar novedades": el backend lee el documento de desvíos del Ente de la Movilidad y Claude arma un borrador de aviso con líneas, fechas y prioridad. Nada se publica sin que el admin lo revise. |
| 🙋 **¿Pasó el colectivo?** | Cuando un arribo llega a 0 minutos, los usuarios votan. Si varios dicen que no pasó, la línea queda marcada como posible desvío en esa parada. |
| 🗺️ **Todo en el mapa** | Recorridos de ida y vuelta, la parada propia, dónde estaría el colectivo, los lugares de interés y el punto exacto de cada desvío. |
| 🧩 **Un solo contrato** | Los mismos esquemas Zod de `shared/` validan los formularios en el navegador, los pedidos en el servidor y las herramientas del asistente. |

---

## 🖥️ En escritorio

<div align="center">
<img src="docs/readme/desktop-linea.jpg" alt="Ficha de una línea con el recorrido en el mapa y la lista de paradas" width="100%" />
<br/><sub>Ficha de línea: el recorrido en el mapa, fijo a la derecha, y la lista de paradas con la tuya resaltada</sub>
<br/><br/>
<img src="docs/readme/desktop-lugares.jpg" alt="Lugares de interés con su imagen y el mapa" width="100%" />
<br/><sub>Lugares de interés: hospitales, facultades, terminales y parques, con acceso directo a "Cómo llego"</sub>
</div>

<details>
<summary><b>Ver más capturas</b></summary>
<br/>
<div align="center">
<img src="docs/readme/desktop-parada.jpg" alt="Parada con el próximo colectivo y el radar de arribos, en escritorio" width="100%" />
<br/><br/>
<img src="docs/readme/mobile-inicio.jpg" width="260" alt="Inicio con el acceso a Cómo llego, paradas cercanas y avisos vigentes" />
</div>
</details>

---

## 🚌 Funcionalidades

### Vista pública

- **Líneas:** listado con búsqueda por número y ficha de cada línea con el recorrido de ida y vuelta, sus paradas y los avisos que la afectan. Si un aviso tiene una ubicación, se marca en el mapa.
- **Paradas y arribos:** próximos colectivos de una parada, por número o desde el mapa, con la aclaración de si el dato es en tiempo real o programado. Desde un arribo se ve en el mapa dónde estaría el colectivo.
- **¿Pasó el colectivo?:** cuando un colectivo llega a 0 minutos, el usuario con sesión puede votar si pasó. Si en 15 minutos hay al menos 3 votos de que no pasó, y son más que los que dicen que sí, esa línea queda marcada como posible desvío en esa parada durante 60 minutos.
- **Paradas cercanas:** las paradas próximas a la ubicación del usuario, con su permiso.
- **Cómo llego:** planificador de viajes de A a B en colectivo, caminando o en bicicleta, con buscador de direcciones y el mapa de cada tramo.
- **Lugares de interés:** listado paginado y mapa de hospitales, facultades, terminales, parques y estadios, con imagen y acceso directo a "Cómo llego".
- **Avisos:** desvíos, cortes, refuerzos y paros vigentes en el inicio y en la ficha de cada línea afectada.
- **Asistente:** chat flotante, disponible en todas las pantallas para los usuarios con sesión (ver [Asistente](#asistente)).

### Panel de administración (solo rol `admin`)

- **Avisos y lugares:** CRUD con paginación, validación en el formulario y modal de confirmación antes de eliminar, con baja lógica o física. Los avisos y lugares dados de baja tienen su propia lista, desde donde se recuperan o se eliminan definitivamente. Cada lugar puede tener una imagen, que se sube a Cloudflare R2.
- **Novedades del Ente de la Movilidad:** el backend lee los desvíos que publica el Ente y Claude arma un borrador de aviso con cada uno. El admin lo revisa y lo publica: nada se publica solo.
- **Posibles desvíos:** las paradas que los usuarios marcaron con "¿Pasó el colectivo?", para confirmarlas con un aviso.
- **Usuarios:** listado paginado y cambio de rol entre `user` y `admin`. Nadie puede cambiar su propio rol.
- **Sesiones:** sesiones abiertas de todos los usuarios o de uno en particular, con el dispositivo y las fechas de inicio y vencimiento. El admin puede cerrar cualquiera, salvo la propia.

### Cuentas

- Registro, inicio y cierre de sesión con email y contraseña, o con una cuenta de Google.
- Todo usuario nuevo recibe el rol `user`, que no puede entrar al panel.
- Las rutas privadas abiertas por URL sin sesión redirigen al inicio de sesión.

## 👥 Integrantes

| Integrante | Modelo propio | Otras áreas a cargo |
|---|---|---|
| Santiago Andrés Passerini | `notices` (avisos de servicio) | Backend base y autenticación, transporte (líneas, paradas, arribos y "¿Pasó el colectivo?"), novedades del Ente, agente del asistente, deploy en Render y Vercel |
| Ignacio Criscenti | `places` (lugares de interés) | Frontend base, pantallas de login y registro, planificador "Cómo llego", `POST /api/chat` e interfaz del chat, panel de usuarios y sesiones |

### Requisitos opcionales

Los dos integrantes tienen Pull Requests propios en cada uno.

| Opcional | Santiago Andrés Passerini | Ignacio Criscenti |
|---|---|---|
| Paginación | Listado de avisos (backend y frontend) | Listado de lugares (backend y frontend) |
| Inicio de sesión con Google | Configuración en Better Auth y callback de producción | Botón "Continuar con Google" en el ingreso y el registro |
| Panel de sesiones y permisos | Endpoints para listar y cerrar sesiones | Endpoints de usuarios y roles; pantallas de usuarios, roles y sesiones |
| Agente LLM | Agente, herramientas de transporte y avisos | `POST /api/chat`, herramientas de lugares, direcciones y rutas, interfaz de chat |
| Swagger 2.0 | `/api/docs`, avisos, sugerencias, transporte, sesiones, imágenes y autenticación | Lugares, usuarios y asistente |
| Imágenes en almacenamiento externo | Servicio de subida a Cloudflare R2 | Imagen de cada lugar: formulario, vista pública y borrado de R2 |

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
| `location` | objeto | opcional: dirección y coordenadas del problema, que se marcan en el mapa de cada línea |
| `active` | booleano | baja lógica |
| `createdBy` | referencia | usuario admin que lo publicó |

### Modelo `places` (lugares de interés)

| Atributo | Tipo | Validación |
|---|---|---|
| `name` | texto | requerido, único entre los activos, 3 a 100 caracteres |
| `aliases` | lista de texto | nombres alternativos ("el Monumento") que usa el asistente para encontrarlo |
| `category` | texto (enum) | `salud`, `educacion`, `transporte`, `cultura`, `deporte`, `gobierno` u `otro` |
| `address` | texto | requerido |
| `lat`, `lng` | número | dentro del área de Rosario |
| `imageUrl` | texto (URL) | opcional; dirección de la imagen en Cloudflare R2 |
| `featured` | booleano | destacado en la vista pública |
| `active` | booleano | baja lógica |

En los dos modelos, `DELETE /api/<recurso>/:id` hace la baja lógica (`active = false`) y `DELETE /api/<recurso>/:id?hard=true` la física. La baja física de un lugar también borra su imagen de R2; la lógica la conserva, porque el lugar se puede recuperar. Los dados de baja se listan con `GET /api/<recurso>/deactivated` y se recuperan con `PATCH /api/<recurso>/:id/restore`.

## 🛠️ Stack

| Capa | Tecnologías |
|---|---|
| Frontend | React 19, Vite, TypeScript, React Router, React Hook Form, Zod, Redux Toolkit con RTK Query, Tailwind CSS, shadcn/ui, Leaflet con react-leaflet |
| Backend | Node.js, Express 5, TypeScript, Mongoose, Zod, express-rate-limit, Multer |
| Base de datos | MongoDB Atlas |
| Autenticación | Better Auth (email y contraseña, Google y plugin de roles) |
| LLM | Claude, con el SDK oficial de Anthropic |
| Imágenes | Cloudflare R2, con el SDK de S3 de AWS |
| Documentación de la API | Swagger 2.0 con swagger-ui-express |
| Despliegue | Vercel (frontend) y Render (backend) |

## 🧠 Arquitectura

Monorepo con tres workspaces de npm:

```
ColeRadar/
├── frontend/   React (Vercel)
├── backend/    API REST con Express (Render)
└── shared/     Tipos y esquemas Zod que usan los dos
```

- **`shared/`** es el contrato entre frontend y backend: los mismos esquemas Zod validan los formularios en el navegador y los pedidos en el servidor. También tiene la lectura de la API municipal y la definición de las herramientas del asistente.
- **El backend** sigue las capas `routes → controller → service → model`. Los errores se lanzan como `HttpError` y los responde un manejador central, con los códigos 201, 400 (con el detalle de Zod), 401, 403 y 404.
- **En producción**, Vercel reenvía `/api/*` al backend de Render (ver `frontend/vercel.json`).

### De dónde salen los datos

```mermaid
flowchart LR
    N(["📱 Navegador"]) -- "arribos, Cómo llego y direcciones" --> M[("API de la Municipalidad")]
    N -- "avisos, lugares, votos y chat" --> B["Backend<br/>Express en Render"]
    B --> DB[("MongoDB Atlas")]
    B -- "Buscar novedades" --> E["Ente de la Movilidad"]
    B -- "agente y borradores" --> C["Claude"]
    B -- "imágenes" --> R[("Cloudflare R2")]
    M -. "líneas, recorridos y paradas" .-> PC(["💻 PC en Argentina<br/>npm run sync:transit"])
    PC --> DB
```

| Dato | Fuente | Quién lo pide |
|---|---|---|
| Avisos, lugares, votos, usuarios y sesiones | MongoDB Atlas | El backend |
| Líneas, recorridos y paradas | API de la Municipalidad, copiada a Mongo con `npm run sync:transit` | El backend lee la copia |
| Arribos, planificador y direcciones | API de la Municipalidad | El navegador, directo |
| Desvíos para las novedades del panel | Documento de desvíos y blog del Ente de la Movilidad | El backend, cuando el admin toca "Buscar novedades" |
| Imágenes de los lugares | Cloudflare R2 (en Mongo solo se guarda la URL) | El navegador, directo desde R2 |

La API de la Municipalidad (`https://ws.rosario.gob.ar/ubicaciones/public`) no les responde a los servidores en la nube, pero sí a los navegadores. Por eso los datos que cambian poco se copian a Mongo desde una PC, y los que cambian todo el tiempo los pide el navegador directamente.

### Asistente

El asistente es un agente con herramientas sobre Claude (`claude-opus-5-5`). No inventa horarios ni líneas: cada dato sale de una herramienta que consulta los datos de la aplicación o la API municipal.

| Herramienta | Qué hace | Dónde corre |
|---|---|---|
| `buscar_linea` | Lleva "el 101" o "la K" a una línea concreta | Backend (Mongo) |
| `paradas_cercanas` | Paradas cerca de un punto, con las líneas que pasan | Backend (Mongo) |
| `avisos_vigentes` | Desvíos, cortes y paros activos, en general o de una línea | Backend (modelo `notices`) |
| `buscar_lugar` | Lleva "el Monumento" o "el hospital más cercano" a un lugar con coordenadas | Backend (modelo `places`) |
| `geocodificar` | Convierte una dirección o esquina en coordenadas | Navegador (API municipal) |
| `como_llego` | Arma el viaje: líneas, dónde subir y bajar, cuadras a caminar | Navegador (API municipal) |
| `proximos_arribos` | Cuándo pasa cada línea por una parada y si está marcada como posible desvío | Navegador (API municipal y votos) |

Como la API municipal solo les responde a los navegadores, `POST /api/chat` funciona así:

1. El navegador manda la conversación, guardada en Redux, y la ubicación del usuario si dio permiso.
2. El backend consulta a Claude y ejecuta las herramientas del backend que pida.
3. Si Claude pide una herramienta del navegador, el backend la devuelve como pedido. El navegador la ejecuta con el mismo código de `shared/` que usan las pantallas y vuelve a llamar con el resultado.
4. Se repite hasta que Claude responde con texto, con un máximo de 8 consultas por pregunta.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant N as Navegador
    participant B as Backend
    participant C as Claude
    participant M as API municipal
    U->>N: ¿Cuándo pasa el 101 por Sabin y Avellaneda?
    N->>B: POST /api/chat
    B->>C: conversación y herramientas
    C-->>B: buscar_linea("101")
    B->>B: busca la línea en Mongo
    B->>C: resultado
    C-->>B: proximos_arribos(parada)
    B-->>N: pedido de herramienta del navegador
    N->>M: arribos de la parada
    N->>B: POST /api/chat con el resultado
    B->>C: resultado
    C-->>B: respuesta en texto
    B-->>N: respuesta y conversación firmada
    N-->>U: El 101 Negro pasa en 6 minutos
```

El backend no guarda la conversación, pero la firma (HMAC con el secreto del servidor) para que no se pueda alterar desde el navegador. `POST /api/chat` exige sesión y tiene un límite de 120 pedidos por hora por usuario.

Preguntas de ejemplo:

- "¿Cuál es mi parada? Estoy en Corrientes y Pellegrini"
- "¿Cuándo pasa el 101 por Sabin y Avellaneda?"
- "Voy al Hospital Centenario, ¿qué me conviene tomar?"
- "¿Hay paros o desvíos hoy? ¿Y en la 143?"
- "¿Cómo llego al hospital más cercano?"

## 🚀 Instalación y ejecución local

### Requisitos previos

- Node.js 22 o superior y npm.
- Una base de MongoDB, por ejemplo un cluster gratuito de MongoDB Atlas.
- Opcionales: sin ellos la aplicación arranca igual y solo se desactiva la función correspondiente.
  - Una clave de la API de Anthropic, para el asistente y "Buscar novedades".
  - Un cliente OAuth de Google, para "Continuar con Google".
  - Un bucket de Cloudflare R2, para las imágenes de los lugares.

### Pasos

1. Clonar el repositorio e instalar las dependencias. La instalación también compila `shared/`.

   ```bash
   git clone https://github.com/Sap3252/ColeRadar.git
   cd ColeRadar
   npm install
   ```

2. Crear los archivos de variables de entorno a partir de los ejemplos y completarlos (ver [Variables de entorno](#-variables-de-entorno)).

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
   npm run dev:backend    # http://localhost:3000 (Swagger en /api/docs)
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

## 🔐 Variables de entorno

Los valores reales no se versionan: cada paquete tiene su `.env.example` con todas las variables y sin secretos.

### `backend/.env`

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor. Por defecto, `3000` |
| `NODE_ENV` | `development`, `production` o `test` |
| `MONGODB_URI` | Cadena de conexión a MongoDB |
| `FRONTEND_URL` | URL del frontend, para CORS y las cookies de sesión |
| `BETTER_AUTH_SECRET` | Secreto de Better Auth, de al menos 32 caracteres. También firma las conversaciones del asistente. Se genera con `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `BETTER_AUTH_URL` | URL pública del backend |
| `SEED_ADMIN_PASSWORD` | Contraseña del admin de prueba que crea `npm run seed` (mínimo 8 caracteres) |
| `SEED_USER_PASSWORD` | Contraseña del usuario de prueba que crea `npm run seed` (mínimo 8 caracteres) |
| `MUNICIPAL_API_URL` | Opcional. Dirección de la API municipal; si no se define, se usa la oficial |
| `ANTHROPIC_API_KEY` | Opcional. Clave de la API de Anthropic, para el asistente y los borradores de avisos |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Opcionales, van las dos o ninguna. Cliente OAuth de Google para "Continuar con Google"; la URI de redireccionamiento autorizada es `<BETTER_AUTH_URL>/api/auth/callback/google` |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | Opcionales, van todas o ninguna. Cuenta, clave con permiso de lectura y escritura sobre el bucket, nombre del bucket y su URL pública, para las imágenes de los lugares |

### `frontend/.env`

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL del backend, por ejemplo `http://localhost:3000` |

## 📚 API

La especificación completa, con los esquemas y las respuestas de cada endpoint, está en [`/api/docs`](https://coleradar-api.onrender.com/api/docs) (Swagger 2.0; el JSON, en `/api/docs.json`).

| Recurso | Endpoints | Acceso |
|---|---|---|
| Avisos | `GET /api/notices` · `GET /api/notices/:id` · `POST /api/notices` · `PATCH /api/notices/:id` · `DELETE /api/notices/:id[?hard=true]` · `GET /api/notices/deactivated` · `PATCH /api/notices/:id/restore` | Lectura pública; escritura y dados de baja, admin |
| Lugares | `GET /api/places` · `GET /api/places/:id` · `POST /api/places` · `PATCH /api/places/:id` · `DELETE /api/places/:id[?hard=true]` · `GET /api/places/deactivated` · `PATCH /api/places/:id/restore` | Lectura pública; escritura y dados de baja, admin |
| Imágenes | `POST /api/uploads/images` | Admin |
| Transporte | `GET /api/transit/lines` · `GET /api/transit/lines/:id` · `GET /api/transit/stops/near?lat=&lng=&radius=` · `GET /api/transit/stops/:id` | Público |
| ¿Pasó el colectivo? | `GET /api/transit/stops/:id/reports` · `POST /api/transit/stops/:id/reports` · `GET /api/transit/possible-detours` | Leer, público; votar, con sesión; listado completo, admin |
| Novedades del Ente | `GET /api/notice-suggestions` · `POST /api/notice-suggestions/sync` · `GET /api/notice-suggestions/:id` · `PATCH /api/notice-suggestions/:id` | Admin |
| Asistente | `POST /api/chat` | Con sesión |
| Usuarios | `GET /api/admin/users` · `PATCH /api/admin/users/:id/role` | Admin |
| Sesiones | `GET /api/admin/sessions` · `DELETE /api/admin/sessions/:id` | Admin |
| Autenticación | `/api/auth/*` (Better Auth: registro, ingreso, salida, sesión y Google) | Público |
| Estado | `GET /api/health` | Público |

Los listados de avisos, lugares, usuarios y sesiones aceptan `?page=&limit=`.

## 📍 Fuentes de datos

- Datos de transporte: Municipalidad de Rosario.
- Desvíos: Ente de la Movilidad de Rosario.
- Mapas: © colaboradores de OpenStreetMap.
