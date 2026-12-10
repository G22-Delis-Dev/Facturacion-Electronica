# App de Facturación Electrónica (APK Android)

Proyecto final de Desarrollo de Aplicaciones Móviles (ITLA). App en **React Native + Expo** que emite e-CF reales en el ambiente de pruebas de la DGII (TesteCF) usando el API del curso: `https://factura.ia3x.com/apix` ([documentación](https://factura.ia3x.com/apix/docs/)).

## Descargar la app

| APK para Android | Video de presentación | Repositorio |
|---|---|---|
| [Descargar FacturacionAppTeamAltii.apk](https://itlaedudo-my.sharepoint.com/:u:/g/personal/20251099_itla_edu_do/IQBmEsf-Sun0TYkQ1iiorb24Aaq6kJrwFQWIhQ6RTU8Y_iA?e=gWHs2r) | [Ver el video](https://itlaedudo-my.sharepoint.com/:v:/g/personal/20251099_itla_edu_do/IQA_Vjxq8uG4SYm1agCEq7uKAfwdgGHsnFa-SSxY8fKd2kA?e=iBAMhz) | [G22-Delis-Dev/Facturacion-Electronica](https://github.com/G22-Delis-Dev/Facturacion-Electronica) |
| ![QR del APK](docs/qr-apk.png) | ![QR del video](docs/qr-video.png) | ![QR del repositorio](docs/qr-repo.png) |

Para instalarlo, Android pedirá permitir "instalar apps desconocidas". La app usa la matrícula del capitán (20251099).

## Quién hizo qué

| Parte | Módulos | Carpeta |
|---|---|---|
| A | Base del proyecto, I (cuenta y sesión), II (clientes y productos) | `src/core/`, `src/features/auth`, `clients`, `products`, `src/navigation/` |
| B | III (emitir factura), IV (mis facturas) | `src/features/invoices/` |
| C | V (dashboard), VI (cámara y adjuntos), VII (noticias, videos y foro), VIII (icono y APK) | `src/features/extras/`, `tools/make-icon.js`, `eas.json` |

`src/navigation/registry.js` es el punto donde se conectan las partes B y C con la base.

## Módulos y llamadas al API

| Nº | Módulo | Qué hace | Endpoints |
|---|---|---|---|
| I | Cuenta y sesión | Registro, login, recuperar clave (muestra la temporal y obliga a cambiarla), cambiar clave, cerrar sesión. Sesión guardada con `expo-secure-store`; 401 → login | `POST /usuarios`, `/auth/login`, `/auth/reset`, `/auth/cambiar-clave`, `/auth/logout`, `GET /auth/me` |
| II | Clientes y productos | Lista con búsqueda, crear, editar, eliminar. Consulta del RNC en la DGII al crear un cliente | `/clientes`, `/productos`, `GET /rnc/{rnc}` |
| III | Emitir factura | Tipo 31 o 32, cliente, productos y cantidades, totales del API antes de emitir, GPS real, respuesta de la DGII y consulta del estado hasta que sea final | `POST /facturas/calcular`, `POST /facturas`, `GET /facturas/{id}/estado` |
| IV | Mis facturas | Lista paginada, detalle con ítems y estado, abrir PDF, compartir / WhatsApp, mapa con un marcador por factura | `GET /facturas`, `/facturas/{id}`, `/facturas/{id}/pdf`, `POST /facturas/{id}/compartir` |
| V | Dashboard | Total, ITBIS, cantidad y gráfico de los últimos 6 meses | `GET /estadisticas` |
| VI | Cámara | Foto de perfil (cámara o galería) y foto adjunta a una factura | `POST /auth/me/foto`, `POST /facturas/{id}/adjuntos` |
| VII | Contenido y comunidad | Noticias (lista y detalle), videos (miniatura y reproducción), foro (ver, preguntar, responder) | `/noticias`, `/videos`, `/foro/preguntas` |
| VIII | Calidad | Tema común, indicadores de carga, errores del API (`error`), validación de formularios, icono con el equipo | — |

Todas las rutas viven en `src/core/endpoints.js` y `src/features/invoices/invoiceEndpoints.js`.

## Puesta en marcha

Requisitos: Node 20+, Android SDK y JDK 17 o superior (para compilar el APK local).

```bash
npm install
cp .env.example .env      # EXPO_PUBLIC_API_URL=https://factura.ia3x.com/apix y la matrícula del CAPITÁN
npx expo start            # desarrollo
```

- `.env` no se sube al repositorio. Para EAS, `eas.json` ya trae la URL y la matrícula del capitán (no son secretos; el token nunca va en el código).
- El mapa usa Leaflet + OpenStreetMap dentro de un WebView, así que **no necesita API key de Google Maps**.

## Generar el APK

**Local (Windows):** compilar desde una ruta corta (por ejemplo `C:\fe`), porque Ninja falla con rutas de más de 260 caracteres.

```bash
npx expo prebuild -p android --clean
cd android && gradlew.bat assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

**En la nube:** `npm i -g eas-cli && eas login && eas build -p android --profile preview`.

La minificación R8 está desactivada en `app.json` (`expo-build-properties`), porque cerraba el APK al abrir.

## Icono con las caras del equipo

Poner las fotos en `assets/team/` y ejecutar `node tools/make-icon.js`. Sin fotos: `node tools/make-icon.js --names "Nombre Uno,Nombre Dos,Nombre Tres"`. Genera `assets/icon.png` y `assets/adaptive-icon.png`.

## Reglas del API

- Usar la matrícula del **capitán** (la demo `99999999` no cuenta para la nota).
- Antes del login se envía `Authorization: MATRÍCULA`; después, el token en el mismo header (sin `Bearer`).
- Límites: 120 llamadas/min, 10 emisiones/min (200/día), 20 logins/min. Ante un 429 la app muestra el mensaje y espera.
- Las facturas son reales en TesteCF: emitir sin reintentos automáticos y nada de pruebas en bucle.
