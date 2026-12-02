'use client';

import React from 'react';
import { useCart } from '@/src/context/CartContext';
import { getFinalPrice } from '@/src/lib/supabase';
import { X, Trash2, Plus, Minus, ShoppingBag, MessageCircle } from 'lucide-react';

export default function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    checkoutWhatsApp,
  } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Fondo oscuro difuminado */}
      <div
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 bg-espresso-dark/60 backdrop-blur-xs transition-opacity"
      />

      {/* Cajón lateral del carrito */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
        {/* Cabecera */}
        <div className="p-6 border-b border-sand-badge flex items-center justify-between bg-cream-light/50">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-espresso-dark" />
            <h2 className="font-serif text-xl font-bold text-espresso-dark">
              Tu Carrito ({totalItems})
            </h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar carrito"
            className="p-2 rounded-full hover:bg-sand-badge/60 text-espresso-dark transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-cream-light flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-brand-bronze" />
              </div>
              <p className="font-serif text-lg font-bold text-espresso-dark mb-1">
                Tu carrito está vacío
              </p>
              <p className="text-xs text-text-muted max-w-xs mb-6">
                Explora nuestros calzados, prendas y accesorios oficiales para agregar productos.
              </p>
              <button
                onClick={() => setIsOpen(false)}
                className="bg-espresso-dark text-cream-light text-xs font-semibold px-6 py-3 rounded-xl cursor-pointer"
              >
                Explorar Catálogo
              </button>
            </div>
          ) : (
            items.map((item) => {
              const finalPrice = getFinalPrice(item.product);
              const discount = item.product.discount_percent ?? 0;

              return (
                <div
                  key={`${item.product.id}-${item.size}`}
                  className="flex gap-4 bg-card-surface p-3 rounded-2xl items-center border border-sand-badge/40"
                >
                  <img
                    src={item.product.image_url}
                    alt={item.product.name}
                    className="w-20 h-20 object-contain bg-white rounded-xl p-2 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm text-espresso-dark truncate">
                        {item.product.name}
                      </h4>
                      <button
                        onClick={() => removeFromCart(item.product.id, item.size)}
                        aria-label="Eliminar artículo"
                        className="text-text-muted hover:text-red-600 transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-text-muted mt-0.5">
                      {item.product.brand} • Talla:{' '}
                      <strong className="text-espresso-dark">{item.size}</strong>
                    </p>

                    <div className="flex items-baseline gap-2 mt-1">
                      <p className="font-bold text-sm text-brand-bronze">
                        Gs. {(finalPrice * item.quantity).toLocaleString('es-PY')}
                      </p>
                      {discount > 0 && (
                        <span className="text-[11px] text-text-muted line-through">
                          Gs. {(item.product.price * item.quantity).toLocaleString('es-PY')}
                        </span>
                      )}
                    </div>

                    {/* Controles de cantidad */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="inline-flex items-center bg-white border border-sand-badge rounded-lg p-0.5">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, -1)}
                          className="w-6 h-6 flex items-center justify-center hover:bg-cream-light rounded-md text-espresso-dark cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, 1)}
                          className="w-6 h-6 flex items-center justify-center hover:bg-cream-light rounded-md text-espresso-dark cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer con Total y Botón de WhatsApp */}
        {items.length > 0 && (
          <div className="p-6 border-t border-sand-badge bg-cream-light/40 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-muted font-medium">Total estimado</span>
              <span className="font-serif text-2xl font-bold text-espresso-dark">
                Gs. {totalPrice.toLocaleString('es-PY')}
              </span>
            </div>

            <button
              onClick={() => checkoutWhatsApp()}
              className="w-full inline-flex items-center justify-center gap-2 bg-brand-bronze hover:bg-brand-bronze-dark text-white font-bold text-sm py-3.5 rounded-xl transition cursor-pointer shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              Finalizar Pedido por WhatsApp
            </button>

            <button
              onClick={clearCart}
              className="w-full text-center text-xs text-text-muted hover:text-espresso-dark transition cursor-pointer"
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}