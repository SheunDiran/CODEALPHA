import React, { useState, useEffect, useCallback } from 'react';
import {
  ScreenId,
  ThemeMode,
  Product,
  ProductVariant,
  CartItem,
  Order,
  TeeCustomization
} from './types/store';
import { PRODUCTS, DEMO_ORDERS } from './data/mockData';
import {
  fetchProductsApi,
  fetchCartApi,
  addToCartApi,
  updateCartQuantityApi,
  removeCartItemApi,
  fetchSavedApi,
  toggleSavedApi,
  loginApi,
  registerApi,
  logoutApi,
  placeOrderApi,
  fetchOrdersApi,
  setAuthToken
} from './services/api';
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
import { CheckoutScreen, ShippingOption } from './components/screens/CheckoutScreen';
import { OrderConfirmationScreen } from './components/screens/OrderConfirmationScreen';
import { OrderHistoryScreen } from './components/screens/OrderHistoryScreen';
import { OrderDetailScreen } from './components/screens/OrderDetailScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [focusSearchTrigger, setFocusSearchTrigger] = useState<number>(0);

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(true);
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [savedProductIds, setSavedProductIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order>(DEMO_ORDERS[0]);

  const [isBagDrawerOpen, setIsBagDrawerOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string>('');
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

  const refreshStoreData = useCallback(async (authenticated: boolean) => {
    setIsCatalogLoading(true);
    try {
      const [dbProducts, dbCart, dbSaved] = await Promise.all([
        fetchProductsApi(),
        fetchCartApi(),
        fetchSavedApi()
      ]);
      if (dbProducts.length > 0) setProducts(dbProducts);
      setCartItems(dbCart);
      setSavedProductIds(dbSaved);

      if (authenticated) {
        const dbOrders = await fetchOrdersApi();
        setOrders(dbOrders);
        if (dbOrders[0]) setSelectedOrder(dbOrders[0]);
      }
    } catch {
      // Retain graceful fallback if API temporarily unavailable
    } finally {
      setIsCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStoreData(false);
  }, [refreshStoreData]);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0] || PRODUCTS[0];

  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setCurrentScreen('pdp');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = async (
    variant: ProductVariant,
    _product: Product,
    quantity: number = 1
  ) => {
    const updatedCart = await addToCartApi([{ variantId: variant.id, quantity }]);
    setCartItems(updatedCart);
    setIsBagDrawerOpen(true);
  };

  const handleAddCustomTee = async (
    _product: Product,
    variant: ProductVariant,
    customization?: TeeCustomization
  ) => {
    const updatedCart = await addToCartApi([
      { variantId: variant.id, quantity: 1, customization }
    ]);
    setCartItems(updatedCart);
    setIsBagDrawerOpen(true);
  };

  const handleAddBundleToBag = async (
    itemsToAdd: { product: Product; variant: ProductVariant }[]
  ) => {
    if (itemsToAdd.length === 0) return;
    const updatedCart = await addToCartApi(
      itemsToAdd.map(({ variant }) => ({ variantId: variant.id, quantity: 1 }))
    );
    setCartItems(updatedCart);
    setIsBagDrawerOpen(true);
  };

  const handleUpdateQuantity = async (cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      await handleRemoveCartItem(cartItemId);
      return;
    }
    const updatedCart = await updateCartQuantityApi(cartItemId, newQuantity);
    setCartItems(updatedCart);
  };

  const handleRemoveCartItem = async (cartItemId: string) => {
    const updatedCart = await removeCartItemApi(cartItemId);
    setCartItems(updatedCart);
  };

  const handleToggleSave = async (productId: string) => {
    const updatedSaved = await toggleSavedApi(productId);
    setSavedProductIds(updatedSaved);
  };

  const handleMoveToBag = async (product: Product) => {
    const defaultVar = product.variants.find((v) => v.stock > 0) || product.variants[0];
    if (defaultVar) {
      await handleAddToCart(defaultVar, product, 1);
    }
    await handleToggleSave(product.id);
  };

  const handlePlaceOrder = async (orderData: {
    fullName: string;
    email: string;
    street: string;
    city: string;
    stateName: string;
    phone: string;
    shippingOption: ShippingOption;
    idempotencyKey: string;
  }) => {
    const newOrder = await placeOrderApi({
      ...orderData,
      items: cartItems.map((it) => ({
        variantId: it.variantId,
        quantity: it.quantity,
        customization: it.customization
      }))
    });

    setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
    setSelectedOrder(newOrder);
    setCartItems([]);

    // Refresh products from SQLite so decremented stock updates immediately in UI
    try {
      const refreshedProducts = await fetchProductsApi();
      if (refreshedProducts.length > 0) setProducts(refreshedProducts);
    } catch {
      // Ignore secondary refresh error
    }

    setCurrentScreen('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = async (email: string, password: string) => {
    const res = await loginApi({ email, password });
    setAuthToken(res.token);
    setIsLoggedIn(true);
    setUserEmail(res.user.email);

    await refreshStoreData(true);

    if (isFromCheckout) {
      setIsFromCheckout(false);
      setCurrentScreen('checkout');
    } else {
      setCurrentScreen('orders');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterSuccess = async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const res = await registerApi(payload);
    setAuthToken(res.token);
    setIsLoggedIn(true);
    setUserEmail(res.user.email);

    await refreshStoreData(true);

    if (isFromCheckout) {
      setIsFromCheckout(false);
      setCurrentScreen('checkout');
    } else {
      setCurrentScreen('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logoutApi();
    setIsLoggedIn(false);
    setUserEmail('');
    setOrders([]);
    await refreshStoreData(false);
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
            products={products}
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
            products={products}
            isLoading={isCatalogLoading}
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
            products={products}
            onAddBundleToBag={handleAddBundleToBag}
            onNavigate={handleNavigate}
          />
        );
      case 'custom':
        return (
          <CustomTeeScreen
            products={products}
            onBack={() => handleNavigate('shop')}
            onAddCustomTee={handleAddCustomTee}
          />
        );
      case 'saved':
        return (
          <SavedItemsScreen
            products={products}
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
            isLoggedIn={isLoggedIn}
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
            products={products}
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
        userEmail={userEmail}
        onLogout={handleLogout}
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
