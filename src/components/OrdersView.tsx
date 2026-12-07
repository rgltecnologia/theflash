import { CheckCircle2, Clock, MapPin, PackageCheck, RotateCcw, Truck } from 'lucide-react';
import { formatBRL } from '../data/catalog';
import { Order, OrderStatus } from '../types';

interface OrdersViewProps {
  orders: Order[];
  onAdvanceOrderStatus: (orderId: string) => void;
  onRepeatOrder: (order: Order) => void;
  onGoToCatalog: () => void;
}

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'confirmed', label: 'Confirmado' },
  { key: 'preparing', label: 'Separando' },
  { key: 'on_route', label: 'A caminho' },
  { key: 'delivered', label: 'Entregue' },
];

const PAYMENT_LABELS: Record<Order['paymentMethod'], string> = {
  pix: 'Pix (5% desconto)',
  card_delivery: 'Cartão na entrega',
  cash: 'Dinheiro na entrega',
};

export function OrdersView({
  orders,
  onAdvanceOrderStatus,
  onRepeatOrder,
  onGoToCatalog,
}: OrdersViewProps) {
  if (orders.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Truck className="w-6 h-6 text-slate-500" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Nenhum pedido realizado ainda
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto mb-6">
            Quando você finalizar um pedido de gás GLP ou água mineral, poderá acompanhar cada etapa
            da entrega aqui.
          </p>
          <button
            type="button"
            onClick={onGoToCatalog}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-sky-800 hover:bg-sky-900 text-white text-sm font-semibold transition-colors"
          >
            Escolher produtos
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Seus Pedidos
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Acompanhe o status da entrega ou repita um pedido anterior em um toque.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToCatalog}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors"
        >
          Novo pedido
        </button>
      </div>

      <div className="space-y-5">
        {orders.map((order) => {
          const currentIndex = STEPS.findIndex((s) => s.key === order.status);
          const isDelivered = order.status === 'delivered';

          return (
            <article
              key={order.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-800">#{order.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(order.createdAt).toLocaleString('pt-BR')}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
                    {isDelivered ? (
                      <>
                        <PackageCheck className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                        <span>Pedido entregue</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-5 h-5 text-sky-800" aria-hidden="true" />
                        <span>Previsão: {order.etaMinutes} min · Entregador {order.driverName}</span>
                      </>
                    )}
                  </h2>
                </div>

                <div className="text-right">
                  <span className="block text-xs text-slate-500">Total</span>
                  <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    {formatBRL(order.total)}
                  </span>
                </div>
              </div>

              <div>
                <div className="grid grid-cols-4 gap-2">
                  {STEPS.map((step, index) => {
                    const completed = index <= currentIndex;
                    return (
                      <div key={step.key} className="space-y-2">
                        <div
                          className={`h-1.5 rounded-full transition-colors ${
                            completed ? (isDelivered ? 'bg-emerald-600' : 'bg-sky-700') : 'bg-slate-200'
                          }`}
                        />
                        <div className="flex items-center gap-1 text-xs">
                          {completed && (
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isDelivered ? 'text-emerald-700' : 'text-sky-800'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`truncate ${
                              completed ? 'font-semibold text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-500">Itens do pedido</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.productId}-${item.variantId}`}
                        className="flex justify-between gap-3"
                      >
                        <span className="truncate">
                          <strong className="tabular-nums">{item.quantity}x</strong> {item.name} (
                          {item.variantLabel})
                        </span>
                        <span className="tabular-nums font-medium shrink-0">
                          {formatBRL(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 text-sm text-slate-600">
                  <h3 className="text-xs font-semibold text-slate-500">Entrega e pagamento</h3>
                  <p className="flex items-start gap-1.5 text-slate-800">
                    <MapPin className="w-4 h-4 text-sky-800 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {order.address.street}, {order.address.number}
                      {order.address.complement ? ` — ${order.address.complement}` : ''} ·{' '}
                      {order.address.neighborhood}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Pagamento: {PAYMENT_LABELS[order.paymentMethod]}
                    {order.changeFor ? ` (troco para ${order.changeFor})` : ''}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                {!isDelivered ? (
                  <button
                    type="button"
                    onClick={() => onAdvanceOrderStatus(order.id)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    Atualizar etapa da entrega
                  </button>
                ) : (
                  <span className="text-xs text-emerald-800 font-medium">
                    Entrega concluída com conferência do lacre
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onRepeatOrder(order)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-sky-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Repetir pedido</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
