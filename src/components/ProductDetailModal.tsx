import { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Product } from '../types/store';
import { formatBaht } from '../utils/storage';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const handleConfirmAdd = () => {
    if (!product.inStock) return;
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B18]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl border border-[#E5E0DA] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่าง"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-lg bg-white/95 border border-[#E5E0DA] flex items-center justify-center text-[#524943] hover:text-[#1F1B18] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 overflow-y-auto">
          <div className="bg-[#F2F0EC] aspect-4/3 md:aspect-auto md:min-h-[380px]">
            <ProductImage
              src={product.image}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B625B] mb-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.weight || '80 กรัม'}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    product.inStock
                      ? 'text-[#3F5E4D] font-medium'
                      : 'text-[#B91C1C] font-medium'
                  }
                >
                  {product.inStock ? 'พร้อมจัดส่ง' : 'สินค้าหมดชั่วคราว'}
                </span>
              </div>

              <h2
                id="product-modal-title"
                className="font-display text-2xl font-bold text-[#1F1B18] leading-snug"
              >
                {product.name}
              </h2>
              {product.englishName && (
                <p className="text-xs text-[#6B625B] mt-0.5">{product.englishName}</p>
              )}

              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-[#9E2A55] tabular-nums">
                  {formatBaht(product.price)}
                </span>
                <span className="text-sm text-[#6B625B]">/ ก้อน</span>
              </div>

              <p className="mt-4 text-sm text-[#433C37] leading-relaxed">
                {product.description}
              </p>

              {product.ingredients.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[#EAE6E1]">
                  <h3 className="text-xs font-semibold text-[#1F1B18] uppercase tracking-wide mb-2">
                    ส่วนผสมสมุนไพรสำคัญ
                  </h3>
                  <p className="text-sm text-[#524943]">
                    {product.ingredients.join(' · ')}
                  </p>
                </div>
              )}

              {product.benefits.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[#EAE6E1]">
                  <h3 className="text-xs font-semibold text-[#1F1B18] uppercase tracking-wide mb-2">
                    สรรพคุณเด่น
                  </h3>
                  <ul className="space-y-1.5">
                    {product.benefits.map((benefit, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm text-[#433C37]"
                      >
                        <Check className="w-4 h-4 text-[#3F5E4D] shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#EAE6E1] flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E5E0DA] rounded-lg bg-[#FAF8F6]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!product.inStock || quantity <= 1}
                  aria-label="ลดจำนวน"
                  className="w-10 h-10 flex items-center justify-center text-[#524943] hover:text-[#1F1B18] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#1F1B18]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  disabled={!product.inStock}
                  aria-label="เพิ่มจำนวน"
                  className="w-10 h-10 flex items-center justify-center text-[#524943] hover:text-[#1F1B18] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleConfirmAdd}
                className="flex-1 h-10 px-5 rounded-lg bg-[#9E2A55] text-white text-sm font-medium hover:bg-[#842146] disabled:bg-[#D4CEC7] disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {product.inStock
                    ? `เพิ่มลงตะกร้า · ${formatBaht(product.price * quantity)}`
                    : 'สินค้าหมดชั่วคราว'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
