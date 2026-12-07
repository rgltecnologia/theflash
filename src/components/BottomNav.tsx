import { ClipboardList, Flame, ShoppingBag } from 'lucide-react';

interface BottomNavProps {
  activeSection: 'catalog' | 'orders';
  onNavigate: (section: 'catalog' | 'orders') => void;
  cartCount: number;
  activeOrdersCount: number;
  onOpenCart: () => void;
}

export function BottomNav({
  activeSection,
  onNavigate,
  cartCount,
  activeOrdersCount,
  onOpenCart,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal móvel"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-3 h-14 items-center">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
            activeSection === 'catalog' ? 'text-sky-800 font-semibold' : 'text-slate-500'
          }`}
        >
          <Flame className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-none">Catálogo</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
            activeSection === 'orders' ? 'text-sky-800 font-semibold' : 'text-slate-500'
          }`}
        >
          <ClipboardList className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-none">
            Pedidos{activeOrdersCount > 0 ? ` (${activeOrdersCount})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-700 hover:text-sky-800 transition-colors"
        >
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-none font-medium">
            Sacola{cartCount > 0 ? ` (${cartCount})` : ''}
          </span>
        </button>
      </div>
    </nav>
  );
}
