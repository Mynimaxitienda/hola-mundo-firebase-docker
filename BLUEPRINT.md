# BLUEPRINT · hola-mundo-firebase-docker (`holamundofiredocker`)

**Última actualización:** 2026-12-17  
**Estado:** Listo para producción (Local Vite · Docker/Nginx · Firebase Hosting CI/CD)

---

## 1. Resumen Ejecutivo

`hola-mundo-firebase-docker` es una aplicación web modular construida con **React 19**, **TypeScript en modo estricto (`strict: true`)**, **Vite**, **Tailwind CSS v4** (estética Neón cálida y Pastel sobre lienzo índigo medianoche: `#070816`, gradiente `#FF3E55 → #FF7A2F → #FFB820` y acentos pastel `#FDBA74` / `#FDE68A`) y **Cloud Firestore** en tiempo real sobre el proyecto Firebase **`holamundofiredocker`**.

El sistema está diseñado bajo una **arquitectura desacoplada orientada a microservicios de cliente**, separando la configuración de SDK, los contratos de dominio, las operaciones de datos en Firestore, los hooks reactivos de UI y la capa de presentación. Incluye empaquetado multi-etapa con **Docker + Nginx Alpine** y pipeline **GitHub Actions** hacia **Firebase Hosting**.

---

## 2. Arquitectura y Decisiones Técnicas

### 2.1 Estructura de Capas

```text
hola-mundo-firebase-docker/
├── .github/workflows/deploy-prod.yml   # CI/CD: typecheck, build Vite y deploy a Firebase Hosting
├── src/
│   ├── config/firebase.ts              # Singleton Firebase App, Firestore y Analytics seguro
│   ├── types/common.types.ts           # Tipos globales (ServiceResponse, ConnectionStatus)
│   ├── microservices/
│   │   ├── saludo/
│   │   │   ├── saludo.types.ts         # Contratos e interfaces estrictas del dominio Saludo
│   │   │   └── saludo.service.ts       # Microservicio Firestore (onSnapshot, create, like, delete, seed)
│   │   └── health/
│   │       ├── health.types.ts         # Contratos del probe de conectividad Firestore
│   │       └── health.service.ts       # Microservicio de verificación real contra servidor Firestore
│   ├── hooks/
│   │   ├── useSaludos.ts               # Suscripción en tiempo real, filtros, búsqueda y métricas
│   │   └── useFirestoreHealth.ts       # Sonda de latencia y estado de red Firestore
│   ├── components/                     # UI modular (Header, HeroGreeting, SaludoComposer, SaludosFeed, ArchitectureOverview, Footer)
│   ├── App.tsx                         # Composición principal
│   ├── index.css                       # Tailwind v4 + utilidades Neón/Glassmorphism
│   └── main.tsx
├── .dockerignore
├── .env                                # Variables reales VITE_FIREBASE_* (excluido de Git)
├── .gitignore
├── BLUEPRINT.md                        # Este documento de arquitectura y restauración
├── docker-compose.yml
├── Dockerfile
├── firebase.json
├── nginx.conf
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 2.2 Decisiones Clave
1. **Strict TypeScript (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)**: Previene errores de contrato en tiempo de compilación antes de construir el contenedor o desplegar.
2. **Desacoplamiento mediante Contratos (`SaludoServiceContract`, `HealthServiceContract`)**: Ningún componente React importa `firebase/firestore` directamente; esto permite sustituir el backend por APIs REST/gRPC sin reescribir la UI.
3. **Inicialización Segura de Analytics (`isSupported()`)**: Evita fallos en navegadores con bloqueadores, contenedores headless o entornos sin soporte de `window.indexedDB`.
4. **Docker Multi-Etapa (`node:22-alpine` → `nginx:1.27-alpine`)**: La imagen final contiene únicamente los artefactos estáticos de `dist/` servidos por Nginx con compresión gzip y enrutamiento SPA (`try_files $uri $uri/ /index.html;`).

---

## 3. Contratos de Microservicios

### `saludoService` (`src/microservices/saludo/saludo.service.ts`)
- **Colección Firestore:** `saludos`
- **Campos del documento:**
  - `mensaje: string` (2–180 caracteres)
  - `autor: string` (2–48 caracteres)
  - `entorno: 'local' | 'docker' | 'cloud'`
  - `likes: number`
  - `destacado: boolean`
  - `createdAt: Timestamp` (`serverTimestamp()`)
- **Operaciones:**
  - `subscribeSaludos(onData, onError, maxItems)` → Suscripción en tiempo real ordenada por `createdAt desc`.
  - `createSaludo(input)` → Validación estricta + `addDoc` con retorno `ServiceResponse<Saludo>`.
  - `incrementLikes(saludoId)` → Incremento atómico `increment(1)`.
  - `toggleFeatured(saludoId, nextValue)` → Actualización booleana de `destacado`.
  - `deleteSaludo(saludoId)` → Eliminación de documento.
  - `ensureInitialSaludo()` → Si la colección está vacía en servidor, inserta el saludo semilla `"¡Hola Mundo desde Cloud Firestore y Docker!"`.

### `healthService` (`src/microservices/health/health.service.ts`)
- `probeFirestore()` → Ejecuta `getDocsFromServer` limitado a 1 documento para medir latencia real en milisegundos y reportar el estado (`connected | offline | error`).

---

## 4. Variables de Entorno y Secretos

Variables requeridas en `.env` (local/Docker) y como **GitHub Actions Secrets** para CI/CD:

| Variable | Valor del proyecto `holamundofiredocker` |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `AIzaSyBPIzk0SVGfsFNnT5J4XlgYgQuLbrxZP4E` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `holamundofiredocker.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `holamundofiredocker` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `holamundofiredocker.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `238480236292` |
| `VITE_FIREBASE_APP_ID` | `1:238480236292:web:a91e4f556cbab2479cba51` |
| `VITE_FIREBASE_MEASUREMENT_ID` | `G-948N4SRVR2` |

> **Importante para GitHub Actions:** Configura también el secreto `FIREBASE_SERVICE_ACCOUNT` (JSON de cuenta de servicio con permisos de Firebase Hosting Admin) en *Repository Settings → Secrets and variables → Actions*.  
> **Nota de seguridad:** `.gitignore` excluye `.env` para evitar exponer archivos locales en el repositorio.

---

## 5. Guía de Ejecución y Restauración Completa

### A. Ejecución en Local (Vite)
```bash
npm install
npm run lint
npm run dev
```

### B. Ejecución con Docker + Nginx
```bash
# Usando Docker Compose (inyecta automáticamente las variables de .env)
docker compose up --build -d

# Acceso en navegador:
# http://localhost:8080
```

### C. Despliegue en Firebase Hosting (Manual o CI/CD)
```bash
# Despliegue manual con Firebase CLI
npm run build
npx firebase-tools deploy --only hosting --project holamundofiredocker
```
Para despliegue automático en cada `git push` a `main`, sube el repositorio a GitHub con los 7 secretos `VITE_FIREBASE_*` más `FIREBASE_SERVICE_ACCOUNT`.

### D. Reglas Recomendadas de Cloud Firestore (Desarrollo / Demo Pública)
Asegúrate de que en Firebase Console → Firestore Database → Rules la colección `saludos` permita lectura/escritura controlada:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /saludos/{saludoId} {
      allow read: if true;
      allow create: if request.resource.data.mensaje is string
                    && request.resource.data.mensaje.size() >= 2
                    && request.resource.data.mensaje.size() <= 180
                    && request.resource.data.autor is string;
      allow update, delete: if true;
    }
  }
}
```
