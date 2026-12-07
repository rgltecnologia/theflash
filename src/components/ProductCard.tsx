import { useState } from 'react';
import { Droplet, Flame, Minus, Package, Plus, ShieldCheck } from 'lucide-react';
import { formatBRL } from '../data/catalog';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  cartQuantities: Record<string, number>;
  onAddToCart: (product: Product, variantId: string) => void;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
}

function ProductFallbackGraphic({ icon, title }: { icon: Product['fallbackIcon']; title: string }) {
  const IconComp =
    icon === 'flame'
      ? Flame
      : icon === 'droplet'
        ? Droplet
        : icon === 'shield'
          ? ShieldCheck
          : Package;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-sky-50 text-slate-700 p-6">
      <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-sm">
        <IconComp className="w-7 h-7 text-sky-800" aria-hidden="true" />
      </div>
      <span className="text-xs font-medium text-slate-500 text-center max-w-[180px]">{title}</span>
    </div>
  );
}

export function ProductCard({
  product,
  cartQuantities,
  onAddToCart,
  onUpdateQuantity,
}: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [imageError, setImageError] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const qtyKey = `${product.id}:${selectedVariant.id}`;
  const currentQty = cartQuantities[qtyKey] || 0;

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-slate-200/90 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
        {product.image && !imageError ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <ProductFallbackGraphic icon={product.fallbackIcon} title={product.name} />
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
          <span className="font-medium text-sky-800">{product.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{product.unitSpec}</span>
          {product.featuredTag && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 font-medium">{product.featuredTag}</span>
            </>
          )}
        </div>

        <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug mb-1.5">
          {product.name}
        </h3>

        <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-2">
          {product.description}
        </p>

        {product.variants.length > 1 && (
          <div className="mb-3">
            <div
              role="radiogroup"
              aria-label={`Opções para ${product.name}`}
              className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl"
            >
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap truncate ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">{selectedVariant.note}</p>
          </div>
        )}

        {product.variants.length === 1 && (
          <p className="text-xs text-slate-500 mb-4">{selectedVariant.note}</p>
        )}

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="block text-xs text-slate-500">Valor unitário</span>
            <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
              {formatBRL(selectedVariant.price)}
            </span>
          </div>

          {currentQty === 0 ? (
            <button
              type="button"
              onClick={() => onAddToCart(product, selectedVariant.id)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-sky-800 active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Adicionar</span>
            </button>
          ) : (
            <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 gap-1">
              <button
                type="button"
                aria-label={`Diminuir quantidade de ${product.name}`}
                onClick={() => onUpdateQuantity(product.id, selectedVariant.id, -1)}
                className="min-w-[40px] min-h-[40px] rounded-lg bg-white hover:bg-slate-50 text-slate-800 flex items-center justify-center shadow-sm transition-colors"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="w-8 text-center text-sm font-bold text-slate-900 tabular-nums">
                {currentQty}
              </span>
              <button
                type="button"
                aria-label={`Aumentar quantidade de ${product.name}`}
                onClick={() => onUpdateQuantity(product.id, selectedVariant.id, 1)}
                className="min-w-[40px] min-h-[40px] rounded-lg bg-sky-800 hover:bg-sky-900 text-white flex items-center justify-center shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
