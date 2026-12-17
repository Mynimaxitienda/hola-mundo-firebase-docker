# 🔥 holamundofiredocker (`hola-mundo-firebase-docker`)

> 🚀 Aplicación web moderna **"Hola Mundo"** conectada en tiempo real a **Cloud Firestore**, construida con **React 19**, **TypeScript estricto**, **Tailwind CSS v4** (estética Neón cálida y Pastel), arquitectura desacoplada en **microservicios**, contenedorización multi-etapa con **Docker + Nginx Alpine** y despliegue continuo con **GitHub Actions** hacia **Firebase Hosting**.

---

## 🌐 Enlaces Oficiales del Proyecto

| Recurso | Dirección | Notas |
| :--- | :--- | :--- |
| 🌍 **Firebase Hosting (Default)** | [https://holamundofiredocker.web.app](https://holamundofiredocker.web.app) | Dominio principal en producción |
| 🔥 **Firebase Hosting (Alternativo)** | [https://holamundofiredocker.firebaseapp.com](https://holamundofiredocker.firebaseapp.com) | Dominio espejo de Firebase |
| 📦 **Repositorio GitHub** | [https://github.com/Mynimaxitienda/hola-mundo-firebase-docker.git](https://github.com/Mynimaxitienda/hola-mundo-firebase-docker.git) | Código fuente y CI/CD |
| 📘 **Blueprint Técnico** | [`BLUEPRINT.md`](./BLUEPRINT.md) | Snapshot de arquitectura y restauración |

---

## ✨ Características Principales

- ⚡ **Tiempo Real con Cloud Firestore**: Suscripción viva (`onSnapshot`) a la colección `saludos` con detección de caché local y escrituras pendientes.
- 🧩 **Arquitectura Orientada a Microservicios**: Capa de servicios desacoplada (`saludoService` y `healthService`) bajo contratos estrictos en TypeScript (`strict: true`).
- 🎨 **Diseño Neón Cálido & Pastel**: Lienzo índigo medianoche (`#070816`), tarjetas translúcidas con efecto vidrio, gradiente coral-naranja-oro (`#FF3E55 → #FF7A2F → #FFB820`) y tipografía `Outfit` + `Plus Jakarta Sans` + `JetBrains Mono`.
- 🩺 **Sonda Real de Conectividad**: Medición en milisegundos de latencia directa contra el servidor de Firestore.
- 🐳 **Lista para Docker & Nginx**: Build multi-etapa (`node:22-alpine` → `nginx:1.27-alpine`) con compresión `gzip`, cabeceras de seguridad y fallback SPA.
- 🤖 **CI/CD Automatizado**: Pipeline en GitHub Actions que ejecuta validación estricta de tipos, compilación de Vite y despliegue automático a Firebase Hosting.

---

## 🛠️ Stack Tecnológico

- ⚛️ **Frontend**: React 19 + TypeScript (`strict: true`)
- ⚡ **Bundler**: Vite
- 🎨 **Estilos e Iconos**: Tailwind CSS v4 + `lucide-react`
- 🔥 **Backend / BaaS**: Firebase SDK (`firebase/app`, `firebase/firestore`, `firebase/analytics`)
- 🐳 **Contenedores**: Docker + Docker Compose + Nginx Alpine
- 🚀 **CI/CD & Hosting**: GitHub Actions + Firebase Hosting

---

## 📁 Estructura del Proyecto

```text
hola-mundo-firebase-docker/
├── 📂 .github/
│   └── 📂 workflows/
│       └── ⚙️ deploy-prod.yml           # Pipeline CI/CD: lint, build Vite y deploy a Firebase Hosting
├── 📂 public/                           # Recursos estáticos públicos
├── 📂 src/
│   ├── 📂 components/                   # Componentes UI modulares (Neón/Pastel + lucide-react)
│   │   ├── 🧭 Header.tsx                # Barra superior de navegación y CTA principal
│   │   ├── ✨ HeroGreeting.tsx          # Pantalla inicial "Hola Mundo" + spotlight en vivo de Firestore
│   │   ├── ✍️ SaludoComposer.tsx         # Formulario para publicar nuevos saludos en Firestore
│   │   ├── 📡 SaludosFeed.tsx           # Lista reactiva con filtros, búsqueda, votos y destacados
│   │   ├── 🏗️ ArchitectureOverview.tsx  # Inspector interactivo de Microservicios, Docker y CI/CD
│   │   └── 🦶 Footer.tsx                # Pie de página institucional
│   ├── 📂 config/
│   │   └── 🔥 firebase.ts               # Inicialización segura de Firebase App, Firestore y Analytics
│   ├── 📂 hooks/
│   │   ├── 🪝 useSaludos.ts             # Hook reactivo de suscripción, métricas y mutaciones
│   │   └── 🩺 useFirestoreHealth.ts     # Hook de verificación de latencia y estado de red
│   ├── 📂 microservices/
│   │   ├── 📂 saludo/
│   │   │   ├── 📜 saludo.types.ts       # Interfaces estrictas y contrato SaludoServiceContract
│   │   │   └── ⚙️ saludo.service.ts     # Microservicio CRUD y onSnapshot sobre Firestore
│   │   └── 📂 health/
│   │       ├── 📜 health.types.ts       # Interfaces del chequeo de salud Firestore
│   │       └── ⚙️ health.service.ts     # Microservicio de sonda directa al servidor
│   ├── 📂 types/
│   │   └── 🧩 common.types.ts           # Tipos transversales (ServiceResponse, ConnectionStatus)
│   ├── 📱 App.tsx                       # Composición principal de la aplicación
│   ├── 🎨 index.css                     # Directivas Tailwind v4 y tokens Neón & Pastel
│   ├── 🚀 main.tsx                      # Punto de entrada React DOM
│   └── 🔧 vite-env.d.ts                 # Tipado estricto para variables VITE_FIREBASE_*
├── 🚫 .dockerignore                     # Exclusiones del contexto de compilación Docker
├── 🔐 .env                              # Variables reales VITE_FIREBASE_* (protegido por .gitignore)
├── 🙈 .gitignore                        # Exclusión de node_modules, dist, .env, logs e IDEs
├── 📘 BLUEPRINT.md                      # Documentación completa de arquitectura y restauración
├── 🐳 docker-compose.yml                # Orquestación local del contenedor en puerto 8080
├── 🐳 Dockerfile                        # Build multi-etapa Node 22 + Nginx 1.27 Alpine
├── 🔥 firebase.json                     # Configuración de Firebase Hosting (dist + rewrites SPA)
├── 🌐 nginx.conf                        # Servidor web ligero para producción con gzip y caché
├── 📦 package.json                      # Dependencias y scripts (dev, build, lint)
├── 📘 README.md                         # Documentación principal del repositorio
├── ⚙️ tsconfig.json                     # Configuración TypeScript en modo estricto
└── ⚡ vite.config.ts                    # Configuración de Vite y alias de proyecto
```

---

## ⚙️ Variables de Entorno

El proyecto lee las credenciales de **Firebase** mediante variables prefijadas con `VITE_`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=holamundofiredocker.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=holamundofiredocker
VITE_FIREBASE_STORAGE_BUCKET=holamundofiredocker.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=238480236292
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=G-948N4SRVR2
```

> 🔒 **Seguridad:** El archivo `.env` está incluido en `.gitignore` para no exponerse en GitHub. Para despliegues automáticos con GitHub Actions, configura estas 7 variables junto con `FIREBASE_SERVICE_ACCOUNT` en **Settings → Secrets and variables → Actions**.

---

## 🚀 Cómo Ejecutar y Desplegar

### 1️⃣ Clonar e instalar en local
```bash
git clone https://github.com/Mynimaxitienda/hola-mundo-firebase-docker.git
cd hola-mundo-firebase-docker
npm install
npm run lint
npm run dev
```

### 2️⃣ Ejecutar con Docker + Nginx
```bash
docker compose up --build -d
```
Accede en tu navegador a 👉 **http://localhost:8080**

### 3️⃣ Desplegar en Firebase Hosting
**Manual (Firebase CLI):**
```bash
npm run build
npx firebase-tools deploy --only hosting --project holamundofiredocker
```

**Automático (GitHub Actions):**
Al hacer `git push` a la rama `main`, el workflow `.github/workflows/deploy-prod.yml` compila y publica automáticamente en:
- 👉 [https://holamundofiredocker.web.app](https://holamundofiredocker.web.app)
- 👉 [https://holamundofiredocker.firebaseapp.com](https://holamundofiredocker.firebaseapp.com)

---

## 📄 Licencia y Documentación Técnica

Consulta [`BLUEPRINT.md`](./BLUEPRINT.md) para revisar los contratos exactos de microservicios, reglas recomendadas de Cloud Firestore y la guía completa de restauración del entorno.
