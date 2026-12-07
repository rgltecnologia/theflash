export type CategoryId = 'all' | 'gas' | 'water' | 'combo';

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  note: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  unitSpec: string;
  description: string;
  image?: string;
  fallbackIcon: 'flame' | 'droplet' | 'package' | 'shield';
  variants: ProductVariant[];
  featuredTag?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  price: number;
  quantity: number;
  image?: string;
  fallbackIcon: Product['fallbackIcon'];
}

export interface DeliveryAddress {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
}

export type PaymentMethod = 'pix' | 'card_delivery' | 'cash';

export type OrderStatus = 'confirmed' | 'preparing' | 'on_route' | 'delivered';

export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  changeFor?: string;
  status: OrderStatus;
  etaMinutes: number;
  driverName: string;
}
