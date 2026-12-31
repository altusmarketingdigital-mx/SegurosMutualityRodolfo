# Red Protección — Sistema de Membresía MLM (10 Niveles · Directos Ilimitados)

Plataforma Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM (PostgreSQL) lista para despliegue en **Vercel**.

## Despliegue a Producción (Vercel + Neon/Supabase)

1. **Base de datos PostgreSQL:**
   - Crea un proyecto gratuito en [Neon](https://neon.tech) o [Supabase](https://supabase.com) y copia tu `DATABASE_URL`.
2. **Inicializar tablas y datos base (1 sola vez):**
   ```bash
   cd mlm-membresia
   cp .env.example .env
   # Pega tu DATABASE_URL en .env
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
3. **Desplegar en Vercel:**
   - Importa el repositorio en [Vercel](https://vercel.com/new).
   - En **Root Directory**, selecciona `mlm-membresia`.
   - Agrega las variables de entorno en **Settings → Environment Variables**:
     - `DATABASE_URL` (tu cadena de conexión PostgreSQL)
     - `NEXT_PUBLIC_APP_URL` (tu dominio, ej. `https://tu-dominio.vercel.app`)
     - `NEXT_PUBLIC_DEMO_MODE` (`true` para pruebas iniciales o `false` al conectar APIs de producción)
   - Haz clic en **Deploy**.
