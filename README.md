# CYCLING COACH

Aplicación PWA para planificar ciclismo y fuerza, registrar sesiones y visualizar estadísticas.

## Stack
- React + TypeScript + Vite
- Supabase (Auth + PostgreSQL)
- Vite PWA
- Recharts para estadísticas (fase posterior)

## Desarrollo local
1. Instala Node.js LTS.
2. Ejecuta `npm install`.
3. Copia `.env.example` a `.env.local`.
4. Añade la URL del proyecto Supabase y su clave pública (publishable/anon).
5. Ejecuta `npm run dev`.

No introduzcas nunca claves secretas de servicio en variables `VITE_*` ni en el repositorio.

## Estado
Primera interfaz responsive creada. La persistencia y autenticación Supabase se conectarán en la siguiente fase.
