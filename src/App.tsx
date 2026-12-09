import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Leaf,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { AdminPage } from './components/AdminPage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductImage } from './components/ProductImage';
import {
  HERO_BANNER_IMAGE,
  PRODUCT_CATEGORIES,
  STORY_BANNER_IMAGE,
} from './data/defaultProducts';
import { CartItem, Order, OrderStatus, Product } from './types/store';
import {
  formatBaht,
  loadCart,
  loadOrders,
  loadProducts,
  resetProductsToDefault,
  saveCart,
  saveOrders,
  saveProducts,
} from './utils/storage';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());

  const [selectedCategory, setSelectedCategory] = useState<string>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showPromoBar, setShowPromoBar] = useState<boolean>(true);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    const path = window.location.pathname.replace(/\/+$/, '');
    const hash = window.location.hash;
    return path === '/admin' || hash === '#/admin' || hash === '#admin';
  });

  const [toastMessage, setToastMessage] = useState<string>('');

  useEffect(() => {
    const syncRoute = () => {
      const path = window.location.pathname.replace(/\/+$/, '');
      const hash = window.location.hash;
      setIsAdminRoute(
        path === '/admin' || hash === '#/admin' || hash === '#admin'
      );
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const categories = useMemo(() => {
    const customCategories = products
      .map((p) => p.category)
      .filter((cat) => !PRODUCT_CATEGORIES.includes(cat as (typeof PRODUCT_CATEGORIES)[number]));
    return [...PRODUCT_CATEGORIES, ...Array.from(new Set(customCategories))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCat =
        selectedCategory === 'ทั้งหมด' || product.category === selectedCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.englishName.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const cartCount = useMemo(
    () =>
      cart.reduce((total, item) => {
        const exists = products.some((p) => p.id === item.productId);
        return exists ? total + item.quantity : total;
      }, 0),
    [cart, products]
  );

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!product.inStock) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity }];
    });
    setToastMessage(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว (${quantity} ก้อน)`);
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleOrderComplete = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
  };

  const handleSaveProduct = (saved: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [...prev, saved];
    });
    setToastMessage(`บันทึกสินค้า "${saved.name}" เรียบร้อยแล้ว`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    setToastMessage('ลบสินค้าออกจากรายการเรียบร้อยแล้ว');
  };

  const handleResetProducts = () => {
    const defaults = resetProductsToDefault();
    setProducts(defaults);
    setSelectedCategory('ทั้งหมด');
    setToastMessage('คืนค่าสูตรสบู่เริ่มต้น 4 สูตรเรียบร้อยแล้ว');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const handleExitAdminToStore = () => {
    if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
      window.history.pushState({}, '', '/');
    } else if (window.location.hash) {
      window.history.pushState({}, '', window.location.pathname);
    }
    setIsAdminRoute(false);
  };

  if (isAdminRoute) {
    return (
      <>
        <AdminPage
          products={products}
          orders={orders}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onResetProducts={handleResetProducts}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onExitToStore={handleExitAdminToStore}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#1F1B18] text-white text-xs sm:text-sm font-medium shadow-lg flex items-center gap-2.5"
          >
            <Check className="w-4 h-4 text-[#6EE7B7] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF8F6] text-[#1F1B18]">
      {showPromoBar && (
        <div className="bg-[#3F5E4D] text-white text-xs py-2 px-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <p className="truncate mx-auto text-center font-medium">
              สบู่สครับสมุนไพรอารยา ก้อนละ 49 บาท · จัดส่งฟรีทั่วประเทศเมื่อสั่งซื้อครบ 5 ก้อนขึ้นไป
            </p>
            <button
              type="button"
              onClick={() => setShowPromoBar(false)}
              aria-label="ปิดแถบแจ้งเตือนโปรโมชัน"
              className="text-white/80 hover:text-white shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-semibold text-[#3F5E4D] tracking-wide mb-3">
                  ARAYA BOTANICAL BODY SCRUB SOAP
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold text-[#1F1B18] leading-[1.18] [text-wrap:balance]">
                  ผิวสวย ดูใส อย่างเป็นธรรมชาติ ด้วยสบู่สมุนไพรอารยา
                </h1>
                <p className="mt-4 text-[15px] sm:text-base text-[#524943] leading-relaxed max-w-lg">
                  คัดสรรสารสกัดสมุนไพรไทยแท้ ผสานสครับธรรมชาติเนื้อละเอียด ช่วยผลัดเซลล์ผิวอย่างอ่อนโยน
                  พร้อมบำรุงให้ผิวนุ่มชุ่มชื้นในราคาจับต้องได้
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href="#catalog"
                    className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#9E2A55] text-white text-sm font-semibold hover:bg-[#842146] transition-colors whitespace-nowrap"
                  >
                    เลือกชมสบู่สูตรธรรมชาติ
                  </a>
                  <span className="font-display text-sm font-semibold text-[#1F1B18] tabular-nums">
                    ราคาเพียงก้อนละ 49 บาท
                  </span>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-[#E5E0DA] grid grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="font-display text-lg font-bold text-[#9E2A55] tabular-nums">
                    ฿49
                  </div>
                  <div className="text-[#6B625B] mt-0.5">ราคาเดียวทุกสูตร</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-[#1F1B18] tabular-nums">
                    5 ก้อน
                  </div>
                  <div className="text-[#6B625B] mt-0.5">ส่งฟรีทั่วประเทศ</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-[#3F5E4D]">
                    100%
                  </div>
                  <div className="text-[#6B625B] mt-0.5">สารสกัดสมุนไพร</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="h-full min-h-[280px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#E5E0DA] bg-[#F2F0EC]">
                <ProductImage
                  src={HERO_BANNER_IMAGE}
                  alt="คอลเลกชันสบู่สครับสมุนไพรอารยา 4 สูตรธรรมชาติ"
                  fallbackTitle="ARAYA Body Scrub Soap Collection"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section
          id="catalog"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 border-t border-[#E5E0DA]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#9E2A55] mb-1.5">
                ผลิตภัณฑ์สบู่สมุนไพร
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1B18]">
                เลือกสูตรสบู่ที่เหมาะกับผิวคุณ
              </h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#8C8179] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาสูตรสบู่ หรือสรรพคุณ..."
                aria-label="ค้นหาสินค้า"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5E0DA] bg-white text-sm text-[#1F1B18] placeholder:text-[#8C8179] focus:outline-none focus:ring-2 focus:ring-[#9E2A55]"
              />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="หมวดหมู่สินค้า"
            className="flex flex-wrap items-center gap-2 mb-8"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1F1B18] text-white'
                      : 'bg-white border border-[#E5E0DA] text-[#524943] hover:text-[#1F1B18] hover:border-[#C9C1B8]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E0DA] p-12 text-center">
              <p className="font-display text-lg font-semibold text-[#1F1B18]">
                ไม่พบสูตรสบู่ที่ตรงกับการค้นหา
              </p>
              <p className="text-sm text-[#6B625B] mt-1">
                ลองเปลี่ยนคำค้นหา หรือเลือกดูสินค้าหมวดหมู่ทั้งหมด
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ทั้งหมด');
                  setSearchQuery('');
                }}
                className="mt-4 px-5 py-2 rounded-lg bg-[#9E2A55] text-white text-xs font-semibold cursor-pointer"
              >
                แสดงสินค้าทั้งหมด
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl border border-[#E5E0DA] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="aspect-4/3 w-full bg-[#F2F0EC] overflow-hidden text-left cursor-pointer"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-[#6B625B] mb-1.5 truncate">
                        <span className="truncate">{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            product.inStock
                              ? 'text-[#3F5E4D] font-medium shrink-0'
                              : 'text-[#B91C1C] font-medium shrink-0'
                          }
                        >
                          {product.inStock ? 'พร้อมส่ง' : 'สินค้าหมด'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="text-left w-full cursor-pointer"
                      >
                        <h3 className="font-display text-base font-semibold text-[#1F1B18] group-hover:text-[#9E2A55] transition-colors leading-snug line-clamp-2">
                          {product.name}
                        </h3>
                      </button>

                      <p className="mt-2 text-xs sm:text-sm text-[#6B625B] line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#EAE6E1] flex items-center justify-between gap-2">
                      <div>
                        <span className="font-display text-xl font-bold text-[#9E2A55] tabular-nums">
                          {formatBaht(product.price)}
                        </span>
                        <span className="text-xs text-[#6B625B] ml-1">/ ก้อน</span>
                      </div>

                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => handleAddToCart(product, 1)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#9E2A55] text-white text-xs font-semibold hover:bg-[#842146] disabled:bg-[#D4CEC7] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{product.inStock ? 'หยิบใส่ตะกร้า' : 'สินค้าหมด'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section
          id="story"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 border-t border-[#E5E0DA]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-[#E5E0DA] bg-[#F2F0EC]">
                <ProductImage
                  src={STORY_BANNER_IMAGE}
                  alt="สบู่สมุนไพรธรรมชาติ ARAYA Body Scrub Soap"
                  fallbackTitle="ARAYA Herbal Craftsmanship"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#3F5E4D] mb-2">
                คุณค่าจากธรรมชาติในทุกก้อน
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1B18] leading-snug [text-wrap:balance]">
                ใส่ใจตั้งแต่การคัดสรรวัตถุดิบสมุนไพรไทยแท้
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#524943] leading-relaxed">
                สบู่สครับสมุนไพร ARAYA ผลิตด้วยความพิถีพิถันเพื่อผิวคนเอเชียโดยเฉพาะ
                ให้ฟองนุ่มละเอียด ล้างออกง่าย ไม่ทิ้งความแห้งตึง พร้อมกลิ่นหอมผ่อนคลายแบบสปา
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white border border-[#E5E0DA]">
                  <Leaf className="w-5 h-5 text-[#3F5E4D] mb-2" />
                  <h3 className="font-display text-sm font-semibold text-[#1F1B18]">
                    สมุนไพรธรรมชาติแท้
                  </h3>
                  <p className="text-xs text-[#6B625B] mt-1 leading-relaxed">
                    ใช้มะขาม กาแฟอาราบิก้า น้ำนมข้าว และมะเขือเทศสกัดเข้มข้น
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#E5E0DA]">
                  <ShieldCheck className="w-5 h-5 text-[#9E2A55] mb-2" />
                  <h3 className="font-display text-sm font-semibold text-[#1F1B18]">
                    อ่อนโยนต่อผิวแพ้ง่าย
                  </h3>
                  <p className="text-xs text-[#6B625B] mt-1 leading-relaxed">
                    ปราศจากสารฟอกขาว พาราเบน และสารเพิ่มฟองที่ระคายเคืองผิว
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#E5E0DA]">
                  <Truck className="w-5 h-5 text-[#3F5E4D] mb-2" />
                  <h3 className="font-display text-sm font-semibold text-[#1F1B18]">
                    ส่งฟรีเมื่อซื้อครบ 5 ก้อน
                  </h3>
                  <p className="text-xs text-[#6B625B] mt-1 leading-relaxed">
                    คละสูตรได้อิสระ ค่าส่งปกติเพียง 40 บาท จัดส่งทุกวัน
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#E5E0DA]">
                  <Check className="w-5 h-5 text-[#9E2A55] mb-2" />
                  <h3 className="font-display text-sm font-semibold text-[#1F1B18]">
                    ชำระเงินได้หลายช่องทาง
                  </h3>
                  <p className="text-xs text-[#6B625B] mt-1 leading-relaxed">
                    รองรับโอนพร้อมเพย์แนบสลิป เก็บเงินปลายทาง และบัตรเครดิต
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="shipping-info" className="bg-white border-t border-[#E5E0DA] py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="font-display text-lg font-bold text-[#9E2A55]">
              ARAYA
            </span>
            <p className="text-xs text-[#6B625B] mt-1">
              สบู่สครับสมุนไพรธรรมชาติ · ผิวสวย ดูใส อย่างเป็นธรรมชาติ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#524943]">
            <a href="#catalog" className="hover:text-[#1F1B18]">
              สินค้าทั้งหมด
            </a>
            <a href="#story" className="hover:text-[#1F1B18]">
              จุดเด่นสมุนไพร
            </a>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="hover:text-[#1F1B18] cursor-pointer"
            >
              ตะกร้าสินค้า
            </button>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-6 pt-6 border-t border-[#EAE6E1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#8C8179]">
          <span>© 2026 ARAYA Body Scrub Soap. สงวนลิขสิทธิ์</span>
          <span>จัดส่งทั่วประเทศไทย · ค่าจัดส่ง 40 บาท (ฟรีเมื่อสั่ง 5 ก้อนขึ้นไป)</span>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#1F1B18] text-white text-xs sm:text-sm font-medium shadow-lg flex items-center gap-2.5"
        >
          <Check className="w-4 h-4 text-[#6EE7B7] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        products={products}
        onOrderComplete={handleOrderComplete}
      />
    </div>
  );
}
