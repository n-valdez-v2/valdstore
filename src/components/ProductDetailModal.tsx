'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, getFinalPrice } from '@/src/lib/supabase';
import { useCart } from '@/src/context/CartContext';
import {
  X,
  ShoppingBag,
  MessageCircle,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Minus,
  Plus,
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { addToCart, checkoutWhatsApp } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || 'Único');
      setQuantity(1);
    }
  }, [product]);

  // Cerrar con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!product) return null;

  const stock = product.stock ?? 10;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 3;

  const discount = product.discount_percent ?? 0;
  const hasDiscount = discount > 0;
  const finalPrice = getFinalPrice(product);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product, selectedSize);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Fondo oscuro difuminado */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-espresso-dark/70 backdrop-blur-xs"
          />

          {/* Contenedor del Modal con animación */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-sand-badge/50 grid grid-cols-1 md:grid-cols-12 max-h-[92vh] overflow-y-auto"
          >
            {/* Botón Cerrar */}
            <button
              onClick={onClose}
              aria-label="Cerrar detalle"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-cream-light/90 hover:bg-espresso-dark text-espresso-dark hover:text-cream-light flex items-center justify-center transition cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Columna Izquierda: Imagen Ampliada */}
            <div className="md:col-span-6 bg-card-surface p-8 sm:p-10 flex flex-col items-center justify-center relative min-h-[300px] sm:min-h-[420px]">
              <span className="absolute top-5 left-5 bg-white text-espresso-dark text-xs font-bold tracking-wider uppercase px-3.5 py-1.5 rounded-full shadow-2xs">
                {product.brand}
              </span>

              {hasDiscount && !isOutOfStock && (
                <span className="absolute top-5 right-14 md:right-5 bg-brand-bronze text-white text-xs font-extrabold px-3 py-1.5 rounded-full shadow-xs">
                  -{discount}% OFF
                </span>
              )}

              <motion.img
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.35 }}
                src={product.image_url}
                alt={product.name}
                className={`w-full max-h-80 object-contain drop-shadow-[0_18px_24px_rgba(30,22,16,0.16)] ${
                  isOutOfStock ? 'opacity-50 grayscale' : ''
                }`}
              />

              {/* Badges inferiores de confianza */}
              <div className="mt-6 flex flex-wrap justify-center gap-3 text-[11px] text-text-muted">
                <span className="inline-flex items-center gap-1 bg-white/80 px-3 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-bronze" /> 100% Original
                </span>
                <span className="inline-flex items-center gap-1 bg-white/80 px-3 py-1 rounded-full">
                  <Truck className="w-3.5 h-3.5 text-brand-bronze" /> Envíos a todo el país
                </span>
              </div>
            </div>

            {/* Columna Derecha: Información Detallada */}
            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div>
                {/* Breadcrumb / Etiquetas */}
                <div className="flex items-center gap-2 text-xs font-semibold text-brand-bronze mb-2">
                  <span>{product.sport || 'Deporte'}</span>
                  <span>•</span>
                  <span>{product.category}</span>
                </div>

                {/* Título */}
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-dark leading-tight">
                  {product.name}
                </h2>

                {/* Precio + Descuento + Estado de Stock */}
                <div className="flex items-center flex-wrap gap-3 mt-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-bold text-espresso-dark">
                      Gs. {finalPrice.toLocaleString('es-PY')}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-text-muted line-through">
                        Gs. {product.price.toLocaleString('es-PY')}
                      </span>
                    )}
                  </div>

                  {hasDiscount && (
                    <span className="text-xs font-extrabold bg-brand-bronze text-white px-2.5 py-1 rounded-full">
                      -{discount}% OFF
                    </span>
                  )}

                  {isOutOfStock ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-red-100 text-red-700 px-3 py-1 rounded-full">
                      <AlertTriangle className="w-3.5 h-3.5" /> Agotado
                    </span>
                  ) : isLowStock ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                      <AlertTriangle className="w-3.5 h-3.5" /> ¡Últimas {stock} unidades!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" /> En stock ({stock} disponibles)
                    </span>
                  )}
                </div>

                {/* Descripción completa */}
                <div className="mt-4 pt-4 border-t border-sand-badge/50">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-1.5">
                    Detalles del Producto
                  </h4>
                  <p className="text-sm text-espresso-dark/85 leading-relaxed">
                    {product.description ||
                      `Artículo oficial ${product.brand} diseñado para brindar máximo confort, durabilidad y rendimiento en ${product.sport || 'tus actividades diarias'}.`}
                  </p>
                </div>

                {/* Selector de Talles */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-espresso-dark">
                        Selecciona tu Talle:
                      </span>
                      <span className="text-xs font-semibold text-brand-bronze">
                        Seleccionado: {selectedSize}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          disabled={isOutOfStock}
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-40 ${
                            selectedSize === size
                              ? 'border-espresso-dark bg-espresso-dark text-cream-light shadow-xs'
                              : 'border-sand-badge bg-card-surface/50 text-espresso-dark hover:border-espresso-dark'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Selector de Cantidad */}
                {!isOutOfStock && (
                  <div className="mt-5 flex items-center gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-espresso-dark">
                      Cantidad:
                    </span>
                    <div className="inline-flex items-center bg-card-surface border border-sand-badge rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-cream-light text-espresso-dark cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-cream-light text-espresso-dark cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Botones de Acción */}
              <div className="pt-4 border-t border-sand-badge/50 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 bg-cream-light hover:bg-sand-badge disabled:opacity-50 text-espresso-dark font-bold text-sm py-3.5 px-5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {isOutOfStock ? 'Sin Stock' : 'Agregar al Carrito'}
                </button>
                <button
                  disabled={isOutOfStock}
                  onClick={() => checkoutWhatsApp({ product, size: selectedSize })}
                  className="inline-flex items-center justify-center gap-2 bg-brand-bronze hover:bg-brand-bronze-dark disabled:opacity-50 text-white font-bold text-sm py-3.5 px-5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Pedir por WhatsApp
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}