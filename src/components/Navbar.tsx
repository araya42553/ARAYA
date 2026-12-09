import { ShoppingBag } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F6]/95 backdrop-blur-md border-b border-[#E5E0DA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#9E2A55] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A55] rounded"
        >
          ARAYA
        </a>

        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#524943]"
        >
          <a
            href="#top"
            className="hover:text-[#1F1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            หน้าแรก
          </a>
          <a
            href="#catalog"
            className="hover:text-[#1F1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            สินค้าทั้งหมด
          </a>
          <a
            href="#story"
            className="hover:text-[#1F1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            จุดเด่นสมุนไพร
          </a>
          <a
            href="#shipping-info"
            className="hover:text-[#1F1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            การจัดส่งและชำระเงิน
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#9E2A55] text-white text-xs sm:text-sm font-medium hover:bg-[#842146] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#9E2A55]"
            aria-label={`เปิดตะกร้าสินค้า (${cartCount} ชิ้น)`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>ตะกร้าสินค้า</span>
            {cartCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded bg-white text-[#9E2A55] text-xs font-bold tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
