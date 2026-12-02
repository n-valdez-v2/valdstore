'use client';

import React, { useState } from 'react';
import { Product, getFinalPrice } from '@/src/lib/supabase';
import { useCart } from '@/src/context/CartContext';
import { Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onSelect?: (product: Product) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  const { addToCart, checkoutWhatsApp } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || '40');

  const isOutOfStock = (product.stock ?? 1) <= 0;
  const isLowStock = (product.stock ?? 10) > 0 && (product.stock ?? 10) <= 3;
  const discount = product.discount_percent ?? 0;
  const hasDiscount = discount > 0;
  const finalPrice = getFinalPrice(product);

  return (
    <div className="flex flex-col group">
      {/* Contenedor de Imagen clicable */}
      <div
        onClick={() => onSelect?.(product)}
        className="relative bg-card-surface rounded-2xl aspect-square flex items-center justify-center p-6 overflow-hidden mb-4 cursor-pointer"
      >
        <img
          src={product.image_url}
          alt={product.name}
          className={`object-contain w-full h-full transition-transform duration-300 ${
            isOutOfStock ? 'opacity-45 grayscale' : 'group-hover:scale-105'
          }`}
        />
        <span className="absolute top-3 left-3 bg-white/95 text-espresso-dark text-xs font-bold px-3 py-1 rounded-full">
          {product.brand}
        </span>

        {/* Badges superiores derechos (Agotado / Descuento / Últimas unidades) */}
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
          {isOutOfStock ? (
            <span className="bg-red-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
              Agotado
            </span>
          ) : (
            <>
              {hasDiscount && (
                <span className="bg-brand-bronze text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-xs">
                  -{discount}% OFF
                </span>
              )}
              {isLowStock && (
                <span className="bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                  ¡Quedan {product.stock}!
                </span>
              )}
            </>
          )}
        </div>

        {/* Pill flotante "Ver detalle" */}
        <div className="absolute bottom-3 inset-x-3 flex justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <span className="inline-flex items-center gap-1.5 bg-espresso-dark/90 backdrop-blur-xs text-cream-light text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-md">
            <Eye className="w-3.5 h-3.5" /> Ver detalle
          </span>
        </div>
      </div>

      {/* Precio (con o sin descuento) y Disciplina • Categoría */}
      <div className="flex items-start justify-between mb-1.5 gap-2">
        <div>
          <span className="text-xl font-bold text-espresso-dark block leading-tight">
            Gs. {finalPrice.toLocaleString('es-PY')}
          </span>
          {hasDiscount && (
            <span className="text-xs text-text-muted line-through">
              Gs. {product.price.toLocaleString('es-PY')}
            </span>
          )}
        </div>
        <span className="text-[11px] bg-sand-badge/75 text-espresso-dark px-2.5 py-0.5 rounded-full font-medium shrink-0">
          {product.sport ? `${product.sport} • ${product.category}` : product.category}
        </span>
      </div>

      {/* Título clicable */}
      <h3
        onClick={() => onSelect?.(product)}
        className="font-semibold text-espresso-dark hover:text-brand-bronze transition text-base mb-1 cursor-pointer"
      >
        {product.name}
      </h3>
      <p className="text-xs text-text-muted line-clamp-2 mb-3 leading-relaxed">
        {product.description}
      </p>

      {/* Selector rápido de tallas */}
      {product.sizes && product.sizes.length > 0 && (
        <div className="flex gap-1.5 mb-3.5 flex-wrap">
          {product.sizes.map((size) => (
            <button
              key={size}
              disabled={isOutOfStock}
              onClick={() => setSelectedSize(size)}
              className={`text-xs px-2.5 py-1 rounded-lg border transition cursor-pointer disabled:opacity-40 ${
                selectedSize === size
                  ? 'border-espresso-dark bg-espresso-dark text-cream-light font-semibold'
                  : 'border-sand-badge text-text-muted hover:border-espresso-dark hover:text-espresso-dark'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      )}

      {/* Botones de Acción */}
      <div className="grid grid-cols-2 gap-2.5 mt-auto">
        <button
          disabled={isOutOfStock}
          onClick={() => addToCart(product, selectedSize)}
          className="bg-cream-light hover:bg-sand-badge disabled:opacity-50 text-espresso-dark font-medium text-sm py-2.5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
        >
          {isOutOfStock ? 'Sin Stock' : 'Agregar'}
        </button>
        <button
          disabled={isOutOfStock}
          onClick={() => checkoutWhatsApp({ product, size: selectedSize })}
          className="bg-brand-bronze hover:bg-brand-bronze-dark disabled:opacity-50 text-white font-medium text-sm py-2.5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
        >
          Comprar Ya
        </button>
      </div>
    </div>
  );
}