# Panadería Mamy Lau 🍞

Tienda en línea para **Panadería Mamy Lau**, una panadería artesanal familiar en Ciudad de México.

## Tech Stack

- **Next.js** 16 + TypeScript
- **Tailwind CSS** v4
- **Prisma** (SQLite local / PostgreSQL production)
- **Zustand** para estado del carrito
- Diseño retro estilo años 70

## Inicio Rápido

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Crear base de datos y migrar
npx prisma db push

# Poblar datos de ejemplo
npx tsx prisma/seed.ts

# Iniciar servidor de desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

## Credenciales de Administrador

- **URL:** `/admin/login`
- **Email:** `admin@mamylau.mx`
- **Password:** `mamylau2024`

## Características

### Tienda
- Catálogo de productos con categorías y búsqueda
- Carrito de compras persistente
- Checkout con entrega a domicilio o recoger en tienda
- Diseño mobile-first con estética retro

### Admin
- Dashboard con estadísticas
- CRUD de productos
- Gestión de pedidos con estados
- Zonas de entrega

## Estructura del Proyecto

```
src/
  app/          → Rutas y páginas (Next.js App Router)
  components/   → Componentes React reutilizables
  lib/          → Utilidades, Prisma client, auth
  store/        → Estado global (Zustand)
prisma/
  schema.prisma → Esquema de base de datos
  seed.ts       → Datos de ejemplo
```

## Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | URL de conexión a la base de datos |

## Próximas Mejoras

- [ ] Integración con Mercado Pago
- [ ] Notificaciones por WhatsApp
- [ ] Confirmación por email
- [ ] Recuperación de carritos abandonados
- [ ] Subida de imágenes para productos
- [ ] PWA para experiencia móvil nativa
