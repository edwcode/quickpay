# Nova Store API

Backend en NestJS del checkout de tarjeta de crédito. Ver el README en la raíz del
repo para la descripción completa del proyecto (mobile + backend), el flujo de pago y
los resultados de cobertura de tests.

## Setup rápido

```bash
cp .env.example .env
npm install
npm run start:dev   # http://localhost:3000
```

## Scripts

- `npm run start:dev` — servidor con recarga en caliente
- `npm run build` — build de producción a `dist/`
- `npm test` — tests unitarios
- `npm run test:cov` — tests con reporte de cobertura
- `npm run test:e2e` — tests end-to-end (requiere el servidor apagado, levanta uno propio)

## Endpoints

- `GET /health`
- `GET /products`
- `GET /products/:id`
- `POST /transactions`
- `GET /transactions/:id`

## Docker

```bash
docker build -t nova-checkout-api .
docker run --env-file .env -p 3000:3000 nova-checkout-api
```
