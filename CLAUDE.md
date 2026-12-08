# Menú 3D
Carta digital por QR con video por plato y métricas para restaurantes.

## Reglas
- Respondé y comentá el código en español rioplatense.
- Nunca agregues firma, co-autoría ni menciones a Claude o Anthropic en commits, PRs o código.
- Pablo aprende mientras construimos: antes de cada cambio, explicá en 2 líneas qué vas a hacer y por qué. Después del cambio, resumí qué archivos tocaste.
- Cambios chicos y verificables. No toques archivos fuera de lo pedido.
- TypeScript strict. Toda entrada externa se valida con Zod.
- Cada función nueva llega con pruebas positivas y negativas.
- Nada de claves ni secretos en el repo.
- Cuando haya una alternativa más simple, mostrala primero.
- Verificación por defecto: pnpm typecheck y pnpm test. Respondé "OK" o solo los errores.
- Nada de capturas, mediciones ni Playwright salvo que se pida.
- Respuestas cortas: qué cambió y qué archivos tocaste, sin repetir código.
- En Windows no uses python ni python3 (es un alias de la Store y se cuelga). Para editar, usá las herramientas de edición; para scripts, node o tsx.

## Stack
pnpm monorepo · TypeScript · Zod · Vitest · Cloudflare Workers + Hono · D1 + Drizzle · R2 · Tinybird · React + Vite.
