# App de Facturación (APK Android) — Parte A

React Native + Expo. Esta parte contiene la **base del proyecto**, el **Módulo I (Cuenta y sesión)** y el **Módulo II (Clientes y productos)**.
Las Partes B (facturas) y C (dashboard, cámara, contenido, icono y APK) se acoplan a esta base.

## Qué incluye

| Módulo | Contenido |
|---|---|
| Base | Navegación, tema, cliente HTTP con header `Authorization`, token en almacenamiento seguro, manejo de 401 y 429, componentes comunes |
| I. Cuenta y sesión | Registro, login, recuperar clave (muestra clave temporal y obliga a cambiarla), cambiar clave, cerrar sesión, sesión persistente, 401 → login |
| II. Clientes y productos | Listar con búsqueda, crear, editar, eliminar; consulta de RNC en la DGII al crear cliente |

## Puesta en marcha

1. Crear el proyecto base y copiar estos archivos encima:
   ```bash
   npx create-expo-app@latest facturacion-app --template blank
   cd facturacion-app
   # copiar aquí: App.js, src/, .env.example, .gitignore (reemplazar los existentes)
   ```
2. Instalar dependencias (`expo install` elige las versiones compatibles con tu SDK):
   ```bash
   npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs \
     react-native-screens react-native-safe-area-context expo-secure-store expo-status-bar @expo/vector-icons
   npm install axios
   ```
3. Configurar el entorno:
   ```bash
   cp .env.example .env
   # editar .env: EXPO_PUBLIC_API_URL y EXPO_PUBLIC_MATRICULA (la del CAPITÁN)
   ```
4. Ajustar `src/core/endpoints.js` con las rutas reales del API (ver sección "Pendiente por confirmar").
5. Ejecutar: `npx expo start` y abrir en un teléfono Android (Expo Go) o emulador.

## Estructura

```
App.js
src/
  core/                     <- contrato compartido (B y C lo usan, NO lo modifican sin avisar)
    config.js               URL del API y matrícula (desde .env)
    endpoints.js            ÚNICO lugar con las rutas del API
    api.js                  axios + header Authorization + 401/429 + ApiError
    authStorage.js          token en expo-secure-store
    AuthContext.js          useAuth(): { token, user, signIn, signOut, mustChange, ... }
    crudService.js          servicio CRUD genérico
    theme.js, validators.js
    components/             Loading, ErrorMessage, Button, FormField, CrudList, CrudForm, EntityPicker
  features/
    auth/                   Módulo I
    clients/                Módulo II (clientes) + ClientPicker
    products/               Módulo II (productos) + ProductPicker
  navigation/
    AppNavigator.js         auth stack / cambio forzado de clave / tabs
    CatalogNavigator.js     clientes y productos
    registry.js             PUNTO DE ACOPLE para B y C
```

## Contrato para las Partes B y C

```js
import { api, ApiError, unwrapList, getId } from './src/core/api';   // axios ya configurado
import { useAuth } from './src/core/AuthContext';                     // token, user, signOut
import { theme } from './src/core/theme';
import Loading from './src/core/components/Loading';
import ErrorMessage from './src/core/components/ErrorMessage';
import FormField from './src/core/components/FormField';
import Button from './src/core/components/Button';
import ClientPicker from './src/features/clients/ClientPicker';       // <ClientPicker visible onClose onSelect={(cliente)=>...} />
import ProductPicker from './src/features/products/ProductPicker';    // <ProductPicker visible onClose onSelect={(producto)=>...} />
```

- **No** pongan el header `Authorization` a mano: `api` ya lo hace (matrícula antes del login, token después).
- Ante un 401 la app cierra sesión sola; ante un 429 `api` bloquea llamadas y lanza un `ApiError` con el mensaje.
- **Parte B:** reemplaza `invoicesTab.component` en `src/navigation/registry.js` por su navegador de facturas.
- **Parte C:** reemplaza `extraTabs[].component` y `ProfileHeaderExtra` (foto de perfil) en el mismo archivo.

## Pendiente por confirmar con la documentación del API

El código no inventa datos del API; estos puntos tienen un `TODO` y se ajustan en un solo lugar:

1. **Rutas** (`src/core/endpoints.js`): login, registro, recuperar, cambiar clave, clientes, productos, consulta de RNC.
2. **Campos del login/registro** (`src/features/auth/authService.js`): se asume `email` y `password`; el token se busca en `token` / `accessToken`; la clave temporal en `claveTemporal` / `temporaryPassword` / `password`.
3. **Campos de cliente y producto** (`CLIENT_FIELDS`, `PRODUCT_FIELDS`): se asumen `nombre`, `rnc`, `email`, `telefono`, `direccion`, `precio`, `descripcion`.
4. **Parámetro de búsqueda** (`src/core/crudService.js`): se asume `search`.
5. **Respuesta del RNC** (`clientsService.lookupRnc`): se busca `nombre` / `razonSocial`.

## Cómo probar los módulos

**Módulo I**
- Registrar una cuenta → iniciar sesión → cerrar la app y reabrirla (la sesión debe persistir).
- "Olvidé mi clave" → debe mostrar la clave temporal → al entrar con ella obliga a cambiarla.
- Perfil → Cambiar clave. Perfil → Cerrar sesión.
- Forzar un token vencido: la app debe avisar y volver al login.

**Módulo II**
- Catálogo → Clientes: buscar, crear (escribir un RNC válido y salir del campo: consulta la DGII), editar, eliminar.
- Catálogo → Productos: igual. Validaciones: campos obligatorios, RNC de 9 u 11 dígitos, precio mayor que 0.

**Revisar en la bitácora** del portal ("Llamadas al API") que no haya llamadas repetidas innecesarias.

## Reglas del API (resumen)

- Usar la matrícula del **capitán** (no la demo 99999999).
- Nunca escribir el token en el código (se guarda con `expo-secure-store`).
- Límites: 120 llamadas/min, 10 emisiones/min (200/día), 20 logins/min.
- Las facturas son reales en TesteCF: nada de pruebas en bucle.

## Git: cómo subir esta parte

```bash
git checkout -b parte-a
git add .
git commit -m "Parte A: base del proyecto + Módulo I (cuenta y sesión)"
git push -u origin parte-a
# luego: Módulo II
git add . && git commit -m "Parte A: Módulo II (clientes y productos)" && git push
```
Orden: primero **base + Módulo I** (avisar al equipo), después **Módulo II**, y recién ahí merge a `main`.
Nunca subir `.env` (ya está en `.gitignore`).
