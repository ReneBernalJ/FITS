# LaloFit

App móvil (iOS + Android) para que el coach **Lalo** administre rutinas, dietas
y videos de sus clientes, y para que los clientes consulten sus planes.

## Stack
- **Expo SDK 51 + React Native 0.74** (TypeScript)
- **Expo Router** (file-based, layouts por rol)
- **NativeWind** (Tailwind para RN) — tema oscuro deportivo
- **Supabase** — Postgres + Auth + Storage + RLS
- **TanStack Query + Zustand** — data y sesión
- **expo-video** — reproductor integrado
- **react-hook-form + zod** — formularios del admin

## Setup rápido

```bash
# 1) Dependencias
npm install

# 2) Variables de entorno
cp .env.example .env
#  EXPO_PUBLIC_SUPABASE_URL=...
#  EXPO_PUBLIC_SUPABASE_ANON_KEY=...

# 3) Base de datos (en Supabase SQL Editor)
#    Ejecuta: supabase/migrations/0001_init.sql

# 4) Bucket de Storage
#    Crea el bucket privado "exercise-videos"

# 5) Edge Function para alta de clientes (admin crea cuenta sin perder su sesión)
#    Requiere Supabase CLI: https://supabase.com/docs/guides/cli
supabase login
supabase link --project-ref <tu-project-ref>
supabase functions deploy create-client
#    No hace falta configurar secrets: SUPABASE_URL / SERVICE_ROLE_KEY ya vienen
#    inyectados en el runtime de la función.

# 6) Crear admin (en SQL Editor, después de registrar a Lalo en Auth)
update profiles set role = 'admin' where id = '<uuid-de-lalo>';

# 7) Correr la app
npm run start
```

## Notificaciones push (recordatorios diarios)

El cliente puede activar un recordatorio diario desde su perfil. Funciona como
**notificación local programada** (no necesita servidor). Permisos se piden la
primera vez que se activa. En iOS funciona dentro de Expo Go; en Android Expo
Go las notificaciones programadas son limitadas, así que para producción usa
un **development build / EAS build**:

```bash
npx expo install expo-notifications
eas build --profile development --platform android
```

## Estructura

```
app/                       # Rutas (Expo Router)
  (auth)/login.tsx         # Login
  (client)/                # Tabs cliente
    routine/index.tsx      # Carrusel Lun–Dom
    exercise/[id].tsx      # Detalle + video
    diet/index.tsx         # Plan alimentación
    profile.tsx
  (admin)/                 # Tabs admin
    dashboard.tsx
    clients/               # CRUD clientes
    exercises/             # Catálogo + alta con video
src/
  components/              # UI, routine, video, admin
  hooks/                   # useAuth, useRoutine, useDiet, useClients
  services/supabase/       # client, auth, routines, diets, storage
  store/session.ts         # Zustand
  theme/, types/
supabase/migrations/       # SQL inicial + RLS
```

## Roles
- **admin**: puede escribir todo (rutinas, dietas, ejercicios, videos)
- **client**: solo lee lo suyo (forzado por RLS en Postgres)

El layout raíz redirige según `profiles.role` después del login.
