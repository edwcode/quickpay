# Nova Store — checkout con tarjeta de crédito

Prueba técnica de mobile + backend: un checkout de tarjeta de crédito de punta a punta.
La app es una tienda de tecnología ficticia (Nova Store) con un catálogo simple, carrito,
formulario de tarjeta con validación y detección de marca, resumen de pago y pantalla de
resultado de la transacción. El backend crea la transacción, la envía a una pasarela de
pagos en modo sandbox y actualiza inventario según el resultado.

Monorepo:

```
.
├── App.tsx, index.js, src/        # app móvil (React Native CLI, sin Expo)
├── backend/                       # API en NestJS
├── android/, ios/                 # proyectos nativos
└── release/                       # .apk / .ipa listos para instalar
```

## Stack

**Mobile**
- React Native 0.86 (React Native CLI puro, sin Expo), TypeScript
- Redux Toolkit + `react-redux` (Flux) para el estado global
- `redux-persist` sobre `AsyncStorage`, con el estado de checkout cifrado con AES
  (`crypto-js`) antes de tocar disco
- React Navigation (native-stack)
- Jest + `@testing-library/react-native` para pruebas

**Backend**
- NestJS + TypeScript
- Arquitectura hexagonal por módulo: `domain/` (entidades y puertos) → `application/`
  (casos de uso) → `infrastructure/` (controladores, repositorios, adaptador de la
  pasarela de pago). Los repositorios son en memoria (sin base de datos externa que
  levantar) e implementan una interfaz de dominio, así que cambiarlos por Postgres/Mongo
  más adelante es cuestión de escribir un adaptador nuevo.
- Jest para pruebas unitarias

## Cómo correrlo

### 1. Backend

```bash
cd backend
cp .env.example .env       # ya trae las llaves de sandbox de la prueba
npm install
npm run start:dev          # http://localhost:3000
```

Variables de entorno (`backend/.env`):

| variable | descripción |
|---|---|
| `PORT` | puerto del servidor (default 3000) |
| `PAYMENTS_API_BASE_URL` | URL base de la pasarela en sandbox |
| `PAYMENTS_API_PUBLIC_KEY` | llave pública (tokenización de tarjeta) |
| `PAYMENTS_API_PRIVATE_KEY` | llave privada (creación/consulta de transacciones) |
| `PAYMENTS_API_INTEGRITY_SECRET` | secreto para la firma de integridad de la transacción |

### 2. Mobile

```bash
npm install

# iOS
bundle install               # solo la primera vez
bundle exec pod install
npm run ios

# Android
npm run android
```

La app apunta al backend en `src/services/config.ts`. Por defecto usa
`http://10.0.2.2:3000` en el emulador de Android (alias al `localhost` de la máquina)
y `http://localhost:3000` en iOS. Si corres en un dispositivo físico, cambia esa
constante por la IP de tu máquina en la red local.

Con el backend corriendo, `npm run ios` deja la app usable de inmediato: catálogo
cargado desde `/products`, carrito, checkout y pago real contra el sandbox.

## El flujo de la app

1. **Splash** — mientras se resuelve la llave de cifrado y se arma el store.
2. **Home** — grid de productos (nombre, descripción, precio, stock) con un stepper
   para agregar 1 a N unidades de cada uno.
3. **Selección** — ocurre en la misma Home; el carrito puede tener varios productos a
   la vez.
4. **Checkout** — resumen del pedido y botón "Pagar con tarjeta de crédito", que abre
   un backdrop (bottom sheet) con el formulario de tarjeta.
5. **Datos de tarjeta** — número, nombre del titular, vencimiento y CVC, con
   validación de Luhn, vencimiento y detección de marca (Visa/Mastercard) en vivo.
6. **Resumen de pago** — segundo backdrop con el detalle del pedido, la tarjeta
   enmascarada y el correo del comprador. Al confirmar, se llama al backend.
7. **Resultado de la transacción** — aprobado, rechazado o error, con el detalle de
   la transacción y un botón para volver a la tienda (limpia carrito y estado).

Si el backend rechaza la solicitud por datos incompletos/ inválidos (400) o por un
error de red, se muestra un toast y el usuario se queda en checkout para corregir. Si
la transacción sí llegó a la pasarela y fue aprobada o rechazada, eso se muestra como
resultado final en la última pantalla — es la diferencia entre "no pudimos ni intentar
cobrar" y "cobramos, y así salió".

## Qué pasa en el backend cuando se paga

`POST /transactions` recibe los ítems del carrito, el correo y los datos de tarjeta:

1. Resuelve cada producto, valida stock y calcula el total.
2. Crea la transacción en estado `PENDING` con una referencia única.
3. Tokeniza la tarjeta y crea la transacción en la pasarela (sandbox).
4. Hace poll de la transacción hasta que deja de estar `PENDING` (con límite de
   intentos).
5. Actualiza la transacción local con el resultado (`APPROVED` / `DECLINED` / `ERROR`)
   y, solo si fue aprobada, descuenta el stock de cada producto.

`GET /products` y `GET /transactions/:id` completan la API. Las validaciones de DTO
(`class-validator`) rechazan de una vez cualquier solicitud con datos de tarjeta
incompletos, sin necesidad de llegar a la pasarela.

### Tarjetas de prueba (sandbox)

- `4242 4242 4242 4242` → aprobada
- `4111 1111 1111 1111` → rechazada

Cualquier fecha de vencimiento futura y CVC de 3 dígitos.

## Seguridad y persistencia

- El carrito se persiste tal cual (no es información sensible).
- El resultado de la última transacción se persiste cifrado con AES. La llave de
  cifrado se genera una vez con `react-native-get-random-values` (polyfill de
  `crypto.getRandomValues`, indispensable en RN porque no existe Web Crypto nativo) y
  se guarda en `AsyncStorage`. Si por lo que sea no se puede leer/escribir el storage,
  la app no se cuelga: sigue con una llave de sesión y el usuario ni se entera.
- El número completo de tarjeta y el CVC nunca se persisten — solo viven en el estado
  local del formulario mientras se está pagando, y se descartan apenas se envía el
  pago.

## Tests y cobertura

```bash
npm test              # mobile
npm run test:coverage # con reporte de cobertura (mobile)

cd backend
npm test
npm run test:cov      # con reporte de cobertura
```

**Backend** — 37 tests, 11 suites:

| | Statements | Branch | Functions | Lines |
|---|---|---|---|---|
| Total | 99.5% | 83.33% | 100% | 99.43% |

**Mobile** — 77 tests, 21 suites:

| | Statements | Branch | Functions | Lines |
|---|---|---|---|---|
| Total | 96.11% | 86.27% | 94.11% | 96.16% |

Ambos superan el 80% pedido. El único archivo que se queda corto en cobertura de
funciones es `RootNavigator.tsx` (pura configuración de navegación, sin lógica que
probar de forma útil).

## Docker (backend)

```bash
cd backend
docker build -t nova-checkout-api .
docker run --env-file .env -p 3000:3000 nova-checkout-api
```

El Dockerfile es multi-stage (build + runtime en `node:20-alpine`). No hay despliegue
en la nube para esta entrega — se dejó por fuera del alcance a propósito, ver más
abajo.

## Decisiones y límites conocidos

- **Un solo producto o varios a la vez**: el backend acepta un arreglo de ítems por
  transacción, así que el carrito puede tener varios productos distintos en una sola
  compra.
- **Repositorios en memoria**: el catálogo y las transacciones viven en memoria del
  proceso del backend (se resetean si el servidor se reinicia). Está detrás de una
  interfaz de dominio (`ProductRepository`, `TransactionRepository`), así que
  cambiarlos por una base de datos real es agregar un adaptador nuevo sin tocar los
  casos de uso.
- **Sin deploy en la nube**: se corre local + Dockerfile, sin publicar en AWS/Render.
- **Sin Docker probado localmente**: no tengo Docker instalado en mi máquina para
  correr el build de la imagen, así que el Dockerfile sigue el patrón estándar
  multi-stage pero no lo verifiqué armando la imagen. El código que empaqueta sí
  está probado (`npm run build` + `npm test` pasan). Antes de usarlo como imagen
  final, corran `docker build` una vez para confirmar.
- **Imágenes de producto**: se usan imágenes de stock (`picsum.photos`) como
  placeholder visual — no hay assets de producto reales en esta prueba.
