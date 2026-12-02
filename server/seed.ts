import 'dotenv/config';
import { getDb, hashPassword } from './db.ts';
import { CATALOG_SEED_PRODUCTS } from './catalogData.ts';

export function seedDatabase(forceCatalogRefresh = false): void {
  const db = getDb();
  const now = new Date().toISOString();

  const existingProductCountRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM products')
    .get() as { cnt: number };

  if (existingProductCountRow.cnt === 0 || forceCatalogRefresh) {
    db.exec('BEGIN IMMEDIATE;');
    try {
      const upsertProduct = db.prepare(`
        INSERT INTO products (
          id, slug, name, subtitle, category, description,
          fabric_details_json, care_instructions_json, base_price_kobo,
          is_available, is_featured, is_new_arrival, is_customizable, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          slug = excluded.slug,
          name = excluded.name,
          subtitle = excluded.subtitle,
          category = excluded.category,
          description = excluded.description,
          fabric_details_json = excluded.fabric_details_json,
          care_instructions_json = excluded.care_instructions_json,
          base_price_kobo = excluded.base_price_kobo,
          is_available = excluded.is_available,
          is_featured = excluded.is_featured,
          is_new_arrival = excluded.is_new_arrival,
          is_customizable = excluded.is_customizable
      `);

      const insertVariant = db.prepare(`
        INSERT OR IGNORE INTO product_variants (
          id, product_id, sku, color_name, color_hex, size, stock, price_kobo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const upsertImage = db.prepare(`
        INSERT INTO product_images (
          id, product_id, url, alt, is_primary, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          url = excluded.url,
          alt = excluded.alt,
          is_primary = excluded.is_primary,
          sort_order = excluded.sort_order
      `);

      for (const product of CATALOG_SEED_PRODUCTS) {
        upsertProduct.run(
          product.id,
          product.slug,
          product.name,
          product.subtitle,
          product.category,
          product.description,
          JSON.stringify(product.fabricDetails),
          JSON.stringify(product.careInstructions),
          product.basePriceKobo,
          product.isAvailable ? 1 : 0,
          product.isFeatured ? 1 : 0,
          product.isNewArrival ? 1 : 0,
          product.isCustomizable ? 1 : 0,
          now
        );

        for (const variant of product.variants) {
          insertVariant.run(
            variant.id,
            product.id,
            variant.sku,
            variant.colorName,
            variant.colorHex,
            variant.size,
            variant.stock,
            variant.priceKobo
          );
        }

        for (const img of product.images) {
          upsertImage.run(
            img.id,
            product.id,
            img.url,
            img.alt,
            img.isPrimary ? 1 : 0,
            img.order
          );
        }
      }

      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Seed lowest-privilege demo customer account if missing so reviewers can test immediately
  const demoUserId = 'user-demo-seun';
  const existingDemo = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get('seun@diranwears.com') as { id: string } | undefined;

  if (!existingDemo) {
    db.prepare(`
      INSERT INTO users (id, first_name, last_name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'customer', ?)
    `).run(
      demoUserId,
      'Oluwaseun',
      'Diran',
      'seun@diranwears.com',
      '+234 803 456 7890',
      hashPassword('DemoPass2026!'),
      now
    );

    const existingOrder = db
      .prepare('SELECT id FROM orders WHERE order_reference = ?')
      .get('DW-2026-8841');

    if (!existingOrder) {
      db.prepare(`
        INSERT INTO orders (
          id, order_reference, user_id, guest_key, customer_email, status,
          subtotal_kobo, shipping_kobo, total_kobo, item_count,
          shipping_address_json, delivery_method, payment_method, idempotency_key, created_at
        ) VALUES (?, ?, ?, NULL, ?, 'processing', ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'ord-8841',
        'DW-2026-8841',
        demoUserId,
        'seun@diranwears.com',
        13000000,
        0,
        13000000,
        2,
        JSON.stringify({
          fullName: 'Oluwaseun Diran',
          street: '14 Alexander Avenue, Ikoyi',
          city: 'Lagos',
          state: 'Lagos State',
          country: 'Nigeria',
          phone: '+234 803 456 7890'
        }),
        'Ikoyi Atelier Studio Pickup (14 Alexander Ave)',
        'Demo Order Simulation (No real payment charged)',
        'seed-dw-2026-8841',
        '11 Nov 2026, 09:14 AM'
      );

      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (
          id, order_id, product_id, variant_id, product_name, color_name,
          size, price_at_purchase_kobo, quantity, subtotal_kobo, image, customization_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
      `);

      insertOrderItem.run(
        'ord-item-1',
        'ord-8841',
        'prod-001',
        'var-1-m-ivory',
        'Atelier Double-Breasted Linen Blazer',
        'Warm Ivory',
        'M',
        7800000,
        1,
        7800000,
        '/media/product_blazer_1794392884561.jpg'
      );

      insertOrderItem.run(
        'ord-item-2',
        'ord-8841',
        'prod-002',
        'var-2-32-charcoal',
        'Pleated Wide-Leg Wool-Blend Trousers',
        'Deep Charcoal',
        '32',
        5200000,
        1,
        5200000,
        '/media/product_trousers_1794392884149.jpg'
      );
    }
  }
}

// Allow running standalone via `npm run seed`
const isDirectRun =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.endsWith('seed.ts');

if (isDirectRun) {
  seedDatabase(true);
  console.log('DIRAN WEARS database migrated and seeded successfully.');
}
