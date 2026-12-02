import { CartItem, Order, Product, TeeCustomization } from '../types/store';
import { resolveImageUrl } from '../data/mockData';

export interface AuthUserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
}

// Session Bearer token kept strictly in JS memory (never written to localStorage/sessionStorage)
let authBearerToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authBearerToken = token;
}

export function getAuthToken(): string | null {
  return authBearerToken;
}

function getOrCreateGuestId(): string {
  const key = 'dw_guest_id';
  try {
    const existing = localStorage.getItem(key);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated = `gst_${crypto.randomUUID().replace(/-/g, '')}`;
    localStorage.setItem(key, generated);
    return generated;
  } catch {
    return 'gst_fallback_guest_session';
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Guest-Id': getOrCreateGuestId(),
    ...(init.headers as Record<string, string> | undefined)
  };

  if (init.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (authBearerToken) {
    headers['Authorization'] = `Bearer ${authBearerToken}`;
  }

  const res = await fetch(path, { ...init, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`);
  }

  return data as T;
}

function mapProductImages(product: Product): Product {
  return {
    ...product,
    images: product.images.map((img) => ({
      ...img,
      url: resolveImageUrl(img.url)
    }))
  };
}

function mapCartItems(items: CartItem[]): CartItem[] {
  return items.map((item) => ({
    ...item,
    productImage: resolveImageUrl(item.productImage)
  }));
}

function mapOrder(order: Order): Order {
  return {
    ...order,
    items: order.items.map((item) => ({
      ...item,
      image: resolveImageUrl(item.image)
    }))
  };
}

export async function fetchProductsApi(): Promise<Product[]> {
  const res = await apiRequest<{ products: Product[] }>('/api/products');
  return res.products.map(mapProductImages);
}

export async function registerApi(payload: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ token: string; user: AuthUserProfile }> {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function loginApi(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUserProfile }> {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function logoutApi(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
  setAuthToken(null);
}

export async function fetchCartApi(): Promise<CartItem[]> {
  const res = await apiRequest<{ items: CartItem[] }>('/api/cart');
  return mapCartItems(res.items);
}

export async function addToCartApi(
  items: { variantId: string; quantity: number; customization?: TeeCustomization }[]
): Promise<CartItem[]> {
  const res = await apiRequest<{ items: CartItem[] }>('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ items })
  });
  return mapCartItems(res.items);
}

export async function updateCartQuantityApi(itemId: string, quantity: number): Promise<CartItem[]> {
  const res = await apiRequest<{ items: CartItem[] }>(`/api/cart/${encodeURIComponent(itemId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity })
  });
  return mapCartItems(res.items);
}

export async function removeCartItemApi(itemId: string): Promise<CartItem[]> {
  const res = await apiRequest<{ items: CartItem[] }>(`/api/cart/${encodeURIComponent(itemId)}`, {
    method: 'DELETE'
  });
  return mapCartItems(res.items);
}

export async function fetchSavedApi(): Promise<string[]> {
  const res = await apiRequest<{ productIds: string[] }>('/api/saved');
  return res.productIds;
}

export async function toggleSavedApi(productId: string): Promise<string[]> {
  const res = await apiRequest<{ productIds: string[] }>(
    `/api/saved/${encodeURIComponent(productId)}/toggle`,
    { method: 'POST' }
  );
  return res.productIds;
}

export async function placeOrderApi(payload: {
  fullName: string;
  email: string;
  street: string;
  city: string;
  stateName: string;
  phone: string;
  shippingOption: 'pickup' | 'express' | 'standard';
  idempotencyKey: string;
  items: { variantId: string; quantity: number; customization?: TeeCustomization }[];
}): Promise<Order> {
  const res = await apiRequest<{ order: Order }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return mapOrder(res.order);
}

export async function fetchOrdersApi(): Promise<Order[]> {
  const res = await apiRequest<{ orders: Order[] }>('/api/orders');
  return res.orders.map(mapOrder);
}
