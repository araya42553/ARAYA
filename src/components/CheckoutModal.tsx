import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  QrCode,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FREE_SHIPPING_MIN_BARS, SHIPPING_FEE } from '../data/defaultProducts';
import {
  CartItem,
  CustomerInfo,
  Order,
  PaymentMethod,
  Product,
} from '../types/store';
import { formatBaht, generateOrderId } from '../utils/storage';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onOrderComplete: (order: Order) => void;
}

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  products,
  onOrderComplete,
}: CheckoutModalProps) {
  const [customer, setCustomer] = useState<CustomerInfo>({
    fullName: '',
    phone: '',
    address: '',
    postalCode: '',
    note: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('transfer');
  const [slipImage, setSlipImage] = useState<string>('');
  const [slipName, setSlipName] = useState<string>('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(
      (entry): entry is { productId: string; quantity: number; product: Product } =>
        entry !== null
    );

  const totalBars = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee =
    totalBars === 0 ? 0 : totalBars >= FREE_SHIPPING_MIN_BARS ? 0 : SHIPPING_FEE;
  const grandTotal = subtotal + shippingFee;

  const handleSlipUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('ไฟล์รูปสลิปต้องมีขนาดไม่เกิน 3 MB');
      return;
    }
    setErrorMsg('');
    setSlipName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSlipImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCardNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customer.fullName.trim() || !customer.phone.trim() || !customer.address.trim()) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุล เบอร์โทรศัพท์ และที่อยู่จัดส่งให้ครบถ้วน');
      return;
    }

    if (paymentMethod === 'transfer' && !slipImage) {
      setErrorMsg('กรุณาอัปโหลดรูปภาพสลิปโอนเงินเพื่อยืนยันการชำระเงิน');
      return;
    }

    if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s/g, '');
      if (cleanCard.length < 16 || cardExpiry.length < 5 || cardCvv.length < 3 || !cardName.trim()) {
        setErrorMsg('กรุณากรอกข้อมูลบัตรเครดิต/เดบิตให้ครบถ้วน');
        return;
      }
    }

    const newOrder: Order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        postalCode: customer.postalCode.trim(),
        note: customer.note?.trim() || '',
      },
      items: resolvedItems.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image,
      })),
      subtotal,
      shippingFee,
      total: grandTotal,
      totalBars,
      paymentMethod,
      slipImage: paymentMethod === 'transfer' ? slipImage : undefined,
      cardLast4:
        paymentMethod === 'card'
          ? cardNumber.replace(/\s/g, '').slice(-4)
          : undefined,
      status: 'รอตรวจสอบ',
    };

    onOrderComplete(newOrder);
    setConfirmedOrder(newOrder);
  };

  const handleResetAndClose = () => {
    setConfirmedOrder(null);
    setSlipImage('');
    setSlipName('');
    setErrorMsg('');
    onClose();
  };

  const paymentLabel = (method: PaymentMethod) => {
    if (method === 'transfer') return 'โอนเงินผ่านธนาคาร / PromptPay';
    if (method === 'cod') return 'เก็บเงินปลายทาง (COD)';
    return 'บัตรเครดิต / บัตรเดบิต';
  };

  if (confirmedOrder) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B18]/50 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-receipt-title"
      >
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#E5E0DA] shadow-xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF3EF] text-[#3F5E4D] flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2
              id="order-receipt-title"
              className="font-display text-2xl font-bold text-[#1F1B18]"
            >
              สั่งซื้อสินค้าสำเร็จ
            </h2>
            <p className="text-sm text-[#6B625B] mt-1">
              ขอบคุณที่ไว้วางใจสบู่สมุนไพรอารยา (ARAYA)
            </p>
            <div className="mt-4 px-4 py-2 rounded-lg bg-[#FAF8F6] border border-[#E5E0DA] text-sm">
              <span className="text-[#6B625B]">หมายเลขคำสั่งซื้อ: </span>
              <strong className="font-mono text-[#9E2A55] tabular-nums">
                {confirmedOrder.id}
              </strong>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#EAE6E1] space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#6B625B]">ผู้รับสินค้า</span>
              <span className="font-medium text-[#1F1B18] text-right">
                {confirmedOrder.customer.fullName} ({confirmedOrder.customer.phone})
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#6B625B] shrink-0">ที่อยู่จัดส่ง</span>
              <span className="text-[#1F1B18] text-right">
                {confirmedOrder.customer.address}{' '}
                {confirmedOrder.customer.postalCode}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#6B625B]">ช่องทางชำระเงิน</span>
              <span className="font-medium text-[#1F1B18] text-right">
                {paymentLabel(confirmedOrder.paymentMethod)}
                {confirmedOrder.cardLast4 ? ` (**** ${confirmedOrder.cardLast4})` : ''}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#6B625B]">สถานะคำสั่งซื้อ</span>
              <span className="font-semibold text-[#3F5E4D]">
                {confirmedOrder.status}
              </span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EAE6E1]">
            <h3 className="text-xs font-semibold text-[#6B625B] uppercase mb-3">
              รายการสินค้า ({confirmedOrder.totalBars} ก้อน)
            </h3>
            <div className="space-y-2 text-sm">
              {confirmedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between text-[#1F1B18]"
                >
                  <span className="truncate pr-3">
                    {item.name} x {item.quantity}
                  </span>
                  <span className="tabular-nums font-medium shrink-0">
                    {formatBaht(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between text-[#6B625B] pt-2 border-t border-[#EAE6E1]">
                <span>ค่าจัดส่ง</span>
                <span className="tabular-nums">
                  {confirmedOrder.shippingFee === 0
                    ? 'ฟรี'
                    : formatBaht(confirmedOrder.shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between font-display font-bold text-base text-[#1F1B18]">
                <span>ยอดรวมทั้งสิ้น</span>
                <span className="text-[#9E2A55] tabular-nums">
                  {formatBaht(confirmedOrder.total)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="mt-6 w-full py-3 px-5 rounded-lg bg-[#9E2A55] text-white text-sm font-semibold hover:bg-[#842146] transition-colors cursor-pointer"
          >
            กลับสู่หน้าร้านค้า
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B18]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-2xl border border-[#E5E0DA] shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EAE6E1] flex items-center justify-between">
          <div>
            <h2
              id="checkout-modal-title"
              className="font-display text-xl font-bold text-[#1F1B18]"
            >
              ชำระเงินและยืนยันคำสั่งซื้อ
            </h2>
            <p className="text-xs text-[#6B625B]">
              กรุณากรอกข้อมูลจัดส่งและเลือกช่องทางชำระเงินที่ต้องการ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างชำระเงิน"
            className="w-9 h-9 rounded-lg border border-[#E5E0DA] flex items-center justify-center text-[#524943] hover:text-[#1F1B18] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <section>
                <h3 className="font-display text-base font-semibold text-[#1F1B18] mb-3">
                  1. ข้อมูลผู้รับและการจัดส่ง
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      ชื่อ-นามสกุล *
                    </label>
                    <input
                      type="text"
                      required
                      value={customer.fullName}
                      onChange={(e) =>
                        setCustomer({ ...customer, fullName: e.target.value })
                      }
                      placeholder="เช่น อารยา ใจดี"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      เบอร์โทรศัพท์ *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      placeholder="08X-XXX-XXXX"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      ที่อยู่สำหรับจัดส่ง *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer({ ...customer, address: e.target.value })
                      }
                      placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      รหัสไปรษณีย์
                    </label>
                    <input
                      type="text"
                      value={customer.postalCode}
                      onChange={(e) =>
                        setCustomer({ ...customer, postalCode: e.target.value })
                      }
                      placeholder="10110"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524943] mb-1">
                      หมายเหตุถึงร้าน (ถ้ามี)
                    </label>
                    <input
                      type="text"
                      value={customer.note}
                      onChange={(e) =>
                        setCustomer({ ...customer, note: e.target.value })
                      }
                      placeholder="เช่น ฝากไว้ที่นิติฯ"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E0DA] bg-[#FAF8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55] focus:bg-white"
                    />
                  </div>
                </div>
              </section>

              <section>
                <h3 className="font-display text-base font-semibold text-[#1F1B18] mb-3">
                  2. เลือกช่องทางชำระเงิน
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('transfer');
                      setErrorMsg('');
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'transfer'
                        ? 'border-[#9E2A55] bg-[#9E2A55]/5 text-[#9E2A55]'
                        : 'border-[#E5E0DA] bg-white text-[#524943] hover:border-[#C9C1B8]'
                    }`}
                  >
                    <QrCode className="w-5 h-5 mb-1.5" />
                    <div className="text-xs font-semibold">โอน / สลิป QR</div>
                    <div className="text-[11px] opacity-80">PromptPay / ธนาคาร</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('cod');
                      setErrorMsg('');
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#9E2A55] bg-[#9E2A55]/5 text-[#9E2A55]'
                        : 'border-[#E5E0DA] bg-white text-[#524943] hover:border-[#C9C1B8]'
                    }`}
                  >
                    <Banknote className="w-5 h-5 mb-1.5" />
                    <div className="text-xs font-semibold">เก็บเงินปลายทาง</div>
                    <div className="text-[11px] opacity-80">ชำระเมื่อรับสินค้า</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('card');
                      setErrorMsg('');
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#9E2A55] bg-[#9E2A55]/5 text-[#9E2A55]'
                        : 'border-[#E5E0DA] bg-white text-[#524943] hover:border-[#C9C1B8]'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 mb-1.5" />
                    <div className="text-xs font-semibold">บัตรเครดิต / เดบิต</div>
                    <div className="text-[11px] opacity-80">Visa / Mastercard</div>
                  </button>
                </div>

                {paymentMethod === 'transfer' && (
                  <div className="mt-4 p-4 rounded-xl bg-[#FAF8F6] border border-[#E5E0DA] space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                      <div className="w-32 h-32 rounded-xl bg-white border border-[#E5E0DA] p-2.5 shrink-0 flex flex-col items-center justify-center">
                        <svg
                          viewBox="0 0 100 100"
                          className="w-full h-full text-[#1F1B18]"
                          aria-label="PromptPay QR Code"
                        >
                          <rect width="100" height="100" fill="#ffffff" />
                          <rect x="6" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                          <rect x="13" y="13" width="12" height="12" fill="currentColor" />
                          <rect x="68" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                          <rect x="75" y="13" width="12" height="12" fill="currentColor" />
                          <rect x="6" y="68" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="5" />
                          <rect x="13" y="75" width="12" height="12" fill="currentColor" />
                          <rect x="40" y="10" width="6" height="6" fill="currentColor" />
                          <rect x="52" y="10" width="6" height="6" fill="currentColor" />
                          <rect x="40" y="22" width="12" height="6" fill="currentColor" />
                          <rect x="10" y="40" width="12" height="6" fill="currentColor" />
                          <rect x="28" y="40" width="18" height="6" fill="currentColor" />
                          <rect x="52" y="40" width="10" height="12" fill="currentColor" />
                          <rect x="68" y="40" width="24" height="6" fill="currentColor" />
                          <rect x="40" y="54" width="6" height="16" fill="currentColor" />
                          <rect x="54" y="58" width="14" height="6" fill="currentColor" />
                          <rect x="74" y="52" width="18" height="12" fill="currentColor" />
                          <rect x="42" y="76" width="16" height="6" fill="currentColor" />
                          <rect x="64" y="72" width="12" height="18" fill="currentColor" />
                          <rect x="82" y="72" width="10" height="10" fill="currentColor" />
                          <rect x="82" y="86" width="10" height="6" fill="currentColor" />
                        </svg>
                      </div>
                      <div className="text-sm space-y-1 text-center sm:text-left">
                        <div className="text-xs font-semibold text-[#9E2A55]">
                          PromptPay / โอนเงินเข้าบัญชีธนาคาร
                        </div>
                        <p className="font-semibold text-[#1F1B18]">
                          ธนาคารกสิกรไทย (KBank)
                        </p>
                        <p className="font-mono text-base font-bold text-[#1F1B18] tabular-nums">
                          123-4-56789-0
                        </p>
                        <p className="text-xs text-[#524943]">
                          ชื่อบัญชี: บจก. อารยา เนเชอรัล โซป (ARAYA)
                        </p>
                        <p className="text-xs text-[#3F5E4D] font-medium pt-1 tabular-nums">
                          ยอดโอนที่ต้องชำระ: {formatBaht(grandTotal)}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E5E0DA]">
                      <label className="block text-xs font-semibold text-[#1F1B18] mb-2">
                        อัปโหลดสลิปโอนเงิน *
                      </label>
                      {!slipImage ? (
                        <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-[#C9C1B8] bg-white hover:border-[#9E2A55] transition-colors cursor-pointer">
                          <Upload className="w-5 h-5 text-[#9E2A55]" />
                          <span className="text-xs font-medium text-[#524943]">
                            คลิกเพื่อเลือกรูปภาพสลิปโอนเงิน (PNG / JPG)
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleSlipUpload}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E5E0DA]">
                          <img
                            src={slipImage}
                            alt="ตัวอย่างสลิปโอนเงิน"
                            className="w-16 h-20 object-cover rounded-lg border border-[#E5E0DA]"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-[#1F1B18] truncate">
                              {slipName || 'สลิปโอนเงินแนบแล้ว'}
                            </p>
                            <p className="text-xs text-[#3F5E4D] mt-0.5">
                              พร้อมแนบไปกับคำสั่งซื้อ
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSlipImage('');
                              setSlipName('');
                            }}
                            aria-label="ลบรูปสลิป"
                            className="p-2 text-[#6B625B] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="mt-4 p-4 rounded-xl bg-[#FAF8F6] border border-[#E5E0DA] text-sm text-[#433C37] space-y-1.5">
                    <p className="font-semibold text-[#1F1B18]">
                      บริการเก็บเงินปลายทาง (Cash on Delivery)
                    </p>
                    <p>
                      กรุณาเตรียมเงินสดจำนวน{' '}
                      <strong className="text-[#9E2A55] tabular-nums">
                        {formatBaht(grandTotal)}
                      </strong>{' '}
                      เพื่อชำระกับพนักงานจัดส่งเมื่อได้รับสินค้าถึงหน้าบ้าน
                    </p>
                    <p className="text-xs text-[#6B625B]">
                      ระยะเวลาจัดส่งโดยประมาณ 1–3 วันทำการ (ไม่มีค่าธรรมเนียมบวกเพิ่ม)
                    </p>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="mt-4 p-4 rounded-xl bg-[#FAF8F6] border border-[#E5E0DA] space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#524943] mb-1">
                        หมายเลขบัตร (16 หลัก) *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => handleCardNumberChange(e.target.value)}
                        placeholder="4532 8810 0023 4419"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E5E0DA] bg-white text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E2A55]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#524943] mb-1">
                          วันหมดอายุ (MM/YY) *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardExpiry}
                          onChange={(e) => handleExpiryChange(e.target.value)}
                          placeholder="08/28"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5E0DA] bg-white text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E2A55]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#524943] mb-1">
                          รหัส CVV *
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) =>
                            setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          placeholder="123"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5E0DA] bg-white text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E2A55]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#524943] mb-1">
                        ชื่อผู้ถือบัตร *
                      </label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="ARAYA JAIDEE"
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E5E0DA] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#9E2A55]"
                      />
                    </div>
                  </div>
                )}
              </section>
            </div>

            <div className="lg:col-span-2">
              <div className="p-5 rounded-xl bg-[#FAF8F6] border border-[#E5E0DA] sticky top-0">
                <h3 className="font-display text-sm font-bold text-[#1F1B18] pb-3 border-b border-[#E5E0DA]">
                  สรุปรายการสั่งซื้อ ({totalBars} ก้อน)
                </h3>
                <div className="py-3 space-y-2.5 max-h-56 overflow-y-auto text-sm">
                  {resolvedItems.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-start justify-between gap-2"
                    >
                      <span className="text-[#433C37] leading-snug">
                        {product.name}{' '}
                        <span className="text-xs text-[#6B625B] tabular-nums">
                          x{quantity}
                        </span>
                      </span>
                      <span className="tabular-nums font-medium text-[#1F1B18] shrink-0">
                        {formatBaht(product.price * quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E5E0DA] space-y-2 text-sm">
                  <div className="flex justify-between text-[#524943]">
                    <span>ค่าสินค้า</span>
                    <span className="tabular-nums">{formatBaht(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#524943]">
                    <span>ค่าจัดส่ง</span>
                    <span className="tabular-nums">
                      {shippingFee === 0 ? 'ฟรี' : formatBaht(shippingFee)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E5E0DA] flex justify-between items-baseline">
                    <span className="font-display font-bold text-[#1F1B18]">
                      ยอดรวมสุทธิ
                    </span>
                    <span className="font-display text-xl font-bold text-[#9E2A55] tabular-nums">
                      {formatBaht(grandTotal)}
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="mt-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-5 w-full py-3 px-5 rounded-lg bg-[#9E2A55] text-white text-sm font-semibold hover:bg-[#842146] transition-colors cursor-pointer"
                >
                  ยืนยันคำสั่งซื้อ ({formatBaht(grandTotal)})
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
