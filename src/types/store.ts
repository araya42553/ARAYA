export type PaymentMethod = 'transfer' | 'cod' | 'card';

export type OrderStatus =
  | 'รอตรวจสอบ'
  | 'กำลังจัดส่ง'
  | 'จัดส่งสำเร็จ'
  | 'ยกเลิกคำสั่งซื้อ';

export interface Product {
  id: string;
  name: string;
  englishName: string;
  category: string;
  price: number;
  weight: string;
  image: string;
  description: string;
  ingredients: string[];
  benefits: string[];
  inStock: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  address: string;
  postalCode: string;
  note?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: CustomerInfo;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
  totalBars: number;
  paymentMethod: PaymentMethod;
  slipImage?: string;
  cardLast4?: string;
  status: OrderStatus;
}
