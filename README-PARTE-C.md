# App de Facturación (APK Android) — Parte C

**Módulo V** (Dashboard), **Módulo VI** (Cámara y notas), **Módulo VII** (Contenido y comunidad) y **Módulo VIII** (Calidad, icono con las caras del equipo y APK).
Se acopla sobre la base de la Parte A y usa el servicio de facturas de la Parte B.

## Requisitos previos
- Parte A subida y descargada (`git pull`): usa `core/` (api, theme, validadores, componentes).
- Parte B subida: el Dashboard y los adjuntos leen facturas con `invoicesService` e `invoiceModel`.

## Instalación

1. Copiar `src/features/extras/` al proyecto, más `tools/`, `eas.json` y `app.json.example` (para comparar con tu `app.json`).
2. Dependencias:
   ```bash
   npx expo install expo-image-picker expo-video react-native-webview @react-native-async-storage/async-storage
   npm install --save-dev sharp
   ```
3. Acoplar en `src/navigation/registry.js` (reemplazar **solo** `extraTabs` y `ProfileHeaderExtra`, sin tocar `invoicesTab`):
   ```js
   import DashboardNavigator from '../features/extras/dashboard/DashboardNavigator';
   import CommunityNavigator from '../features/extras/community/CommunityNavigator';
   import ProfilePhoto from '../features/extras/profile/ProfilePhoto';

   export const extraTabs = [
     { name: 'Dashboard', icon: 'stats-chart-outline', component: DashboardNavigator, hideHeader: true },
     { name: 'Comunidad', icon: 'chatbubbles-outline', component: CommunityNavigator, hideHeader: true },
   ];

   export const ProfileHeaderExtra = ProfilePhoto;
   ```
4. Permisos y plugins en `app.json`: copiar lo que falte de `app.json.example` (cámara, galería, ubicación, `expo-video`).

## Qué incluye

| Módulo | Archivos | Qué hace |
|---|---|---|
| V. Dashboard | `dashboard/DashboardScreen.js` | Total facturado, ITBIS y cantidad (las rechazadas no suman al total y se avisan) + gráfico de barras de los últimos 6 meses. Máximo 5 llamadas por carga |
| VI. Cámara | `profile/ProfilePhoto.js`, `imagePicker.js` | Foto de perfil con cámara o galería (se guarda en el teléfono por usuario) |
| VI. Notas | `dashboard/AttachPhotoScreen.js` | **Adjuntar foto a una factura** (elige factura, toma/elige foto, sube al API) |
| VII. Noticias | `community/NewsScreens.js` | Lista y detalle |
| VII. Videos | `community/VideoScreens.js` | Miniatura y reproducción dentro de la app (YouTube embebido o archivo directo con `expo-video`) |
| VII. Foro | `community/ForumScreens.js` | Ver preguntas, preguntar y responder, con validación |
| VIII. Icono | `tools/make-icon.js` | Genera `icon.png` y `adaptive-icon.png` con todas las caras |
| VIII. APK | `eas.json` | Perfil `preview` que produce un APK instalable |

El gráfico del dashboard está hecho con vistas nativas (sin librerías), así que no añade dependencias ni puede fallar por versiones.

## Icono con las caras del equipo (Módulo VIII)

Con fotos: poner las fotos de los integrantes en `assets/team/` y ejecutar:
```bash
node tools/make-icon.js
```
Sin fotos (avatares con iniciales, válido según el mandato):
```bash
node tools/make-icon.js --names "Nombre Uno,Nombre Dos,Nombre Tres"
```
Genera `assets/icon.png` y `assets/adaptive-icon.png`. Funciona de 1 a 6 integrantes. `app.json.example` ya apunta a esos archivos.

## Generar el APK

**Opción recomendada: EAS Build (en la nube, no necesita Android Studio)**
```bash
npm install -g eas-cli
eas login
eas build:configure          # solo la primera vez
eas build -p android --profile preview
```
Al terminar, EAS entrega un link para descargar el `.apk`.

- ⚠️ El `.env` **no** se sube a EAS (está en `.gitignore`). Por eso `eas.json` trae `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_MATRICULA`: complétalos antes de compilar (no son secretos; el token nunca va en el código).
- Verifica que el APK use la matrícula del **capitán** y no la demo `99999999`.
- Si usan el mapa (Parte B), la API key de Google Maps debe estar en `app.json`.

**Opción local:** `npx expo prebuild -p android` y luego `cd android && ./gradlew assembleRelease` (necesita Android SDK y Java).

## Pendiente por confirmar con la documentación del API

Todos con `TODO` en el código:

1. **Rutas** (`src/core/endpoints.js`, Parte A): noticias, videos, foro (lista, detalle, respuestas) y adjuntos de factura. Se verifican con `node tools/check-api.js`.
2. **Campos de noticias, videos y foro** (`contentModel.js`): se aceptan varios nombres comunes (`titulo/title`, `contenido/content`, `miniatura/thumbnail`, `autor`...).
3. **Subida de adjunto** (`AttachPhotoScreen.js`): se envía `multipart/form-data` con el campo `file`. Si el API espera base64 o JSON, es un cambio de 3 líneas.
4. **Foto de perfil:** hoy se guarda solo en el teléfono. Si el API tiene endpoint de avatar, se añade la llamada en `ProfilePhoto.js`.
5. **Estados rechazados** del dashboard (`REJECTED` en `DashboardScreen.js`).

## Checklist del Módulo VIII (revisar antes de la defensa)
- [ ] Mismo diseño en todas las pantallas (usan `theme` y los componentes de `core/`).
- [ ] Indicador de carga en cada pantalla que llama al API.
- [ ] Errores claros del API en pantalla (nada de pantallas en blanco).
- [ ] Todos los formularios validan antes de enviar.
- [ ] Icono con las caras de **todos** los integrantes, visible en el teléfono.
- [ ] APK instalado y probado en un teléfono real, sin Expo Go.

## Cómo probar
- **Dashboard:** con facturas emitidas, los totales coinciden con la lista de la Parte B; el gráfico muestra el mes actual.
- **Perfil:** tomar una foto, cerrar y reabrir la app: debe seguir ahí.
- **Adjunto:** elegir una factura, tomar foto, adjuntar; revisar la llamada en el portal ("Llamadas al API").
- **Comunidad:** abrir una noticia, reproducir un video, crear una pregunta y responderla.

## Git: orden de subida
```bash
git checkout -b parte-c
git add . && git commit -m "Parte C: Módulo V (dashboard)" && git push -u origin parte-c
git add . && git commit -m "Parte C: Módulo VI (foto de perfil y adjuntos)" && git push
git add . && git commit -m "Parte C: Módulo VII (noticias, videos, foro)" && git push
git add . && git commit -m "Parte C: Módulo VIII (icono, eas.json, pulido)" && git push
```
Hacer merge a `main` después de las Partes A y B. El APK final se genera sobre `main`, con las tres partes juntas.
