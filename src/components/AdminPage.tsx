import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  Eye,
  Lock,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { ADMIN_PIN, PRODUCT_CATEGORIES } from '../data/defaultProducts';
import { Order, OrderStatus, Product } from '../types/store';
import { formatBaht } from '../utils/storage';
import { ProductImage } from './ProductImage';

interface AdminPageProps {
  products: Product[];
  orders: Order[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onResetProducts: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onExitToStore: () => void;
}

const IMAGE_PRESETS = [
  {
    label: 'สูตรมะขาม',
    url: '/assets/aistudio/ARAYA_Tamarind_Scrub_Soap_Advertisement_7f33b8bc.png',
  },
  {
    label: 'สูตรกาแฟ',
    url: '/assets/aistudio/ARAYA_Coffee_Scrub_Soap_Advertisement_a2cb1b0d.png',
  },
  {
    label: 'สูตรนมข้าว',
    url: '/assets/aistudio/ARAYA_soap_rice_9112df08.webp',
  },
  {
    label: 'สูตรมะเขือเทศ',
    url: '/assets/aistudio/ARAYA_soap_tomato_43dd5592.webp',
  },
];

const ORDER_STATUSES: OrderStatus[] = [
  'รอตรวจสอบ',
  'กำลังจัดส่ง',
  'จัดส่งสำเร็จ',
  'ยกเลิกคำสั่งซื้อ',
];

const emptyFormState = {
  id: '',
  name: '',
  englishName: '',
  category: 'ลดสิวและจุดด่างดำ',
  price: '49',
  weight: '80 กรัม',
  image: IMAGE_PRESETS[0].url,
  description: '',
  ingredientsText: '',
  benefitsText: '',
  inStock: true,
};

export function AdminPage({
  products,
  orders,
  onSaveProduct,
  onDeleteProduct,
  onResetProducts,
  onUpdateOrderStatus,
  onExitToStore,
}: AdminPageProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formState, setFormState] = useState(emptyFormState);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [previewSlipUrl, setPreviewSlipUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      setIsUnlocked(false);
      setPinInput('');
      setPinError('');
    };
  }, []);

  const handleLogout = () => {
    setIsUnlocked(false);
    setPinInput('');
    setPinError('');
    setIsFormOpen(false);
    setConfirmDeleteId(null);
    setConfirmReset(false);
    setPreviewSlipUrl(null);
  };

  const handleLeaveToStore = () => {
    handleLogout();
    onExitToStore();
  };

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setPinError('');
      setPinInput('');
      setIsUnlocked(true);
    } else {
      setPinInput('');
      setPinError('รหัส PIN ไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#FAF8F6] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E5E0DA] shadow-sm p-6 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <span className="font-display text-lg font-bold text-[#9E2A55]">
              ARAYA Admin
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#FAF8F6] border border-[#E5E0DA] flex items-center justify-center text-[#9E2A55]">
              <Lock className="w-4 h-4" />
            </div>
          </div>

          <h1 className="font-display text-xl font-bold text-[#1F1B18]">
            ลงชื่อเข้าใช้ระบบหลังบ้าน
          </h1>
          <p className="text-xs text-[#6B625B] mt-1.5 leading-relaxed">
            หน้านี้แยกจากหน้าร้านค้าเพื่อความปลอดภัย กรุณากรอกรหัสผ่านผู้ดูแลระบบทุกครั้งก่อนเข้าใช้งาน
          </p>

          <form onSubmit={handlePinSubmit} autoComplete="off" className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#524943] mb-1.5">
                รหัสผ่านแอดมิน (PIN)
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                autoFocus
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="กรอกรหัส PIN แอดมิน"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-base font-mono tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
              />
            </div>

            {pinError && (
              <p role="alert" className="text-xs text-[#B91C1C] font-medium">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#9E2A55] text-white text-sm font-semibold hover:bg-[#842146] transition-colors cursor-pointer"
            >
              ลงชื่อเข้าใช้แอดมิน
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#EAE6E1] text-center">
            <button
              type="button"
              onClick={handleLeaveToStore}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B625B] hover:text-[#1F1B18] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>กลับไปหน้าแนะนำสินค้า</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openAddForm = () => {
    setFormState(emptyFormState);
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setFormState({
      id: product.id,
      name: product.name,
      englishName: product.englishName || '',
      category: product.category,
      price: String(product.price),
      weight: product.weight || '80 กรัม',
      image: product.image,
      description: product.description,
      ingredientsText: product.ingredients.join(', '),
      benefitsText: product.benefits.join(', '),
      inStock: product.inStock,
    });
    setIsFormOpen(true);
  };

  const handleProductFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(1, Number(formState.price) || 49);
    const product: Product = {
      id: formState.id || `araya-${Date.now()}`,
      name: formState.name.trim(),
      englishName: formState.englishName.trim(),
      category: formState.category,
      price: numericPrice,
      weight: formState.weight.trim() || '80 กรัม',
      image: formState.image.trim() || IMAGE_PRESETS[0].url,
      description: formState.description.trim(),
      ingredients: formState.ingredientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: formState.benefitsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      inStock: formState.inStock,
    };
    onSaveProduct(product);
    setIsFormOpen(false);
    setFormState(emptyFormState);
  };

  const statusBadgeStyle = (status: OrderStatus) => {
    switch (status) {
      case 'รอตรวจสอบ':
        return 'text-[#9A3412] bg-[#FFF7ED] border-[#FED7AA]';
      case 'กำลังจัดส่ง':
        return 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]';
      case 'จัดส่งสำเร็จ':
        return 'text-[#3F5E4D] bg-[#EEF3EF] border-[#C6D8CC]';
      case 'ยกเลิกคำสั่งซื้อ':
        return 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]';
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'ยกเลิกคำสั่งซื้อ')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F6] text-[#1F1B18] flex flex-col">
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E0DA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-display text-lg sm:text-xl font-bold text-[#9E2A55] whitespace-nowrap">
              ARAYA Admin
            </span>
            <span className="hidden sm:inline text-xs text-[#6B625B] tabular-nums">
              สินค้า {products.length} สูตร · คำสั่งซื้อ {orders.length} รายการ · ยอดขาย {formatBaht(totalRevenue)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex p-1 bg-[#F2F0EC] rounded-lg border border-[#E5E0DA]">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'products'
                    ? 'bg-white text-[#1F1B18] shadow-xs'
                    : 'text-[#6B625B] hover:text-[#1F1B18]'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>จัดการสินค้า ({products.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'orders'
                    ? 'bg-white text-[#1F1B18] shadow-xs'
                    : 'text-[#6B625B] hover:text-[#1F1B18]'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>คำสั่งซื้อ ({orders.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleLeaveToStore}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E0DA] bg-white text-xs font-medium text-[#524943] hover:text-[#1F1B18] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>ไปหน้าร้านค้า</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs font-medium text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-xl font-bold text-[#1F1B18]">
                  จัดการรายการสบู่สมุนไพร
                </h1>
                <p className="text-xs text-[#6B625B] mt-0.5">
                  เพิ่ม แก้ไข หรือลบสินค้าได้ทันที ข้อมูลจะซิงค์กับหน้าแนะนำสินค้าอัตโนมัติ
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {confirmReset ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFF7ED] border border-[#FED7AA]">
                    <span className="text-xs font-medium text-[#9A3412]">
                      ยืนยันคืนค่า 4 สูตรเริ่มต้น?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetProducts();
                        setConfirmReset(false);
                      }}
                      className="px-2.5 py-1 rounded bg-[#9E2A55] text-white text-xs font-semibold cursor-pointer"
                    >
                      ยืนยัน
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 text-xs text-[#524943] cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E0DA] bg-white text-xs font-medium text-[#524943] hover:text-[#1F1B18] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>คืนค่าสูตรเริ่มต้น 4 สูตร</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={openAddForm}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9E2A55] text-white text-xs font-semibold hover:bg-[#842146] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>เพิ่มสูตรสบู่ใหม่</span>
                </button>
              </div>
            </div>

            {isFormOpen && (
              <form
                onSubmit={handleProductFormSubmit}
                className="bg-white rounded-2xl border border-[#E5E0DA] p-5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#EAE6E1]">
                  <h2 className="font-display text-base font-bold text-[#1F1B18]">
                    {formState.id ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสูตรสบู่สมุนไพรใหม่'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="text-xs text-[#6B625B] hover:text-[#1F1B18] cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      ชื่อสินค้า (ภาษาไทย) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      placeholder="เช่น สบู่สมุนไพรขมิ้นชันผสมน้ำผึ้ง"
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      หมวดหมู่สินค้า *
                    </label>
                    <select
                      value={formState.category}
                      onChange={(e) =>
                        setFormState({ ...formState, category: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    >
                      {PRODUCT_CATEGORIES.filter((c) => c !== 'ทั้งหมด').map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#524943] mb-1">
                        ราคา (บาท) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={formState.price}
                        onChange={(e) =>
                          setFormState({ ...formState, price: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#524943] mb-1">
                        ปริมาณ/น้ำหนัก
                      </label>
                      <input
                        type="text"
                        value={formState.weight}
                        onChange={(e) =>
                          setFormState({ ...formState, weight: e.target.value })
                        }
                        placeholder="80 กรัม"
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      URL รูปภาพสินค้า *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.image}
                      onChange={(e) =>
                        setFormState({ ...formState, image: e.target.value })
                      }
                      placeholder="https://... หรือเลือกจากภาพแบรนด์ด้านล่าง"
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[11px] text-[#6B625B]">
                        เลือกภาพสินค้า ARAYA:
                      </span>
                      {IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setFormState({ ...formState, image: preset.url })
                          }
                          className="px-2 py-0.5 rounded border border-[#E5E0DA] bg-[#FAF8F6] text-[11px] text-[#524943] hover:border-[#9E2A55] hover:text-[#9E2A55] cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      ชื่อภาษาอังกฤษ (ไม่บังคับ)
                    </label>
                    <input
                      type="text"
                      value={formState.englishName}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          englishName: e.target.value,
                        })
                      }
                      placeholder="Herbal Scrub Soap"
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      คำอธิบายสินค้า *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={formState.description}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          description: e.target.value,
                        })
                      }
                      placeholder="อธิบายจุดเด่นของสบู่สูตรนี้..."
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      ส่วนผสมสำคัญ (คั่นด้วยเครื่องหมายจุลภาค ,)
                    </label>
                    <input
                      type="text"
                      value={formState.ingredientsText}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          ingredientsText: e.target.value,
                        })
                      }
                      placeholder="ขมิ้นชันสด, น้ำผึ้งป่า, น้ำมันมะพร้าว"
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1F1B18] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.inStock}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            inStock: e.target.checked,
                          })
                        }
                        className="w-4 h-4 accent-[#9E2A55] rounded"
                      />
                      <span>มีสินค้าพร้อมจัดส่ง</span>
                    </label>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EAE6E1] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#E5E0DA] text-xs font-medium text-[#524943] cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#9E2A55] text-white text-xs font-semibold hover:bg-[#842146] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>บันทึกข้อมูลสินค้า</span>
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-2xl border border-[#E5E0DA] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EAE6E1] bg-[#FAF8F6] text-xs font-semibold text-[#524943]">
                      <th className="py-3 px-4">สินค้า</th>
                      <th className="py-3 px-4">หมวดหมู่</th>
                      <th className="py-3 px-4">ราคา</th>
                      <th className="py-3 px-4">สถานะ</th>
                      <th className="py-3 px-4 text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE6E1] text-sm">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-[#FAF8F6]/70">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#F2F0EC] border border-[#EAE6E1] shrink-0">
                              <ProductImage
                                src={product.image}
                                alt={product.name}
                                fallbackTitle={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-[#1F1B18] truncate max-w-[260px]">
                                {product.name}
                              </div>
                              <div className="text-xs text-[#6B625B] truncate max-w-[260px]">
                                {product.weight || '80 กรัม'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#524943] whitespace-nowrap">
                          {product.category}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#9E2A55] tabular-nums whitespace-nowrap">
                          {formatBaht(product.price)}
                        </td>
                        <td className="py-3 px-4 text-xs whitespace-nowrap">
                          <span
                            className={
                              product.inStock
                                ? 'text-[#3F5E4D] font-medium'
                                : 'text-[#B91C1C] font-medium'
                            }
                          >
                            {product.inStock ? 'พร้อมจำหน่าย' : 'สินค้าหมด'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {confirmDeleteId === product.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProduct(product.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded bg-[#B91C1C] text-white text-xs font-medium cursor-pointer"
                              >
                                ยืนยันลบ
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs text-[#524943] cursor-pointer"
                              >
                                ยกเลิก
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditForm(product)}
                                aria-label={`แก้ไข ${product.name}`}
                                className="p-2 rounded-lg text-[#524943] hover:text-[#1F1B18] hover:bg-[#F2F0EC] cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                aria-label={`ลบ ${product.name}`}
                                className="p-2 rounded-lg text-[#524943] hover:text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div>
              <h1 className="font-display text-xl font-bold text-[#1F1B18]">
                รายการคำสั่งซื้อจากลูกค้า
              </h1>
              <p className="text-xs text-[#6B625B] mt-0.5">
                ตรวจสอบสลิปโอนเงิน ที่อยู่จัดส่ง และอัปเดตสถานะคำสั่งซื้อ
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5E0DA] p-12 text-center">
                <ShoppingBag className="w-8 h-8 text-[#9E2A55] mx-auto mb-3 opacity-80" />
                <p className="font-display text-base font-semibold text-[#1F1B18]">
                  ยังไม่มีคำสั่งซื้อเข้ามาในระบบ
                </p>
                <p className="text-sm text-[#6B625B] mt-1">
                  เมื่อลูกค้าทำการสั่งซื้อผ่านหน้าร้าน รายการจะแสดงที่นี่ทันที
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-[#E5E0DA] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAE6E1]">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-[#9E2A55] tabular-nums">
                            {order.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded border text-xs font-medium ${statusBadgeStyle(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B625B] mt-0.5 tabular-nums">
                          {new Date(order.createdAt).toLocaleString('th-TH')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-xs text-[#6B625B]">
                          อัปเดตสถานะ:
                        </label>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-xs font-semibold text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#9E2A55]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-xs font-semibold text-[#6B625B] mb-1">
                          ข้อมูลผู้รับ
                        </div>
                        <p className="font-medium text-[#1F1B18]">
                          {order.customer.fullName}
                        </p>
                        <p className="text-xs text-[#524943] tabular-nums">
                          โทร: {order.customer.phone}
                        </p>
                        <p className="text-xs text-[#524943] mt-1">
                          {order.customer.address} {order.customer.postalCode}
                        </p>
                        {order.customer.note && (
                          <p className="text-xs text-[#6B625B] mt-1">
                            หมายเหตุ: {order.customer.note}
                          </p>
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-[#6B625B] mb-1">
                          รายการสินค้า ({order.totalBars} ก้อน)
                        </div>
                        <ul className="space-y-1 text-xs text-[#433C37]">
                          {order.items.map((item) => (
                            <li
                              key={item.productId}
                              className="flex justify-between gap-2"
                            >
                              <span className="truncate">
                                {item.name} x{item.quantity}
                              </span>
                              <span className="tabular-nums font-medium shrink-0">
                                {formatBaht(item.price * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 pt-2 border-t border-[#EAE6E1] flex justify-between text-xs font-bold text-[#1F1B18]">
                          <span>
                            ยอดสุทธิ (รวมค่าส่ง {formatBaht(order.shippingFee)})
                          </span>
                          <span className="text-[#9E2A55] tabular-nums">
                            {formatBaht(order.total)}
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-[#6B625B] mb-1">
                          การชำระเงิน
                        </div>
                        <p className="text-xs font-medium text-[#1F1B18]">
                          {order.paymentMethod === 'transfer'
                            ? 'โอนเงิน / PromptPay QR'
                            : order.paymentMethod === 'cod'
                            ? 'เก็บเงินปลายทาง (COD)'
                            : `บัตรเครดิต/เดบิต (**** ${order.cardLast4 || 'XXXX'})`}
                        </p>
                        {order.slipImage && (
                          <button
                            type="button"
                            onClick={() => setPreviewSlipUrl(order.slipImage || null)}
                            className="mt-2 inline-flex items-center gap-2 p-2 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] hover:border-[#9E2A55] transition-colors cursor-pointer"
                          >
                            <img
                              src={order.slipImage}
                              alt="สลิปโอนเงิน"
                              className="w-10 h-12 object-cover rounded"
                            />
                            <span className="text-xs font-medium text-[#9E2A55] inline-flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" />
                              ดูรูปสลิป
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {previewSlipUrl && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75"
          onClick={() => setPreviewSlipUrl(null)}
        >
          <div
            className="relative max-w-md w-full bg-white rounded-2xl p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewSlipUrl(null)}
              aria-label="ปิดรูปสลิป"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={previewSlipUrl}
              alt="สลิปโอนเงินขนาดเต็ม"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
