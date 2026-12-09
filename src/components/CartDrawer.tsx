import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { FREE_SHIPPING_MIN_BARS, SHIPPING_FEE } from '../data/defaultProducts';
import { CartItem, Product } from '../types/store';
import { formatBaht } from '../utils/storage';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  products,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is { productId: string; quantity: number; product: Product } => entry !== null);

  const totalBars = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const isFreeShipping = totalBars >= FREE_SHIPPING_MIN_BARS;
  const shippingFee = totalBars === 0 ? 0 : isFreeShipping ? 0 : SHIPPING_FEE;
  const grandTotal = subtotal + shippingFee;
  const barsRemaining = Math.max(0, FREE_SHIPPING_MIN_BARS - totalBars);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F1B18]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#E5E0DA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EAE6E1] flex items-center justify-between">
          <div>
            <h2
              id="cart-drawer-title"
              className="font-display text-lg font-bold text-[#1F1B18]"
            >
              ตะกร้าสินค้า
            </h2>
            <p className="text-xs text-[#6B625B] tabular-nums">
              {totalBars > 0 ? `จำนวนทั้งหมด ${totalBars} ก้อน` : 'ยังไม่มีสินค้าในตะกร้า'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตะกร้าสินค้า"
            className="w-9 h-9 rounded-lg border border-[#E5E0DA] flex items-center justify-center text-[#524943] hover:text-[#1F1B18] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {totalBars > 0 && (
          <div className="px-6 py-3 bg-[#F4F6F4] border-b border-[#E5E0DA]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#3F5E4D]">
              <Truck className="w-4 h-4 shrink-0" />
              {isFreeShipping ? (
                <span>ยอดเยี่ยม! คำสั่งซื้อนี้ได้รับสิทธิ์จัดส่งฟรีแล้ว</span>
              ) : (
                <span>
                  เพิ่มอีก <strong className="tabular-nums">{barsRemaining}</strong> ก้อน รับสิทธิ์จัดส่งฟรีทันที (ครบ 5 ก้อน)
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full bg-[#DCE4DE] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3F5E4D] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (totalBars / FREE_SHIPPING_MIN_BARS) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#EAE6E1]">
          {resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-[#FAF8F6] border border-[#E5E0DA] flex items-center justify-center text-[#9E2A55] mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-base font-semibold text-[#1F1B18]">
                ตะกร้าสินค้าของคุณยังว่างอยู่
              </p>
              <p className="text-sm text-[#6B625B] mt-1 max-w-xs">
                เลือกสบู่สครับสมุนไพรอารยาสูตรที่ชอบ ก้อนละ 49 บาท ได้เลยค่ะ
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#9E2A55] text-white text-sm font-medium hover:bg-[#842146] transition-colors cursor-pointer"
              >
                เลือกชมสินค้า
              </button>
            </div>
          ) : (
            resolvedItems.map(({ product, quantity }) => (
              <div key={product.id} className="py-4 flex gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F2F0EC] border border-[#EAE6E1] shrink-0">
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    fallbackTitle={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-semibold text-[#1F1B18] truncate">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#6B625B] tabular-nums mt-0.5">
                        {formatBaht(product.price)} / ก้อน
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`ลบ ${product.name} ออกจากตะกร้า`}
                      className="text-[#8C8179] hover:text-[#B91C1C] transition-colors p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#E5E0DA] rounded-lg bg-[#FAF8F6]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label="ลดจำนวน"
                        className="w-8 h-8 flex items-center justify-center text-[#524943] hover:text-[#1F1B18] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums text-[#1F1B18]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label="เพิ่มจำนวน"
                        className="w-8 h-8 flex items-center justify-center text-[#524943] hover:text-[#1F1B18] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-display text-sm font-bold text-[#1F1B18] tabular-nums">
                      {formatBaht(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="p-6 border-t border-[#E5E0DA] bg-[#FAF8F6] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#524943]">
                <span>ยอดรวมสินค้า ({totalBars} ก้อน)</span>
                <span className="tabular-nums font-medium text-[#1F1B18]">
                  {formatBaht(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#524943]">
                <span>ค่าจัดส่ง (ฟรีเมื่อครบ 5 ก้อน)</span>
                <span
                  className={`tabular-nums font-medium ${
                    isFreeShipping ? 'text-[#3F5E4D]' : 'text-[#1F1B18]'
                  }`}
                >
                  {isFreeShipping ? 'ฟรี (฿0)' : formatBaht(shippingFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E5E0DA] flex items-center justify-between">
                <span className="font-display font-semibold text-[#1F1B18]">
                  ยอดชำระสุทธิ
                </span>
                <span className="font-display text-xl font-bold text-[#9E2A55] tabular-nums">
                  {formatBaht(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full py-3 px-5 rounded-lg bg-[#9E2A55] text-white text-sm font-semibold hover:bg-[#842146] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>ดำเนินการสั่งซื้อ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
