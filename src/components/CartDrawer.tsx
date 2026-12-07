import { useState } from 'react';
import {
  Banknote,
  Check,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatBRL,
  FREE_DELIVERY_THRESHOLD,
  PIX_DISCOUNT_RATE,
  STANDARD_DELIVERY_FEE,
} from '../data/catalog';
import { CartItem, DeliveryAddress, PaymentMethod } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  address: DeliveryAddress;
  onAddressChange: (address: DeliveryAddress) => void;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onPlaceOrder: (paymentMethod: PaymentMethod, changeFor?: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  address,
  onAddressChange,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [changeFor, setChangeFor] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0;
  const deliveryFee = qualifiesFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const discount = paymentMethod === 'pix' ? subtotal * PIX_DISCOUNT_RATE : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);
  const missingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!address.street.trim() || !address.number.trim() || !address.neighborhood.trim()) {
      setErrorMessage('Preencha rua, número e bairro para concluir a entrega.');
      return;
    }

    setErrorMessage('');
    onPlaceOrder(paymentMethod, paymentMethod === 'cash' ? changeFor.trim() : undefined);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-slate-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sacola e finalização de pedido"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-lg max-h-[92vh] sm:max-h-full bg-white rounded-t-3xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden">
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 mb-1 shrink-0" />

        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Sua Sacola</h2>
            <p className="text-xs text-slate-500">
              {items.length === 0
                ? 'Nenhum item selecionado'
                : `${items.reduce((acc, i) => acc + i.quantity, 0)} ${
                    items.reduce((acc, i) => acc + i.quantity, 0) === 1 ? 'item' : 'itens'
                  } · Entrega em 20–30 min`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar sacola"
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <ShoppingBag className="w-7 h-7 text-slate-400" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900 mb-1">
              Sua sacola está vazia
            </h3>
            <p className="text-sm text-slate-500 max-w-xs mb-6">
              Adicione um botijão P13, galão de água mineral 20L ou um combo para iniciar seu pedido.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-sky-800 transition-colors"
            >
              Ver Catálogo
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
              {!qualifiesFreeDelivery ? (
                <div className="px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-900">
                  Faltam <strong className="tabular-nums">{formatBRL(missingForFree)}</strong> para
                  ganhar <strong>entrega grátis</strong>.
                </div>
              ) : (
                <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-900 flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Você ganhou entrega grátis neste pedido.</span>
                </div>
              )}

              <section aria-label="Itens da sacola" className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="py-3.5 first:pt-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{item.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{item.variantLabel}</p>
                      <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1">
                        {formatBRL(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="inline-flex items-center bg-slate-100 rounded-xl p-0.5">
                        <button
                          type="button"
                          aria-label={`Diminuir ${item.name}`}
                          onClick={() => onUpdateQuantity(item.productId, item.variantId, -1)}
                          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-white text-slate-700 flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar ${item.name}`}
                          onClick={() => onUpdateQuantity(item.productId, item.variantId, 1)}
                          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-white text-slate-700 flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remover ${item.name}`}
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        className="min-w-[36px] min-h-[36px] rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              <section aria-label="Endereço de entrega" className="pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-sky-800" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Endereço de Entrega
                  </h3>
                </div>

                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-5">
                    <label className="block text-xs font-medium text-slate-600 mb-1">CEP</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="01310-100"
                      value={address.cep}
                      onChange={(e) => onAddressChange({ ...address, cep: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-700"
                    />
                  </div>
                  <div className="col-span-7">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Bairro *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Bela Vista"
                      value={address.neighborhood}
                      onChange={(e) =>
                        onAddressChange({ ...address, neighborhood: e.target.value })
                      }
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-700"
                    />
                  </div>
                  <div className="col-span-8">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Rua / Avenida *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Av. Paulista"
                      value={address.street}
                      onChange={(e) => onAddressChange({ ...address, street: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-700"
                    />
                  </div>
                  <div className="col-span-4">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Número *</label>
                    <input
                      type="text"
                      required
                      placeholder="1000"
                      value={address.number}
                      onChange={(e) => onAddressChange({ ...address, number: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-700"
                    />
                  </div>
                  <div className="col-span-12">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Complemento / Bloco / Apto
                    </label>
                    <input
                      type="text"
                      placeholder="Apto 42, Bloco B (opcional)"
                      value={address.complement}
                      onChange={(e) => onAddressChange({ ...address, complement: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-700"
                    />
                  </div>
                </div>
              </section>

              <section aria-label="Forma de pagamento" className="pt-4 border-t border-slate-200">
                <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">
                  Forma de Pagamento
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pix')}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                      paymentMethod === 'pix'
                        ? 'border-sky-700 bg-sky-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm font-medium">
                      <QrCode className="w-4 h-4 text-sky-800 shrink-0" aria-hidden="true" />
                      <span>Pix na entrega ou antecipado</span>
                    </span>
                    <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                      5% off
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card_delivery')}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                      paymentMethod === 'card_delivery'
                        ? 'border-sky-700 bg-sky-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm font-medium">
                      <CreditCard className="w-4 h-4 text-sky-800 shrink-0" aria-hidden="true" />
                      <span>Cartão (Crédito / Débito na maquininha)</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-sky-700 bg-sky-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm font-medium">
                      <Banknote className="w-4 h-4 text-sky-800 shrink-0" aria-hidden="true" />
                      <span>Dinheiro na entrega</span>
                    </span>
                  </button>
                </div>

                {paymentMethod === 'cash' && (
                  <div className="mt-3">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Troco para quanto? (deixe em branco se não precisar)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: R$ 150,00"
                      value={changeFor}
                      onChange={(e) => setChangeFor(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-700"
                    />
                  </div>
                )}
              </section>

              {errorMessage && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 px-3 py-2 rounded-lg">
                  {errorMessage}
                </p>
              )}
            </div>

            <div className="p-5 bg-slate-50 border-t border-slate-200 shrink-0 pb-safe">
              <div className="space-y-1.5 text-sm mb-4">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatBRL(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Taxa de entrega</span>
                  <span className="tabular-nums">
                    {deliveryFee === 0 ? 'Grátis' : formatBRL(deliveryFee)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Desconto Pix (5%)</span>
                    <span className="tabular-nums">-{formatBRL(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total a pagar</span>
                  <span className="tabular-nums">{formatBRL(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-sky-800 hover:bg-sky-900 active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center shadow-sm transition-all"
              >
                Confirmar Pedido · {formatBRL(total)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
