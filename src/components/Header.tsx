import { ShoppingBag } from 'lucide-react';
import { formatBRL } from '../data/catalog';

interface HeaderProps {
  activeSection: 'catalog' | 'orders';
  onNavigate: (section: 'catalog' | 'orders') => void;
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
}

export function Header({
  activeSection,
  onNavigate,
  cartCount,
  cartSubtotal,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 pt-safe">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 rounded-md px-1 -ml-1"
        >
          ChamaFonte
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => {
              onNavigate('catalog');
              document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 py-1 ${
              activeSection === 'catalog' ? 'text-slate-900 underline underline-offset-4 decoration-sky-700 decoration-2' : ''
            }`}
          >
            Catálogo
          </button>
          <a
            href="#entrega"
            onClick={() => onNavigate('catalog')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 py-1"
          >
            Entrega
          </a>
          <a
            href="#seguranca"
            onClick={() => onNavigate('catalog')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 py-1"
          >
            Segurança
          </a>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 py-1 ${
              activeSection === 'orders' ? 'text-slate-900 underline underline-offset-4 decoration-sky-700 decoration-2' : ''
            }`}
          >
            Pedidos
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-800 hover:bg-sky-900 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Sacola{cartCount > 0 ? ` (${cartCount}) · ${formatBRL(cartSubtotal)}` : ''}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
