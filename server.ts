import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import { getDb, hashPassword, verifyPassword, hashSessionToken } from './server/db.ts';
import { seedDatabase } from './server/seed.ts';

const PORT = Number(process.env.PORT) || 3000;
const CUSTOMIZATION_FEE_KOBO = 450000; // ₦4,500
const FREE_SHIPPING_THRESHOLD_KOBO = 10000000; // ₦100,000
const MEDIA_DIR = path.resolve(process.cwd(), 'src', 'assets', 'images');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
}

interface RequestWithContext extends Request {
  authUser?: AuthUser | null;
  guestKey?: string | null;
}

function sanitizeGuestKey(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return /^[a-zA-Z0-9_-]{8,64}$/.test(trimmed) ? trimmed : null;
}

function loadProductsFromDb(filters?: {
  search?: string;
  category?: string;
  size?: string;
  color?: string;
  inStock?: boolean;
  sort?: string;
}) {
  const db = getDb();
  const productRows = db
    .prepare(
      `SELECT id, slug, name, subtitle, category, description,
              fabric_details_json, care_instructions_json, base_price_kobo,
              is_available, is_featured, is_new_arrival, is_customizable
       FROM products
       WHERE is_available = 1`
    )
    .all() as Array<Record<string, unknown>>;

  const variantRows = db
    .prepare(
      `SELECT id, product_id, sku, color_name, color_hex, size, stock, price_kobo
       FROM product_variants`
    )
    .all() as Array<Record<string, unknown>>;

  const imageRows = db
    .prepare(
      `SELECT id, product_id, url, alt, is_primary, sort_order
       FROM product_images
       ORDER BY sort_order ASC`
    )
    .all() as Array<Record<string, unknown>>;

  const variantsByProduct = new Map<string, Array<Record<string, unknown>>>();
  for (const v of variantRows) {
    const pid = String(v.product_id);
    const list = variantsByProduct.get(pid) || [];
    list.push({
      id: v.id,
      sku: v.sku,
      colorName: v.color_name,
      colorHex: v.color_hex,
      size: v.size,
      stock: Number(v.stock),
      priceKobo: Number(v.price_kobo)
    });
    variantsByProduct.set(pid, list);
  }

  const imagesByProduct = new Map<string, Array<Record<string, unknown>>>();
  for (const img of imageRows) {
    const pid = String(img.product_id);
    const list = imagesByProduct.get(pid) || [];
    list.push({
      id: img.id,
      url: img.url,
      alt: img.alt,
      isPrimary: Boolean(img.is_primary),
      order: Number(img.sort_order)
    });
    imagesByProduct.set(pid, list);
  }

  let products = productRows.map((p) => {
    const id = String(p.id);
    return {
      id,
      slug: String(p.slug),
      name: String(p.name),
      subtitle: String(p.subtitle),
      category: String(p.category),
      description: String(p.description),
      fabricDetails: JSON.parse(String(p.fabric_details_json)) as string[],
      careInstructions: JSON.parse(String(p.care_instructions_json)) as string[],
      basePriceKobo: Number(p.base_price_kobo),
      isAvailable: Boolean(p.is_available),
      isFeatured: Boolean(p.is_featured),
      isNewArrival: Boolean(p.is_new_arrival),
      isCustomizable: Boolean(p.is_customizable),
      images: imagesByProduct.get(id) || [],
      variants: (variantsByProduct.get(id) || []) as Array<{
        id: string;
        sku: string;
        colorName: string;
        colorHex: string;
        size: string;
        stock: number;
        priceKobo: number;
      }>
    };
  });

  if (filters) {
    const q = filters.search?.trim().toLowerCase();
    if (q) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (filters.category && filters.category !== 'All') {
      products = products.filter((p) => p.category === filters.category);
    }

    if (filters.size && filters.size !== 'All') {
      products = products.filter((p) => p.variants.some((v) => v.size === filters.size));
    }

    if (filters.color && filters.color !== 'All') {
      const c = filters.color.toLowerCase();
      products = products.filter((p) =>
        p.variants.some((v) => v.colorName.toLowerCase() === c)
      );
    }

    if (filters.inStock) {
      products = products.filter((p) => p.variants.some((v) => v.stock > 0));
    }

    if (filters.sort === 'price-asc') {
      products.sort((a, b) => a.basePriceKobo - b.basePriceKobo);
    } else if (filters.sort === 'price-desc') {
      products.sort((a, b) => b.basePriceKobo - a.basePriceKobo);
    } else if (filters.sort === 'newest') {
      products.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }
  }

  return products;
}

function hydrateOrder(orderRow: Record<string, unknown>) {
  const db = getDb();
  const itemRows = db
    .prepare(
      `SELECT id, product_id, variant_id, product_name, color_name, size,
              price_at_purchase_kobo, quantity, subtotal_kobo, image, customization_json
       FROM order_items
       WHERE order_id = ?`
    )
    .all(String(orderRow.id)) as Array<Record<string, unknown>>;

  return {
    id: String(orderRow.id),
    orderReference: String(orderRow.order_reference),
    createdAt: String(orderRow.created_at),
    status: String(orderRow.status),
    subtotalKobo: Number(orderRow.subtotal_kobo),
    shippingKobo: Number(orderRow.shipping_kobo),
    totalKobo: Number(orderRow.total_kobo),
    itemCount: Number(orderRow.item_count),
    shippingAddress: JSON.parse(String(orderRow.shipping_address_json)),
    deliveryMethod: String(orderRow.delivery_method),
    paymentMethod: String(orderRow.payment_method),
    items: itemRows.map((it) => ({
      id: String(it.id),
      productId: String(it.product_id),
      variantId: String(it.variant_id),
      productName: String(it.product_name),
      colorName: String(it.color_name),
      size: String(it.size),
      priceAtPurchaseKobo: Number(it.price_at_purchase_kobo),
      quantity: Number(it.quantity),
      subtotalKobo: Number(it.subtotal_kobo),
      image: String(it.image),
      customization: it.customization_json
        ? JSON.parse(String(it.customization_json))
        : undefined
    }))
  };
}

function loadCartForOwner(ownerKey: string) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.id, c.product_id, c.variant_id, c.quantity, c.customization_json,
              p.name AS product_name, p.is_customizable,
              v.color_name, v.size, v.stock, v.price_kobo,
              (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS product_image
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       JOIN product_variants v ON v.id = c.variant_id
       WHERE c.owner_key = ?
       ORDER BY c.created_at ASC`
    )
    .all(ownerKey) as Array<Record<string, unknown>>;

  return rows.map((r) => {
    const customization = r.customization_json
      ? JSON.parse(String(r.customization_json))
      : undefined;
    const baseUnitPrice = Number(r.price_kobo);
    const extraFee =
      customization && Boolean(r.is_customizable) ? CUSTOMIZATION_FEE_KOBO : 0;

    return {
      id: String(r.id),
      productId: String(r.product_id),
      variantId: String(r.variant_id),
      productName: customization
        ? `${String(r.product_name)} (Custom)`
        : String(r.product_name),
      productImage: String(r.product_image || ''),
      colorName: String(r.color_name),
      size: String(r.size),
      unitPriceKobo: baseUnitPrice + extraFee,
      quantity: Number(r.quantity),
      maxStock: Number(r.stock),
      customization
    };
  });
}

function validateCustomization(
  raw: unknown,
  isProductCustomizable: boolean
): {
  text: string;
  placement: 'left-chest' | 'center-chest' | 'upper-back';
  fontStyle: 'serif' | 'sans';
  inkColorName: string;
  inkColorHex: string;
  extraFeeKobo: number;
} | null {
  if (!raw || typeof raw !== 'object' || !isProductCustomizable) return null;
  const obj = raw as Record<string, unknown>;
  const text = typeof obj.text === 'string' ? obj.text.trim().slice(0, 24) : '';
  if (!text) return null;

  const placement =
    obj.placement === 'left-chest' ||
    obj.placement === 'center-chest' ||
    obj.placement === 'upper-back'
      ? obj.placement
      : 'left-chest';

  const fontStyle = obj.fontStyle === 'sans' ? 'sans' : 'serif';
  const inkColorName =
    typeof obj.inkColorName === 'string' && obj.inkColorName.trim()
      ? obj.inkColorName.trim().slice(0, 32)
      : 'Muted Olive';
  const inkColorHex =
    typeof obj.inkColorHex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(obj.inkColorHex)
      ? obj.inkColorHex
      : '#4E563E';

  return {
    text,
    placement,
    fontStyle,
    inkColorName,
    inkColorHex,
    extraFeeKobo: CUSTOMIZATION_FEE_KOBO
  };
}

function mergeGuestDataIntoUser(guestKey: string | null | undefined, userId: string) {
  if (!guestKey) return;
  const db = getDb();
  const guestOwner = `guest:${guestKey}`;
  const userOwner = `user:${userId}`;

  const guestCartRows = db
    .prepare(
      `SELECT id, product_id, variant_id, quantity, customization_json
       FROM cart_items WHERE owner_key = ?`
    )
    .all(guestOwner) as Array<Record<string, unknown>>;

  for (const row of guestCartRows) {
    if (!row.customization_json) {
      const existingUserItem = db
        .prepare(
          `SELECT c.id, c.quantity, v.stock
           FROM cart_items c
           JOIN product_variants v ON v.id = c.variant_id
           WHERE c.owner_key = ? AND c.variant_id = ? AND c.customization_json IS NULL`
        )
        .get(userOwner, String(row.variant_id)) as
        | { id: string; quantity: number; stock: number }
        | undefined;

      if (existingUserItem) {
        const mergedQty = Math.min(
          existingUserItem.stock,
          existingUserItem.quantity + Number(row.quantity)
        );
        db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(
          mergedQty,
          existingUserItem.id
        );
        db.prepare('DELETE FROM cart_items WHERE id = ?').run(String(row.id));
        continue;
      }
    }
    db.prepare('UPDATE cart_items SET owner_key = ? WHERE id = ?').run(
      userOwner,
      String(row.id)
    );
  }

  db.prepare(
    `INSERT OR IGNORE INTO saved_items (owner_key, product_id, created_at)
     SELECT ?, product_id, created_at FROM saved_items WHERE owner_key = ?`
  ).run(userOwner, guestOwner);
  db.prepare('DELETE FROM saved_items WHERE owner_key = ?').run(guestOwner);
}

async function startServer() {
  getDb();
  seedDatabase(false);

  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Attach authenticated user & guest key context
  app.use((req: RequestWithContext, _res: Response, next: NextFunction) => {
    const db = getDb();
    req.guestKey = sanitizeGuestKey(req.headers['x-guest-id']);
    req.authUser = null;

    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token.length >= 32) {
        const tokenHash = hashSessionToken(token);
        const nowIso = new Date().toISOString();
        const row = db
          .prepare(
            `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.role
             FROM sessions s
             JOIN users u ON u.id = s.user_id
             WHERE s.token_hash = ? AND s.expires_at > ?`
          )
          .get(tokenHash, nowIso) as Record<string, unknown> | undefined;

        if (row) {
          req.authUser = {
            id: String(row.id),
            firstName: String(row.first_name),
            lastName: String(row.last_name),
            email: String(row.email),
            phone: String(row.phone),
            role: String(row.role)
          };
        }
      }
    }
    next();
  });

  // Safe local media route for product photography stored in src/assets/images
  app.get('/media/:filename', (req: Request, res: Response) => {
    const rawName = req.params.filename;
    if (!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid media filename' });
      return;
    }
    const resolved = path.resolve(MEDIA_DIR, rawName);
    if (!resolved.startsWith(MEDIA_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Media not found' });
      return;
    }
    res.sendFile(resolved);
  });

  // 1. Health & Database Verification
  app.get('/api/health', (_req: Request, res: Response) => {
    try {
      const db = getDb();
      const counts = db
        .prepare(
          `SELECT
            (SELECT COUNT(*) FROM products) AS products,
            (SELECT COUNT(*) FROM product_variants) AS variants,
            (SELECT COUNT(*) FROM users) AS users,
            (SELECT COUNT(*) FROM orders) AS orders`
        )
        .get() as Record<string, number>;
      res.json({ ok: true, database: 'sqlite', counts });
    } catch {
      res.status(500).json({ ok: false, error: 'Database unavailable' });
    }
  });

  // 2. Catalog Endpoints
  app.get('/api/products', (req: Request, res: Response) => {
    const products = loadProductsFromDb({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      size: typeof req.query.size === 'string' ? req.query.size : undefined,
      color: typeof req.query.color === 'string' ? req.query.color : undefined,
      inStock: req.query.inStock === 'true',
      sort: typeof req.query.sort === 'string' ? req.query.sort : undefined
    });
    res.json({ products });
  });

  app.get('/api/products/:slugOrId', (req: Request, res: Response) => {
    const target = String(req.params.slugOrId || '').trim();
    const products = loadProductsFromDb();
    const product = products.find((p) => p.id === target || p.slug === target);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json({ product });
  });

  // 3. Authentication Endpoints
  app.post('/api/auth/register', (req: RequestWithContext, res: Response) => {
    const db = getDb();
    const body = req.body || {};
    const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!firstName || !lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide valid first name, last name, and email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const userId = `usr-${crypto.randomUUID()}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashSessionToken(rawToken);

    db.prepare(
      `INSERT INTO users (id, first_name, last_name, email, phone, password_hash, role, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'customer', ?)`
    ).run(userId, firstName, lastName, email, phone, hashPassword(password), now.toISOString());

    db.prepare(
      `INSERT INTO sessions (token_hash, user_id, expires_at, created_at)
       VALUES (?, ?, ?, ?)`
    ).run(tokenHash, userId, expiresAt, now.toISOString());

    mergeGuestDataIntoUser(req.guestKey, userId);

    res.status(201).json({
      token: rawToken,
      user: {
        id: userId,
        firstName,
        lastName,
        email,
        phone,
        role: 'customer'
      }
    });
  });

  app.post('/api/auth/login', (req: RequestWithContext, res: Response) => {
    const db = getDb();
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const userRow = db
      .prepare(
        `SELECT id, first_name, last_name, email, phone, password_hash, role
         FROM users WHERE email = ?`
      )
      .get(email) as Record<string, unknown> | undefined;

    if (!userRow || !verifyPassword(password, String(userRow.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const userId = String(userRow.id);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const rawToken = crypto.randomBytes(32).toString('hex');

    db.prepare(
      `INSERT INTO sessions (token_hash, user_id, expires_at, created_at)
       VALUES (?, ?, ?, ?)`
    ).run(hashSessionToken(rawToken), userId, expiresAt, now.toISOString());

    mergeGuestDataIntoUser(req.guestKey, userId);

    res.json({
      token: rawToken,
      user: {
        id: userId,
        firstName: String(userRow.first_name),
        lastName: String(userRow.last_name),
        email: String(userRow.email),
        phone: String(userRow.phone),
        role: String(userRow.role)
      }
    });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token.length >= 32) {
        getDb()
          .prepare('DELETE FROM sessions WHERE token_hash = ?')
          .run(hashSessionToken(token));
      }
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req: RequestWithContext, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    res.json({ user: req.authUser });
  });

  // Helper to resolve cart/saved owner key
  const resolveOwnerKey = (req: RequestWithContext): string | null => {
    if (req.authUser) return `user:${req.authUser.id}`;
    if (req.guestKey) return `guest:${req.guestKey}`;
    return null;
  };

  // 4. Shopping Cart Endpoints
  app.get('/api/cart', (req: RequestWithContext, res: Response) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.json({ items: [] });
      return;
    }
    res.json({ items: loadCartForOwner(ownerKey) });
  });

  app.post('/api/cart', (req: RequestWithContext, res: Response) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.status(400).json({ error: 'Missing guest session identifier or sign-in token.' });
      return;
    }

    const db = getDb();
    const body = req.body || {};
    const itemsPayload = Array.isArray(body.items)
      ? body.items
      : [{ variantId: body.variantId, quantity: body.quantity ?? 1, customization: body.customization }];

    if (itemsPayload.length === 0 || itemsPayload.length > 20) {
      res.status(400).json({ error: 'Invalid cart item payload.' });
      return;
    }

    const now = new Date().toISOString();
    db.exec('BEGIN IMMEDIATE;');
    try {
      for (const entry of itemsPayload) {
        const variantId = typeof entry?.variantId === 'string' ? entry.variantId.trim() : '';
        const qty = Number.isInteger(entry?.quantity) ? Number(entry.quantity) : 1;
        if (!variantId || qty < 1 || qty > 20) {
          throw new Error('INVALID_ITEM');
        }

        const variantRow = db
          .prepare(
            `SELECT v.id, v.product_id, v.stock, p.is_customizable
             FROM product_variants v
             JOIN products p ON p.id = v.product_id
             WHERE v.id = ? AND p.is_available = 1`
          )
          .get(variantId) as
          | { id: string; product_id: string; stock: number; is_customizable: number }
          | undefined;

        if (!variantRow) {
          throw new Error('NOT_FOUND');
        }
        if (variantRow.stock <= 0) {
          throw new Error('OUT_OF_STOCK');
        }

        const validatedCustom = validateCustomization(
          entry?.customization,
          Boolean(variantRow.is_customizable)
        );

        if (!validatedCustom) {
          const existing = db
            .prepare(
              `SELECT id, quantity FROM cart_items
               WHERE owner_key = ? AND variant_id = ? AND customization_json IS NULL`
            )
            .get(ownerKey, variantId) as { id: string; quantity: number } | undefined;

          if (existing) {
            const nextQty = Math.min(variantRow.stock, existing.quantity + qty);
            db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(
              nextQty,
              existing.id
            );
            continue;
          }
        }

        const clampedQty = Math.min(variantRow.stock, qty);
        db.prepare(
          `INSERT INTO cart_items (id, owner_key, product_id, variant_id, quantity, customization_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(
          `ci-${crypto.randomUUID()}`,
          ownerKey,
          variantRow.product_id,
          variantRow.id,
          clampedQty,
          validatedCustom ? JSON.stringify(validatedCustom) : null,
          now
        );
      }

      db.exec('COMMIT;');
      res.status(201).json({ items: loadCartForOwner(ownerKey) });
    } catch (err) {
      db.exec('ROLLBACK;');
      const code = err instanceof Error ? err.message : '';
      if (code === 'OUT_OF_STOCK') {
        res.status(409).json({ error: 'Selected variant is currently sold out.' });
      } else if (code === 'NOT_FOUND') {
        res.status(404).json({ error: 'Product variant not found.' });
      } else {
        res.status(400).json({ error: 'Invalid cart item request.' });
      }
    }
  });

  app.patch('/api/cart/:itemId', (req: RequestWithContext, res: Response) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.status(401).json({ error: 'Cart session required' });
      return;
    }
    const itemId = String(req.params.itemId || '').trim();
    const quantity = Number(req.body?.quantity);
    if (!Number.isInteger(quantity)) {
      res.status(400).json({ error: 'Quantity must be an integer.' });
      return;
    }

    const db = getDb();
    const row = db
      .prepare(
        `SELECT c.id, v.stock
         FROM cart_items c
         JOIN product_variants v ON v.id = c.variant_id
         WHERE c.id = ? AND c.owner_key = ?`
      )
      .get(itemId, ownerKey) as { id: string; stock: number } | undefined;

    if (!row) {
      res.status(404).json({ error: 'Cart item not found.' });
      return;
    }

    if (quantity <= 0) {
      db.prepare('DELETE FROM cart_items WHERE id = ? AND owner_key = ?').run(itemId, ownerKey);
    } else {
      const clamped = Math.min(row.stock, quantity);
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND owner_key = ?').run(
        clamped,
        itemId,
        ownerKey
      );
    }

    res.json({ items: loadCartForOwner(ownerKey) });
  });

  app.delete('/api/cart/:itemId', (req: RequestWithContext, res: Response) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.status(401).json({ error: 'Cart session required' });
      return;
    }
    const itemId = String(req.params.itemId || '').trim();
    getDb()
      .prepare('DELETE FROM cart_items WHERE id = ? AND owner_key = ?')
      .run(itemId, ownerKey);
    res.json({ items: loadCartForOwner(ownerKey) });
  });

  // 5. Saved Pieces Endpoints
  app.get('/api/saved', (req: RequestWithContext, res: Response) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.json({ productIds: [] });
      return;
    }
    const rows = getDb()
      .prepare('SELECT product_id FROM saved_items WHERE owner_key = ? ORDER BY created_at DESC')
      .all(ownerKey) as Array<{ product_id: string }>;
    res.json({ productIds: rows.map((r) => r.product_id) });
  });

  app.post('/api/saved/:productId/toggle', (req: RequestWithContext, res: Response) => {
    const ownerKey = resolveOwnerKey(req);
    if (!ownerKey) {
      res.status(400).json({ error: 'Missing guest session identifier or sign-in token.' });
      return;
    }
    const productId = String(req.params.productId || '').trim();
    const db = getDb();

    const prod = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (!prod) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const existing = db
      .prepare('SELECT 1 FROM saved_items WHERE owner_key = ? AND product_id = ?')
      .get(ownerKey, productId);

    if (existing) {
      db.prepare('DELETE FROM saved_items WHERE owner_key = ? AND product_id = ?').run(
        ownerKey,
        productId
      );
    } else {
      db.prepare(
        'INSERT INTO saved_items (owner_key, product_id, created_at) VALUES (?, ?, ?)'
      ).run(ownerKey, productId, new Date().toISOString());
    }

    const rows = db
      .prepare('SELECT product_id FROM saved_items WHERE owner_key = ? ORDER BY created_at DESC')
      .all(ownerKey) as Array<{ product_id: string }>;
    res.json({ productIds: rows.map((r) => r.product_id) });
  });

  // 6. Checkout & Transactional Order Processing
  app.post('/api/orders', (req: RequestWithContext, res: Response) => {
    const ownerKey = resolveOwnerKey(req);
    const body = req.body || {};

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const street = typeof body.street === 'string' ? body.street.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const state = typeof body.stateName === 'string' ? body.stateName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const shippingOption =
      body.shippingOption === 'pickup' ||
      body.shippingOption === 'express' ||
      body.shippingOption === 'standard'
        ? body.shippingOption
        : null;
    const idempotencyKey =
      typeof body.idempotencyKey === 'string' && /^[a-zA-Z0-9_-]{8,80}$/.test(body.idempotencyKey)
        ? body.idempotencyKey
        : null;

    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !street || !city || !state || !phone) {
      res.status(400).json({ error: 'Please complete all recipient and delivery address fields.' });
      return;
    }
    if (!shippingOption) {
      res.status(400).json({ error: 'Invalid delivery method selected.' });
      return;
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 30) {
      res.status(400).json({ error: 'Your bag is empty.' });
      return;
    }

    const db = getDb();

    // Prevent duplicate submission if same idempotencyKey already succeeded
    if (idempotencyKey) {
      const existingOrder = db
        .prepare('SELECT * FROM orders WHERE idempotency_key = ?')
        .get(idempotencyKey) as Record<string, unknown> | undefined;
      if (existingOrder) {
        res.status(200).json({ order: hydrateOrder(existingOrder), deduplicated: true });
        return;
      }
    }

    db.exec('BEGIN IMMEDIATE;');
    try {
      let subtotalKobo = 0;
      let totalQuantity = 0;

      const resolvedItems: Array<{
        productId: string;
        variantId: string;
        productName: string;
        colorName: string;
        size: string;
        priceAtPurchaseKobo: number;
        quantity: number;
        subtotalKobo: number;
        image: string;
        customization: ReturnType<typeof validateCustomization>;
      }> = [];

      for (const reqItem of rawItems) {
        const variantId = typeof reqItem?.variantId === 'string' ? reqItem.variantId.trim() : '';
        const quantity = Number(reqItem?.quantity);

        if (!variantId || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
          throw new Error('INVALID_LINE_ITEM');
        }

        const row = db
          .prepare(
            `SELECT v.id AS variant_id, v.product_id, v.color_name, v.size, v.stock, v.price_kobo,
                    p.name AS product_name, p.is_customizable,
                    (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS image_url
             FROM product_variants v
             JOIN products p ON p.id = v.product_id
             WHERE v.id = ? AND p.is_available = 1`
          )
          .get(variantId) as Record<string, unknown> | undefined;

        if (!row) {
          throw new Error('VARIANT_NOT_FOUND');
        }

        const currentStock = Number(row.stock);
        if (currentStock < quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${String(row.product_name)} (${String(row.size)})`);
        }

        const updateRes = db
          .prepare('UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?')
          .run(quantity, variantId, quantity);

        if (updateRes.changes !== 1) {
          throw new Error(`INSUFFICIENT_STOCK:${String(row.product_name)} (${String(row.size)})`);
        }

        const custom = validateCustomization(
          reqItem?.customization,
          Boolean(row.is_customizable)
        );
        const unitPrice = Number(row.price_kobo) + (custom ? custom.extraFeeKobo : 0);
        const lineSubtotal = unitPrice * quantity;

        subtotalKobo += lineSubtotal;
        totalQuantity += quantity;

        resolvedItems.push({
          productId: String(row.product_id),
          variantId: String(row.variant_id),
          productName: custom
            ? `${String(row.product_name)} (Custom)`
            : String(row.product_name),
          colorName: String(row.color_name),
          size: String(row.size),
          priceAtPurchaseKobo: unitPrice,
          quantity,
          subtotalKobo: lineSubtotal,
          image: String(row.image_url || ''),
          customization: custom
        });
      }

      const qualifiesFree = subtotalKobo >= FREE_SHIPPING_THRESHOLD_KOBO;
      const shippingKobo =
        shippingOption === 'pickup'
          ? 0
          : qualifiesFree
          ? 0
          : shippingOption === 'express'
          ? 500000
          : 800000;

      const deliveryLabel =
        shippingOption === 'pickup'
          ? 'Ikoyi Atelier Studio Pickup (14 Alexander Ave)'
          : shippingOption === 'express'
          ? 'Lagos Priority Atelier Courier (1–2 Days)'
          : 'Nationwide Express Air Cargo (2–4 Days)';

      const totalKobo = subtotalKobo + shippingKobo;
      const orderId = `ord-${crypto.randomUUID()}`;
      const orderRef = `DW-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const createdAtLabel = new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const shippingAddress = {
        fullName,
        street:
          shippingOption === 'pickup'
            ? '14 Alexander Avenue, Ikoyi (Studio Pickup)'
            : street,
        city,
        state,
        country: 'Nigeria',
        phone
      };

      db.prepare(
        `INSERT INTO orders (
          id, order_reference, user_id, guest_key, customer_email, status,
          subtotal_kobo, shipping_kobo, total_kobo, item_count,
          shipping_address_json, delivery_method, payment_method, idempotency_key, created_at
        ) VALUES (?, ?, ?, ?, ?, 'processing', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        orderId,
        orderRef,
        req.authUser ? req.authUser.id : null,
        req.authUser ? null : req.guestKey || null,
        email,
        subtotalKobo,
        shippingKobo,
        totalKobo,
        totalQuantity,
        JSON.stringify(shippingAddress),
        deliveryLabel,
        'Demo Order Simulation (No real payment charged)',
        idempotencyKey,
        createdAtLabel
      );

      const insertOrderItem = db.prepare(
        `INSERT INTO order_items (
          id, order_id, product_id, variant_id, product_name, color_name, size,
          price_at_purchase_kobo, quantity, subtotal_kobo, image, customization_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      for (const item of resolvedItems) {
        insertOrderItem.run(
          `oi-${crypto.randomUUID()}`,
          orderId,
          item.productId,
          item.variantId,
          item.productName,
          item.colorName,
          item.size,
          item.priceAtPurchaseKobo,
          item.quantity,
          item.subtotalKobo,
          item.image,
          item.customization ? JSON.stringify(item.customization) : null
        );
      }

      if (ownerKey) {
        db.prepare('DELETE FROM cart_items WHERE owner_key = ?').run(ownerKey);
      }

      db.exec('COMMIT;');

      const createdOrderRow = db
        .prepare('SELECT * FROM orders WHERE id = ?')
        .get(orderId) as Record<string, unknown>;
      res.status(201).json({ order: hydrateOrder(createdOrderRow) });
    } catch (err) {
      db.exec('ROLLBACK;');
      const msg = err instanceof Error ? err.message : '';
      if (msg.startsWith('INSUFFICIENT_STOCK:')) {
        const label = msg.slice('INSUFFICIENT_STOCK:'.length);
        res.status(409).json({
          error: `Insufficient stock for ${label}. Please update your bag and retry.`
        });
      } else if (msg === 'VARIANT_NOT_FOUND') {
        res.status(404).json({ error: 'One or more selected garments could not be found.' });
      } else {
        res.status(400).json({ error: 'Unable to process order. Please verify your bag items.' });
      }
    }
  });

  // 7. Protected Order History & Detail Endpoints
  app.get('/api/orders', (req: RequestWithContext, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Sign in required to view order history.' });
      return;
    }
    const rows = getDb()
      .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY rowid DESC')
      .all(req.authUser.id) as Array<Record<string, unknown>>;
    res.json({ orders: rows.map(hydrateOrder) });
  });

  app.get('/api/orders/:idOrRef', (req: RequestWithContext, res: Response) => {
    const idOrRef = String(req.params.idOrRef || '').trim();
    const orderRow = getDb()
      .prepare('SELECT * FROM orders WHERE id = ? OR order_reference = ?')
      .get(idOrRef, idOrRef) as Record<string, unknown> | undefined;

    if (!orderRow) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const ownerUserId = orderRow.user_id ? String(orderRow.user_id) : null;
    const ownerGuestKey = orderRow.guest_key ? String(orderRow.guest_key) : null;

    const authorizedByUser = Boolean(req.authUser && ownerUserId === req.authUser.id);
    const authorizedByGuest = Boolean(
      !ownerUserId && ownerGuestKey && req.guestKey === ownerGuestKey
    );

    if (!authorizedByUser && !authorizedByGuest) {
      res.status(403).json({ error: 'You do not have access to this order.' });
      return;
    }

    res.json({ order: hydrateOrder(orderRow) });
  });

  // 8. Serve Frontend (Vite in dev, built dist/ in production)
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(DIST_DIR));
    app.get('{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DIRAN WEARS full-stack server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DIRAN WEARS server:', err);
  process.exit(1);
});
