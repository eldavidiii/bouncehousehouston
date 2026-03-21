import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST() {
  try {
    // Create admin user
    const hashedPassword = await bcrypt.hash('mamylau2024', 10)
    await prisma.adminUser.upsert({
      where: { email: 'admin@mamylau.mx' },
      update: {},
      create: {
        email: 'admin@mamylau.mx',
        password: hashedPassword,
        name: 'Administrador',
      },
    })

    // Create categories
    const categories = [
      { name: 'Pan Dulce', slug: 'pan-dulce', description: 'El clásico pan mexicano para tu café', sortOrder: 1 },
      { name: 'Pan Salado', slug: 'pan-salado', description: 'Bolillos, teleras y más', sortOrder: 2 },
      { name: 'Pasteles', slug: 'pasteles', description: 'Pasteles para toda ocasión', sortOrder: 3 },
      { name: 'Galletas', slug: 'galletas', description: 'Crujientes y deliciosas', sortOrder: 4 },
      { name: 'Postres', slug: 'postres', description: 'Los mejores postres caseros', sortOrder: 5 },
      { name: 'Especiales', slug: 'especiales', description: 'Pedidos personalizados y de temporada', sortOrder: 6 },
    ]

    const categoryMap: Record<string, string> = {}
    for (const cat of categories) {
      const created = await prisma.category.upsert({
        where: { slug: cat.slug },
        update: cat,
        create: cat,
      })
      categoryMap[cat.slug] = created.id
    }

    // Create products
    const products = [
      // Pan Dulce
      { name: 'Concha de Vainilla', slug: 'concha-vainilla', description: 'La clásica concha con cobertura de vainilla, esponjosa y dulce. Perfecta para acompañar tu café de la mañana.', price: 15, categorySlug: 'pan-dulce', featured: true },
      { name: 'Concha de Chocolate', slug: 'concha-chocolate', description: 'Concha con deliciosa cobertura de chocolate. Un favorito de siempre.', price: 15, categorySlug: 'pan-dulce', featured: true },
      { name: 'Oreja', slug: 'oreja', description: 'Pan hojaldrado con azúcar caramelizada. Crujiente por fuera, suave por dentro.', price: 18, categorySlug: 'pan-dulce', featured: true },
      { name: 'Cuernito', slug: 'cuernito', description: 'Cuerno de mantequilla, doradito y perfecto para el desayuno.', price: 16, categorySlug: 'pan-dulce', featured: true },
      { name: 'Rol de Canela', slug: 'rol-de-canela', description: 'Rollo de canela glaseado, suave y aromático. Recién salido del horno.', price: 25, categorySlug: 'pan-dulce', featured: true },
      { name: 'Polvorón', slug: 'polvoron', description: 'Galleta de mantequilla que se deshace en la boca. Tradición mexicana pura.', price: 12, categorySlug: 'pan-dulce' },
      { name: 'Garibaldi', slug: 'garibaldi', description: 'Pan relleno de mermelada de chabacano cubierto con grageas de colores.', price: 18, categorySlug: 'pan-dulce' },
      { name: 'Beso', slug: 'beso', description: 'Dos tapas de pan dulce unidas con mermelada. Dulce como un beso.', price: 14, categorySlug: 'pan-dulce' },

      // Pan Salado
      { name: 'Bolillo', slug: 'bolillo', description: 'El clásico bolillo crujiente por fuera, suave por dentro. Ideal para tortas y molletes.', price: 5, categorySlug: 'pan-salado' },
      { name: 'Telera', slug: 'telera', description: 'Pan suave y esponjoso, perfecto para tortas.', price: 6, categorySlug: 'pan-salado' },
      { name: 'Birote', slug: 'birote', description: 'Pan crujiente estilo Guadalajara. Perfecto para tortas ahogadas.', price: 7, categorySlug: 'pan-salado' },

      // Pasteles
      { name: 'Pastel de Chocolate', slug: 'pastel-chocolate', description: 'Tres capas de bizcocho de chocolate con betún de chocolate belga. Para 12 personas.', price: 450, categorySlug: 'pasteles', featured: true },
      { name: 'Tres Leches', slug: 'tres-leches', description: 'Nuestro famoso pastel de tres leches, bañado en leche evaporada, condensada y crema. Para 12 personas.', price: 420, categorySlug: 'pasteles', featured: true },
      { name: 'Cheesecake de Frutos Rojos', slug: 'cheesecake-frutos-rojos', description: 'Cheesecake cremoso con coulis de frutos rojos y base de galleta. Para 10 personas.', price: 480, categorySlug: 'pasteles' },
      { name: 'Pastel de Zanahoria', slug: 'pastel-zanahoria', description: 'Bizcocho de zanahoria con nuez y betún de queso crema. Para 12 personas.', price: 430, categorySlug: 'pasteles' },
      { name: 'Pastel Personalizado', slug: 'pastel-personalizado', description: 'Diseñamos tu pastel ideal para cualquier ocasión. Contáctanos para cotizar.', price: 600, categorySlug: 'especiales', featured: true },

      // Galletas
      { name: 'Galletas de Mantequilla', slug: 'galletas-mantequilla', description: 'Paquete de 6 galletas de mantequilla artesanales. Crujientes y deliciosas.', price: 45, categorySlug: 'galletas' },
      { name: 'Galletas de Chispas de Chocolate', slug: 'galletas-chispas-chocolate', description: 'Paquete de 6 galletas con chispas de chocolate belga. Suaves por dentro.', price: 50, categorySlug: 'galletas' },
      { name: 'Galletas de Avena y Pasas', slug: 'galletas-avena-pasas', description: 'Paquete de 6 galletas de avena con pasas. Saludables y deliciosas.', price: 45, categorySlug: 'galletas' },

      // Postres
      { name: 'Flan Napolitano', slug: 'flan-napolitano', description: 'Flan cremoso con caramelo, estilo casero de la abuela. Para 8 personas.', price: 180, categorySlug: 'postres' },
      { name: 'Gelatina de Mosaico', slug: 'gelatina-mosaico', description: 'Gelatina de colores con leche. Perfecta para fiestas. Para 10 personas.', price: 120, categorySlug: 'postres' },
      { name: 'Pay de Limón', slug: 'pay-limon', description: 'Pay de limón con merengue italiano tostado. Refrescante y cremoso. Para 8 personas.', price: 250, categorySlug: 'postres' },
    ]

    for (const product of products) {
      const { categorySlug, ...data } = product
      await prisma.product.upsert({
        where: { slug: data.slug },
        update: { ...data, categoryId: categoryMap[categorySlug] },
        create: { ...data, categoryId: categoryMap[categorySlug] },
      })
    }

    // Create delivery zones
    const zones = [
      { name: 'Centro / Roma / Condesa', zipCodes: '06000,06100,06140,06170,06600,06700', fee: 40, minOrder: 100 },
      { name: 'Del Valle / Narvarte', zipCodes: '03100,03020,03200,03300,03023', fee: 35, minOrder: 100 },
      { name: 'Coyoacán / Tlalpan', zipCodes: '04000,04100,04310,04360,14000,14050', fee: 55, minOrder: 150 },
      { name: 'Polanco / Anzures', zipCodes: '11510,11520,11530,11590', fee: 50, minOrder: 100 },
      { name: 'Santa Fe / Lomas', zipCodes: '01210,01219,05300,05348,11000,11010', fee: 70, minOrder: 200 },
    ]

    for (const zone of zones) {
      const existing = await prisma.deliveryZone.findFirst({ where: { name: zone.name } })
      if (!existing) {
        await prisma.deliveryZone.create({ data: zone })
      }
    }

    // Create store settings
    const settings = await prisma.storeSettings.findFirst()
    if (!settings) {
      await prisma.storeSettings.create({
        data: {
          storeName: 'Panadería Mamy Lau',
          phone: '55 1234 5678',
          email: 'hola@mamylau.mx',
          address: 'Col. Del Valle, Ciudad de México, CDMX',
          openHours: 'Lunes a Sábado: 7:00 - 20:00, Domingo: 8:00 - 15:00',
          minOrderAmount: 100,
        },
      })
    }

    return NextResponse.json({ success: true, message: 'Base de datos inicializada correctamente' })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ error: 'Error al inicializar la base de datos' }, { status: 500 })
  }
}
