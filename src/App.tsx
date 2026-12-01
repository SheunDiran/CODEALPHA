import React, { useState, useEffect } from 'react';
import {
  ScreenId,
  ThemeMode,
  Product,
  ProductVariant,
  CartItem,
  Order,
  TeeCustomization
} from './types/store';
import {
  PRODUCTS,
  INITIAL_CART_ITEMS,
  INITIAL_SAVED_PRODUCT_IDS,
  DEMO_ORDERS
} from './data/mockData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { BagDrawer } from './components/BagDrawer';
import { AppIntroSplash } from './components/AppIntroSplash';
import { playAtelierChime } from './utils/atelierAudio';

// Screens
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { ShopScreen } from './components/screens/ShopScreen';
import { ProductDetailScreen } from './components/screens/ProductDetailScreen';
import { ShopTheLookScreen } from './components/screens/ShopTheLookScreen';
import { CustomTeeScreen } from './components/screens/CustomTeeScreen';
import { SavedItemsScreen } from './components/screens/SavedItemsScreen';
import { BagScreen } from './components/screens/BagScreen';
import { LoginScreen } from './components/screens/LoginScreen';
import { RegisterScreen } from './components/screens/RegisterScreen';
import { CheckoutScreen } from './components/screens/CheckoutScreen';
import { OrderConfirmationScreen } from './components/screens/OrderConfirmationScreen';
import { OrderHistoryScreen } from './components/screens/OrderHistoryScreen';
import { OrderDetailScreen } from './components/screens/OrderDetailScreen';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [focusSearchTrigger, setFocusSearchTrigger] = useState<number>(0);

  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0]);
  const [orders, setOrders] = useState<Order[]>(() => readStoredJson('dw_orders', DEMO_ORDERS));
  const [selectedOrder, setSelectedOrder] = useState<Order>(() => orders[0] || DEMO_ORDERS[0]);
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStoredJson('dw_cart', INITIAL_CART_ITEMS)
  );
  const [savedProductIds, setSavedProductIds] = useState<string[]>(() =>
    readStoredJson('dw_saved', INITIAL_SAVED_PRODUCT_IDS)
  );

  const [isBagDrawerOpen, setIsBagDrawerOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() =>
    readStoredJson('dw_logged_in', false)
  );
  const [userEmail, setUserEmail] = useState<string>(() =>
    readStoredJson('dw_user_email', '')
  );
  const [isFromCheckout, setIsFromCheckout] = useState(false);

  // Intro splash on initial visit per session (respecting prefers-reduced-motion)
  const [showIntroSplash, setShowIntroSplash] = useState<boolean>(() => {
    try {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const seen = sessionStorage.getItem('dw_intro_seen') === 'true';
      return !seen && !reducedMotion;
    } catch {
      return false;
    }
  });

  // Theme state synced with pre-hydration index.html script
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('dw_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('dw_theme', themeMode);
    } catch {
      // Ignore storage failures
    }
  }, [themeMode]);

  useEffect(() => {
    try {
      localStorage.setItem('dw_cart', JSON.stringify(cartItems));
    } catch {
      // Ignore storage failures
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('dw_saved', JSON.stringify(savedProductIds));
    } catch {
      // Ignore storage failures
    }
  }, [savedProductIds]);

  useEffect(() => {
    try {
      localStorage.setItem('dw_orders', JSON.stringify(orders));
    } catch {
      // Ignore storage failures
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('dw_logged_in', JSON.stringify(isLoggedIn));
      localStorage.setItem('dw_user_email', JSON.stringify(userEmail));
    } catch {
      // Ignore storage failures
    }
  }, [isLoggedIn, userEmail]);

  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentScreen('pdp');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    variant: ProductVariant,
    product: Product,
    quantity: number = 1
  ) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.variantId === variant.id && !item.customization
      );
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: Math.min(item.maxStock, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: `cart-${Date.now()}-${variant.id}`,
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          productImage: product.images[0]?.url,
          colorName: variant.colorName,
          size: variant.size,
          unitPriceKobo: variant.priceKobo,
          quantity: Math.min(variant.stock, quantity),
          maxStock: variant.stock
        }
      ];
    });
    setIsBagDrawerOpen(true);
  };

  const handleAddCustomTee = (
    product: Product,
    variant: ProductVariant,
    customization?: TeeCustomization
  ) => {
    const unitPriceKobo =
      variant.priceKobo + (customization ? customization.extraFeeKobo : 0);

    setCartItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}-${variant.id}`,
        productId: product.id,
        variantId: variant.id,
        productName: customization ? `${product.name} (Custom)` : product.name,
        productImage: product.images[0]?.url,
        colorName: variant.colorName,
        size: variant.size,
        unitPriceKobo,
        quantity: 1,
        maxStock: variant.stock,
        customization
      }
    ]);
    setIsBagDrawerOpen(true);
  };

  const handleAddBundleToBag = (
    itemsToAdd: { product: Product; variant: ProductVariant }[]
  ) => {
    setCartItems((prev) => {
      const updated = [...prev];
      itemsToAdd.forEach(({ product, variant }) => {
        const existingIndex = updated.findIndex(
          (i) => i.variantId === variant.id && !i.customization
        );
        if (existingIndex >= 0) {
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(
              updated[existingIndex].maxStock,
              updated[existingIndex].quantity + 1
            )
          };
        } else {
          updated.push({
            id: `bundle-${Date.now()}-${variant.id}`,
            productId: product.id,
            variantId: variant.id,
            productName: product.name,
            productImage: product.images[0]?.url,
            colorName: variant.colorName,
            size: variant.size,
            unitPriceKobo: variant.priceKobo,
            quantity: 1,
            maxStock: variant.stock
          });
        }
      });
      return updated;
    });
    setIsBagDrawerOpen(true);
  };

  const handleUpdateQuantity = (cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveCartItem(cartItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity: newQuantity } : item))
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const handleToggleSave = (productId: string) => {
    setSavedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleMoveToBag = (product: Product) => {
    const defaultVar = product.variants.find((v) => v.stock > 0) || product.variants[0];
    if (defaultVar) {
      handleAddToCart(defaultVar, product, 1);
    }
    handleToggleSave(product.id);
  };

  const handlePlaceOrder = (orderData: any) => {
    const newRef = `DW-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderReference: newRef,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      status: 'processing',
      subtotalKobo: orderData.subtotalKobo,
      shippingKobo: orderData.shippingKobo,
      totalKobo: orderData.totalKobo,
      itemCount: orderData.items.reduce((acc: number, it: CartItem) => acc + it.quantity, 0),
      items: orderData.items.map((it: CartItem) => ({
        id: `snap-${it.id}`,
        productId: it.productId,
        variantId: it.variantId,
        productName: it.productName,
        colorName: it.colorName,
        size: it.size,
        priceAtPurchaseKobo: it.unitPriceKobo,
        quantity: it.quantity,
        subtotalKobo: it.unitPriceKobo * it.quantity,
        image: it.productImage,
        customization: it.customization
      })),
      shippingAddress: {
        fullName: orderData.fullName,
        street: orderData.street,
        city: orderData.city,
        state: orderData.stateName,
        country: 'Nigeria',
        phone: orderData.phone
      },
      deliveryMethod: orderData.shippingMethod,
      paymentMethod: orderData.paymentMethod
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrder(newOrder);
    setCartItems([]);
    setCurrentScreen('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (email: string) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    if (isFromCheckout) {
      setIsFromCheckout(false);
      setCurrentScreen('checkout');
    } else {
      setCurrentScreen('orders');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterSuccess = (email: string) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    setCurrentScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (screen: ScreenId) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearch = () => {
    setCurrentScreen('shop');
    setFocusSearchTrigger((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterFromIntro = (targetScreen: ScreenId = 'home') => {
    try {
      sessionStorage.setItem('dw_intro_seen', 'true');
    } catch {
      // Ignore storage failures
    }
    setShowIntroSplash(false);
    setCurrentScreen(targetScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalBagCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return (
          <WelcomeScreen
            onExplore={() => handleNavigate('home')}
            onDirectShop={() => handleNavigate('shop')}
          />
        );
      case 'home':
        return (
          <HomeScreen
            onNavigate={handleNavigate}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={handleSelectProduct}
            savedProductIds={savedProductIds}
            onToggleSave={handleToggleSave}
          />
        );
      case 'shop':
        return (
          <ShopScreen
            onSelectProduct={handleSelectProduct}
            savedProductIds={savedProductIds}
            onToggleSave={handleToggleSave}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            focusSearchTrigger={focusSearchTrigger}
          />
        );
      case 'pdp':
        return (
          <ProductDetailScreen
            product={selectedProduct}
            onBack={() => handleNavigate('shop')}
            onAddToCart={handleAddToCart}
            isSaved={savedProductIds.includes(selectedProduct.id)}
            onToggleSave={handleToggleSave}
            onNavigateToLook={() => handleNavigate('look')}
            onNavigateToCustomStudio={() => handleNavigate('custom')}
          />
        );
      case 'look':
        return (
          <ShopTheLookScreen
            onAddBundleToBag={handleAddBundleToBag}
            onNavigate={handleNavigate}
          />
        );
      case 'custom':
        return (
          <CustomTeeScreen
            onBack={() => handleNavigate('shop')}
            onAddCustomTee={handleAddCustomTee}
          />
        );
      case 'saved':
        return (
          <SavedItemsScreen
            savedProductIds={savedProductIds}
            onRemoveSave={handleToggleSave}
            onMoveToBag={handleMoveToBag}
            onNavigate={handleNavigate}
            onSelectProduct={handleSelectProduct}
          />
        );
      case 'bag':
        return (
          <BagScreen
            items={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveCartItem}
            onNavigate={handleNavigate}
          />
        );
      case 'login':
        return (
          <LoginScreen
            onLoginSuccess={handleLoginSuccess}
            onNavigate={handleNavigate}
            isFromCheckout={isFromCheckout}
          />
        );
      case 'register':
        return (
          <RegisterScreen
            onRegisterSuccess={handleRegisterSuccess}
            onNavigate={handleNavigate}
          />
        );
      case 'checkout':
        return (
          <CheckoutScreen
            items={cartItems}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={handleNavigate}
            onOpenAuthFromCheckout={() => {
              setIsFromCheckout(true);
              handleNavigate('login');
            }}
            isLoggedIn={isLoggedIn}
            userEmail={userEmail}
          />
        );
      case 'confirmation':
        return (
          <OrderConfirmationScreen
            order={selectedOrder}
            onNavigate={handleNavigate}
            onSelectOrder={setSelectedOrder}
          />
        );
      case 'orders':
        return (
          <OrderHistoryScreen
            orders={orders}
            onSelectOrder={setSelectedOrder}
            onNavigate={handleNavigate}
          />
        );
      case 'order-detail':
        return (
          <OrderDetailScreen
            order={selectedOrder}
            onBack={() => handleNavigate('orders')}
          />
        );
      default:
        return (
          <HomeScreen
            onNavigate={handleNavigate}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={handleSelectProduct}
            savedProductIds={savedProductIds}
            onToggleSave={handleToggleSave}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[var(--dw-bg)] text-[var(--dw-text)] flex flex-col w-full overflow-x-hidden transition-colors duration-300">
      {showIntroSplash && <AppIntroSplash onEnter={handleEnterFromIntro} />}

      <Header
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onSelectCategory={setSelectedCategory}
        cartCount={totalBagCount}
        savedCount={savedProductIds.length}
        onOpenBag={() => setIsBagDrawerOpen(true)}
        isLoggedIn={isLoggedIn}
        themeMode={themeMode}
        onToggleTheme={handleToggleTheme}
        onReplayIntro={() => {
          void playAtelierChime(true);
          setShowIntroSplash(true);
        }}
      />

      <main className="flex-1 pb-20 md:pb-0">{renderScreen()}</main>

      {currentScreen !== 'welcome' && (
        <Footer
          onNavigate={handleNavigate}
          onSelectCategory={setSelectedCategory}
        />
      )}

      <MobileBottomNav
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onOpenSearch={handleOpenSearch}
        onOpenBag={() => setIsBagDrawerOpen(true)}
        cartCount={totalBagCount}
        savedCount={savedProductIds.length}
      />

      <BagDrawer
        isOpen={isBagDrawerOpen}
        onClose={() => setIsBagDrawerOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
