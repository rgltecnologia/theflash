import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Droplets,
  Flame,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { CartDrawer } from './components/CartDrawer';
import { Header } from './components/Header';
import { OrdersView } from './components/OrdersView';
import { ProductCard } from './components/ProductCard';
import {
  formatBRL,
  FREE_DELIVERY_THRESHOLD,
  HERO_IMAGE,
  PIX_DISCOUNT_RATE,
  PRODUCTS,
  STANDARD_DELIVERY_FEE,
} from './data/catalog';
import {
  CartItem,
  CategoryId,
  DeliveryAddress,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from './types';

const STORAGE_CART_KEY = 'chamafonte_cart_v1';
const STORAGE_ORDERS_KEY = 'chamafonte_orders_v1';
const STORAGE_ADDRESS_KEY = 'chamafonte_address_v1';

const DEFAULT_ADDRESS: DeliveryAddress = {
  cep: '01310-100',
  street: 'Av. Paulista',
  number: '1420',
  complement: 'Apto 51',
  neighborhood: 'Bela Vista',
};

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'Todos os produtos' },
  { id: 'gas', label: 'Gás GLP' },
  { id: 'water', label: 'Água Mineral' },
  { id: 'combo', label: 'Combos e Acessórios' },
];

const DRIVERS = ['Carlos Eduardo', 'Marcos Vinícius', 'Rodrigo Silva', 'Rafael Santos'];

export default function App() {
  const [activeSection, setActiveSection] = useState<'catalog' | 'orders'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [address, setAddress] = useState<DeliveryAddress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ADDRESS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_ADDRESS;
    } catch {
      return DEFAULT_ADDRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ADDRESS_KEY, JSON.stringify(address));
    } catch {
      // Ignore storage quota errors
    }
  }, [address]);

  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) {
      map[`${item.productId}:${item.variantId}`] = item.quantity;
    }
    return map;
  }, [cart]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const activeOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'delivered').length,
    [orders],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleAddToCart = (product: Product, variantId: string) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.variantId === variant.id,
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.variantId === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          variantLabel: variant.label,
          price: variant.price,
          quantity: 1,
          image: product.image,
          fallbackIcon: product.fallbackIcon,
        },
      ];
    });
  };

  const handleUpdateQuantity = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId)),
    );
  };

  const handlePlaceOrder = (paymentMethod: PaymentMethod, changeFor?: string) => {
    if (cart.length === 0) return;

    const subtotal = cartSubtotal;
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    const discount = paymentMethod === 'pix' ? subtotal * PIX_DISCOUNT_RATE : 0;
    const total = Math.max(0, subtotal + deliveryFee - discount);

    const newOrder: Order = {
      id: `${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      items: [...cart],
      subtotal,
      deliveryFee,
      discount,
      total,
      address: { ...address },
      paymentMethod,
      changeFor,
      status: 'confirmed',
      etaMinutes: 25,
      driverName: DRIVERS[Math.floor(Math.random() * DRIVERS.length)],
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    setActiveSection('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    const sequence: OrderStatus[] = ['confirmed', 'preparing', 'on_route', 'delivered'];
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = sequence.indexOf(order.status);
        const nextStatus = sequence[Math.min(idx + 1, sequence.length - 1)];
        return {
          ...order,
          status: nextStatus,
          etaMinutes: nextStatus === 'on_route' ? 10 : nextStatus === 'delivered' ? 0 : 18,
        };
      }),
    );
  };

  const handleRepeatOrder = (order: Order) => {
    setCart(order.items.map((item) => ({ ...item })));
    setAddress({ ...order.address });
    setIsCartOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-20 md:pb-0">
      <Header
        activeSection={activeSection}
        onNavigate={(section) => {
          setActiveSection(section);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {activeSection === 'orders' ? (
          <OrdersView
            orders={orders}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onRepeatOrder={handleRepeatOrder}
            onGoToCatalog={() => setActiveSection('catalog')}
          />
        ) : (
          <>
            <section className="bg-white border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center">
                    <p className="text-xs sm:text-sm font-semibold text-sky-800 mb-3">
                      Distribuição direta · Atendimento das 07h às 22h
                    </p>

                    <h1
                      className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12] mb-4"
                      style={{ textWrap: 'balance' }}
                    >
                      Gás de cozinha e água mineral em até 25 minutos na sua porta.
                    </h1>

                    <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-6">
                      Peça botijão P13, cilindro P45 ou galão 20L sem precisar de aplicativo pesado.
                      Lacre conferido na entrega, com Pix ou cartão na maquininha.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mb-6">
                      <a
                        href="#catalogo"
                        className="min-h-[48px] px-6 py-3 rounded-xl bg-sky-800 hover:bg-sky-900 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors shadow-sm"
                      >
                        Pedir Gás ou Água
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          const p13 = PRODUCTS[0];
                          handleAddToCart(p13, p13.variants[0].id);
                          setIsCartOpen(true);
                        }}
                        className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center transition-colors"
                      >
                        Pedido rápido P13 · {formatBRL(PRODUCTS[0].variants[0].price)}
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-slate-600 pt-4 border-t border-slate-100">
                      <MapPin className="w-4 h-4 text-sky-800 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Entregando em{' '}
                        <strong className="text-slate-900">
                          {address.street}, {address.number} — {address.neighborhood}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsCartOpen(true)}
                        className="text-sky-800 font-semibold hover:underline whitespace-nowrap shrink-0 ml-1"
                      >
                        Alterar
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="h-full min-h-[240px] sm:min-h-[320px] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200">
                      <img
                        src={HERO_IMAGE}
                        alt="Botijão de gás P13 e galão de água mineral 20 litros lado a lado"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-100">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <Clock className="w-5 h-5 text-sky-800 mb-2" aria-hidden="true" />
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      Entrega em 20–30 min
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Frota própria com saída imediata por bairro.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <Flame className="w-5 h-5 text-amber-700 mb-2" aria-hidden="true" />
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      Lacre certificado ANP
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Botijões pesados e testados contra vazamento.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <Droplets className="w-5 h-5 text-sky-700 mb-2" aria-hidden="true" />
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      Água com laudo diário
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Galões higienizados e dentro da validade legal.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <Truck className="w-5 h-5 text-slate-800 mb-2" aria-hidden="true" />
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      Frete grátis acima de {formatBRL(FREE_DELIVERY_THRESHOLD)}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Pix com 5% de desconto ou cartão na porta.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section id="catalogo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    Catálogo de Entrega
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 mt-1">
                    Selecione entre troca de vasilhame ou compra completa com casco novo.
                  </p>
                </div>

                <div className="relative w-full md:w-72">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar gás P13, água 20L..."
                    aria-label="Buscar produto no catálogo"
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-700"
                  />
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Filtrar categoria"
                className="flex items-center gap-2 overflow-x-auto pb-2 mb-6"
              >
                {CATEGORIES.map((category) => {
                  const active = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                  <p className="text-base font-medium text-slate-900 mb-1">
                    Nenhum produto encontrado para &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="text-sm text-slate-500 mb-4">
                    Limpe a busca ou troque o filtro de categoria.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold"
                  >
                    Mostrar todos
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      cartQuantities={cartQuantities}
                      onAddToCart={handleAddToCart}
                      onUpdateQuantity={handleUpdateQuantity}
                    />
                  ))}
                </div>
              )}
            </section>

            <section
              id="entrega"
              className="bg-white border-t border-slate-200 py-12 sm:py-16"
            >
              <div
                id="seguranca"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <h2 className="font-display text-xl font-bold text-slate-900 mb-3">
                    Como funciona a troca de vasilhame
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                    Para pedidos na modalidade <strong>Troca (Refil)</strong>, basta entregar seu
                    botijão ou galão vazio ao motorista no portão. Para galões de água 20L, aceitamos
                    vasilhames retornáveis dentro do prazo de validade de 3 anos gravado no fundo.
                  </p>
                  <p className="text-xs text-slate-500">
                    Não possui vasilhame? Selecione a opção &ldquo;Com Casco Novo&rdquo; direto no
                    cartão do produto.
                  </p>
                </div>

                <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldCheck className="w-5 h-5 text-sky-800" aria-hidden="true" />
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Instalação segura e conferência
                    </h2>
                  </div>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                    Nossos entregadores levam o botijão até a cozinha quando autorizado e conferem o
                    lacre intacto e a vedação da válvula na hora.
                  </p>
                  <p className="text-xs text-slate-500">
                    Atendimento diário · Suporte rápido para condomínios, comércios e residências.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span className="font-medium text-slate-700">
            ChamaFonte Delivery · Distribuidora Autorizada GLP e Água Mineral
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveSection('catalog')}
              className="hover:text-slate-900 transition-colors"
            >
              Catálogo
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('orders')}
              className="hover:text-slate-900 transition-colors"
            >
              Acompanhar Pedidos
            </button>
          </div>
        </div>
      </footer>

      <BottomNav
        activeSection={activeSection}
        onNavigate={(section) => {
          setActiveSection(section);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartCount}
        activeOrdersCount={activeOrdersCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        address={address}
        onAddressChange={setAddress}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
