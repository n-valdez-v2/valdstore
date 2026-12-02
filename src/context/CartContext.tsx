'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, Product, getFinalPrice, OrderItemSummary } from '@/src/lib/supabase';

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, delta: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  checkoutWhatsApp: (singleItem?: { product: Product; size: string }) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('valdstore_cart');
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('valdstore_cart', JSON.stringify(items));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [items]);

  const addToCart = (product: Product, size: string) => {
    const maxStock = product.stock ?? 99;
    if (maxStock <= 0) return;

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.product.id === product.id && i.size === size
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const currentQty = updated[existingIndex].quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          product,
          quantity: Math.min(maxStock, currentQty + 1),
        };
        return updated;
      }

      return [...prev, { product, size, quantity: 1 }];
    });

    setIsOpen(true);
  };

  const removeFromCart = (productId: string, size: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.size === size))
    );
  };

  const updateQuantity = (productId: string, size: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.product.id === productId && i.size === size) {
            const maxStock = i.product.stock ?? 99;
            const nextQty = Math.min(maxStock, i.quantity + delta);
            return nextQty > 0 ? { ...i, quantity: nextQty } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);

  const totalPrice = items.reduce(
    (acc, i) => acc + getFinalPrice(i.product) * i.quantity,
    0
  );

  const checkoutWhatsApp = async (singleItem?: { product: Product; size: string }) => {
    const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '595981000000';
    let message = '¡Hola *VALDSTORE*! 👋 Quiero realizar el siguiente pedido:\n\n';
    let orderItems: OrderItemSummary[] = [];
    let orderTotal = 0;

    if (singleItem) {
      const { product, size } = singleItem;
      const finalPrice = getFinalPrice(product);
      const discount = product.discount_percent ?? 0;
      orderTotal = finalPrice;

      orderItems = [
        {
          product_id: product.id,
          name: product.name,
          brand: product.brand,
          size,
          quantity: 1,
          unit_price: finalPrice,
        },
      ];

      message += `• *${product.name}* (${product.brand})\n`;
      message += `  Deporte: ${product.sport || 'General'} | Talle: *${size}*\n`;
      if (discount > 0) {
        message += `  Precio Promo (-${discount}% OFF): *Gs. ${finalPrice.toLocaleString('es-PY')}* _(Antes Gs. ${product.price.toLocaleString('es-PY')})_\n`;
      } else {
        message += `  Precio: *Gs. ${finalPrice.toLocaleString('es-PY')}*\n`;
      }
      message += `\n*Total a pagar: Gs. ${finalPrice.toLocaleString('es-PY')}*`;
    } else {
      orderTotal = totalPrice;
      orderItems = items.map((item) => ({
        product_id: item.product.id,
        name: item.product.name,
        brand: item.product.brand,
        size: item.size,
        quantity: item.quantity,
        unit_price: getFinalPrice(item.product),
      }));

      items.forEach((item, index) => {
        const finalPrice = getFinalPrice(item.product);
        const subtotal = finalPrice * item.quantity;
        const discount = item.product.discount_percent ?? 0;

        message += `${index + 1}. *${item.product.name}* (${item.product.brand})\n`;
        message += `   Talle: *${item.size}* | Cant: *${item.quantity}*\n`;
        if (discount > 0) {
          message += `   Promo -${discount}%: Gs. ${finalPrice.toLocaleString('es-PY')} c/u → *Gs. ${subtotal.toLocaleString('es-PY')}*\n\n`;
        } else {
          message += `   Subtotal: *Gs. ${subtotal.toLocaleString('es-PY')}*\n\n`;
        }
      });

      message += `*Total General: Gs. ${totalPrice.toLocaleString('es-PY')}*`;
    }

    message += '\n\n¿Me confirman disponibilidad y método de envío/pago?';

    // Registrar pedido en Supabase para control de ventas en /admin
    try {
      await supabase.from('whatsapp_orders').insert([
        {
          customer_note: singleItem ? 'Compra directa desde tarjeta' : 'Pedido desde carrito',
          items: orderItems,
          total_amount: orderTotal,
          status: 'pendiente',
        },
      ]);
    } catch {
      // No bloquear la apertura de WhatsApp si falla el registro
    }

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        checkoutWhatsApp,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de un CartProvider');
  }
  return context;
}