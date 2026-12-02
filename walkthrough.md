# Security Summary

- **Server-Authoritative Pricing, Fees, and Inventory**: All product prices, custom tee personalization fees, shipping costs, and order totals are resolved and calculated exclusively on the server (`server.ts`) inside a `BEGIN IMMEDIATE` SQLite transaction. Client-supplied price or total fields are ignored, and variant stock is atomically checked and decremented (`stock >= quantity`) to prevent overselling or price tampering.
- **Password Hashing and Session Management**: User passwords are hashed with Node's `crypto.scryptSync` using per-user 16-byte random salts and verified with `crypto.timingSafeEqual`. Authentication issues opaque 256-bit bearer tokens stored only as SHA-256 digests (`sessions.token_hash`) with 7-day expiration, kept strictly in client memory (`src/services/api.ts`) rather than `localStorage` or `sessionStorage`.
- **Ownership and Access Control**: Protected order history (`GET /api/orders`) requires a valid active bearer session (`401` otherwise). Single-order access (`GET /api/orders/:idOrRef`) enforces that only the owning signed-in user or matching guest session key can inspect an order (`403` on cross-user access).
- **Input Validation and Media Route Isolation**: Request payloads are strictly validated (email format, password minimum length, integer quantities, whitelisted shipping options, sanitized guest session IDs, and validated custom tee fields). Local image serving (`GET /media/:filename`) enforces a strict filename allowlist and `path.resolve` boundary containment check against `src/assets/images`.

## PoC Verification

All security and functional checks below were verified live against the local Express + SQLite server (`http://localhost:3000`):

1. **Unauthenticated Order History Blocked (`401`)**:
   - Command: `GET /api/orders` with no `Authorization` header
   - Result: `401` (`{"error":"Sign in required to view order history."}`)
2. **Client Price-Tampering Neutralized (`201`)**:
   - Command: `POST /api/orders` sending `items: [{ variantId: "var-5-m-white", quantity: 2, priceKobo: 1, totalKobo: 1, customization: { text: "AUDIT", ..., extraFeeKobo: 0 } }]` with `shippingOption: "express"`
   - Result: `201` with server-computed `subtotalKobo: 6100000` (`2 × (2600000 + 450000)`), `shippingKobo: 500000`, `totalKobo: 6600000`, and `var-5-m-white` stock decremented from `8` to `6`.
3. **Duplicate Checkout Idempotency (`200`, `deduplicated: true`)**:
   - Command: Re-submitted `POST /api/orders` with the same `idempotencyKey`
   - Result: Returned existing persisted order (`deduplicated: true`) without double-charging inventory (`stock` stayed `6`).
4. **Sold-Out Variant Enforcement (`409`)**:
   - Command: `POST /api/cart` for out-of-stock variant `var-1-l-ivory` (`stock: 0`)
   - Result: `409` (`{"error":"Selected variant is currently sold out."}`)
5. **Cross-User Order Access Blocked (`403`)**:
   - Command: Newly registered user requested `GET /api/orders/DW-2026-8841` (belonging to seeded user `seun@diranwears.com`)
   - Result: `403` (`{"error":"You do not have access to this order."}`)
6. **Media Path Traversal Blocked (`400`)**:
   - Command: `GET /media/..%2Fpackage.json`
   - Result: `400` (`{"error":"Invalid media filename"}`) vs `GET /media/product_blazer_1794392884561.jpg` returning `200`.
7. **Logout Token Revocation (`401`)**:
   - Command: `POST /api/auth/logout` followed by `GET /api/auth/me` using the prior bearer token
   - Result: `401` (`{"error":"Authentication required"}`)
