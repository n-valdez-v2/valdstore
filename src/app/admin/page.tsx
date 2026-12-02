'use client';

import React, { useState, useEffect } from 'react';
import { removeBackground } from '@imgly/background-removal';
import {
  supabase,
  Product,
  CatalogTaxonomy,
  WhatsAppOrder,
  getFinalPrice,
} from '@/src/lib/supabase';
import {
  Package,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Search,
  ArrowLeft,
  X,
  Sparkles,
  Loader2,
  Tag,
  Trophy,
  Percent,
  MessageCircle,
  Check,
  Clock,
  XCircle,
} from 'lucide-react';

const DEFAULT_BRANDS_INFO: Record<string, { tagline: string; img: string }> = {
  'Under Armour': {
    tagline: 'Tecnología de alto rendimiento para running y training.',
    img: 'https://i.pinimg.com/736x/70/f7/50/70f7501316bed39f031ced4444d3e9a0.jpg',
  },
  Adidas: {
    tagline: 'Fútbol, running, pádel y siluetas urbanas icónicas.',
    img: 'https://preview.thenewsmarket.com/Previews/ADID/StillAssets/1920x1440/689347.jpg',
  },
  Joma: {
    tagline: 'Referente mundial en futsal, fútbol, pádel y running.',
    img: 'https://www.fclm.com/wp-content/uploads/2025/09/joma-logo-png_seeklogo-350643.png',
  },
  Everlast: {
    tagline: 'Indumentaria, guantes, bolsos y accesorios de entrenamiento.',
    img: 'https://images.seeklogo.com/logo-png/5/1/everlast-logo-png_seeklogo-50516.png',
  },
  Ecco: {
    tagline: 'Calzado escandinavo en cuero premium con confort anatómico.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcDPKnnopRPqlVPkkQ2X6yYepZ_yFF4qxptShAhYuqJw&s=10',
  },
  Aldo: {
    tagline: 'Estilo urbano moderno, calzado casual y accesorios de tendencia.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWpBRVS1ciCfrWX7cmZhk1q-Dfu5C9py-5LzmzDWipfA&s=10',
  },
  'Hush Puppies': {
    tagline: 'Comodidad clásica y diseño casual versátil para todos los días.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaHlep0dAWn3vIm60f0ohyacyEXIuDKiISVjaG_tHRsw&s=10',
  },
  Topper: {
    tagline: 'Calzado deportivo, futsal y running con durabilidad comprobada.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTzJRymdbVZuZ6Qs7V0_oSaYC0jX6a17nB6TVydPwAaw&s=10',
  },
};

const DEFAULT_SPORTS_INFO: Record<string, { tagline: string; img: string }> = {
  Fútbol: {
    tagline: 'Botines y campo',
    img: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80',
  },
  Futsal: {
    tagline: 'Suela indoor y control',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTDDKbiUERqoFIkP6tAWRJFnpjFRKlznNV6oQa127mrtQ&s=10',
  },
  Basket: {
    tagline: 'Soporte y amortiguación',
    img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80',
  },
  Pádel: {
    tagline: 'Agarre y agilidad',
    img: 'https://media.istockphoto.com/id/1363976548/es/foto/raqueta-de-p%C3%A1del-y-pelotas-en-la-pista-de-p%C3%A1del-azul.jpg?s=612x612&w=0&k=20&c=SKdeeGEcpZIxKbOUeCuEzBHcLD8CUOsNtMsZ-r9rLq4=',
  },
  Running: {
    tagline: 'Ligereza y velocidad',
    img: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=600&q=80',
  },
  Casual: {
    tagline: 'Estilo urbano diario',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCdy3Ivso3xovtWwvgsfqqfuDs_JVESWaAdDTB-vuXZQ&s=10',
  },
  Training: {
    tagline: 'Gimnasio y boxeo',
    img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
  },
};

const CATEGORIES = ['Calzados', 'Prendas', 'Accesorios'];
const SECTIONS = [
  { value: 'newly_dropped', label: 'Catálogo Destacado (Nuevos)' },
  { value: 'summer_collection', label: 'Prendas y Accesorios (Temporada)' },
];

export default function AdminStockPage() {
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Pestañas: 'products' | 'orders' | 'brands' | 'sports'
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'brands' | 'sports'>('products');

  const [products, setProducts] = useState<Product[]>([]);
  const [taxonomies, setTaxonomies] = useState<CatalogTaxonomy[]>([]);
  const [orders, setOrders] = useState<WhatsAppOrder[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('todos');
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('Todas');
  const [sportFilter, setSportFilter] = useState('Todas');

  // Modal de Producto
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [removingBg, setRemovingBg] = useState(false);
  const [bgRemoved, setBgRemoved] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    discount_percent: '0',
    category: 'Calzados',
    sport: 'Training',
    brand: 'Under Armour',
    section: 'newly_dropped',
    sizes: '39, 40, 41, 42',
    stock: '10',
    image_url: '',
  });

  // Formulario Crear / Editar Marca o Deporte
  const [editingTaxOriginalName, setEditingTaxOriginalName] = useState<string | null>(null);
  const [taxForm, setTaxForm] = useState({
    name: '',
    tagline: '',
    image_url: '',
  });
  const [taxFile, setTaxFile] = useState<File | null>(null);
  const [taxPreview, setTaxPreview] = useState<string>('');
  const [savingTax, setSavingTax] = useState(false);

  const customBrands = taxonomies.filter((t) => t.type === 'brand');
  const customSports = taxonomies.filter((t) => t.type === 'sport');

  const availableBrands = Array.from(
    new Set([
      ...Object.keys(DEFAULT_BRANDS_INFO),
      ...customBrands.map((b) => b.name),
      ...products.map((p) => p.brand?.trim()).filter(Boolean),
    ])
  );

  const availableSports = Array.from(
    new Set([
      ...Object.keys(DEFAULT_SPORTS_INFO),
      ...customSports.map((s) => s.name),
      ...products.map((p) => p.sport?.trim()).filter(Boolean),
    ])
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
      if (session) {
        fetchProducts();
        fetchTaxonomies();
        fetchOrders();
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProducts();
        fetchTaxonomies();
        fetchOrders();
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function fetchProducts() {
    setLoadingProducts(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setProducts(data);
    setLoadingProducts(false);
  }

  async function fetchTaxonomies() {
    const { data, error } = await supabase
      .from('catalog_taxonomies')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) setTaxonomies(data);
  }

  async function fetchOrders() {
    const { data, error } = await supabase
      .from('whatsapp_orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setOrders(data);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError('Credenciales incorrectas. Verifica tu correo y contraseña.');
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  function openCreateModal() {
    setEditingProduct(null);
    setImageFile(null);
    setImagePreview('');
    setBgRemoved(false);
    setForm({
      name: '',
      description: '',
      price: '',
      discount_percent: '0',
      category: 'Calzados',
      sport: availableSports[0] || 'Training',
      brand: availableBrands[0] || 'Under Armour',
      section: 'newly_dropped',
      sizes: '39, 40, 41, 42',
      stock: '10',
      image_url: '',
    });
    setIsModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setImageFile(null);
    setImagePreview(product.image_url);
    setBgRemoved(false);
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      discount_percent: String(product.discount_percent ?? 0),
      category: product.category,
      sport: product.sport || 'Training',
      brand: product.brand,
      section: product.section,
      sizes: product.sizes?.join(', ') || '',
      stock: String(product.stock ?? 0),
      image_url: product.image_url,
    });
    setIsModalOpen(true);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setBgRemoved(false);
  }

  async function handleRemoveBackground() {
    const source = imageFile || form.image_url;
    if (!source) {
      alert('Primero sube una foto desde tu dispositivo o pega una URL.');
      return;
    }

    setRemovingBg(true);
    try {
      let inputSource: Blob | string = source;
      if (typeof source === 'string') {
        const response = await fetch(source);
        if (!response.ok) throw new Error('No se pudo descargar la imagen.');
        inputSource = await response.blob();
      }

      const transparentBlob = await removeBackground(inputSource, {
        output: { format: 'image/png', quality: 0.95 },
      });

      const cleanFile = new File([transparentBlob], `valdstore-${Date.now()}.png`, {
        type: 'image/png',
      });

      setImageFile(cleanFile);
      setImagePreview(URL.createObjectURL(transparentBlob));
      setBgRemoved(true);
    } catch {
      alert(
        'No se pudo quitar el fondo desde esa URL externa. Descarga la foto a tu dispositivo, súbela con "Subir Foto" y presiona "Quitar Fondo".'
      );
    } finally {
      setRemovingBg(false);
    }
  }

  async function uploadImage(file: File): Promise<string> {
    const ext = file.name.split('.').pop() || 'png';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('product-images').upload(fileName, file, {
      contentType: file.type || 'image/png',
    });
    if (error) throw error;
    const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      let finalImageUrl = form.image_url;
      if (imageFile) {
        finalImageUrl = await uploadImage(imageFile);
      }

      if (!finalImageUrl) {
        alert('Por favor sube una imagen o pega una URL válida.');
        setSaving(false);
        return;
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        discount_percent: Math.min(95, Math.max(0, Number(form.discount_percent) || 0)),
        category: form.category,
        sport: form.sport,
        brand: form.brand.trim(),
        section: form.section,
        sizes: form.sizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        stock: Math.max(0, Number(form.stock)),
        image_url: finalImageUrl,
      };

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingProduct.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert([payload]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      await fetchProducts();
    } catch (err: any) {
      alert('Error al guardar producto: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  // Cargar Marca o Deporte (nuevo o por defecto) en el formulario para editarlo
  function startEditTaxonomy(type: 'brand' | 'sport', name: string) {
    const saved = taxonomies.find(
      (t) => t.type === type && t.name.toLowerCase() === name.toLowerCase()
    );
    const defaults =
      type === 'brand' ? DEFAULT_BRANDS_INFO[name] : DEFAULT_SPORTS_INFO[name];

    const currentTagline = saved?.tagline || defaults?.tagline || '';
    const currentImg = saved?.image_url || defaults?.img || '';

    setEditingTaxOriginalName(name);
    setTaxForm({
      name,
      tagline: currentTagline,
      image_url: currentImg,
    });
    setTaxPreview(currentImg);
    setTaxFile(null);
  }

  function resetTaxForm() {
    setEditingTaxOriginalName(null);
    setTaxForm({ name: '', tagline: '', image_url: '' });
    setTaxPreview('');
    setTaxFile(null);
  }

  async function handleSaveTaxonomy(e: React.FormEvent, type: 'brand' | 'sport') {
    e.preventDefault();
    const cleanName = taxForm.name.trim();
    if (!cleanName) return;
    setSavingTax(true);

    try {
      let finalUrl = taxForm.image_url.trim();
      if (taxFile) {
        finalUrl = await uploadImage(taxFile);
      }

      // Si se cambió el nombre de uno ya guardado en BD, eliminamos el registro anterior y actualizamos los productos asociados
      if (editingTaxOriginalName && editingTaxOriginalName !== cleanName) {
        await supabase
          .from('catalog_taxonomies')
          .delete()
          .eq('type', type)
          .eq('name', editingTaxOriginalName);

        const column = type === 'brand' ? 'brand' : 'sport';
        await supabase
          .from('products')
          .update({ [column]: cleanName })
          .eq(column, editingTaxOriginalName);
      }

      const { error } = await supabase.from('catalog_taxonomies').upsert(
        [
          {
            type,
            name: cleanName,
            tagline:
              taxForm.tagline.trim() ||
              (type === 'brand'
                ? `Colección oficial ${cleanName} en VALDSTORE.`
                : `Equipamiento y calzado para ${cleanName}.`),
            image_url:
              finalUrl ||
              'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
          },
        ],
        { onConflict: 'type,name' }
      );

      if (error) throw error;

      resetTaxForm();
      await Promise.all([fetchTaxonomies(), fetchProducts()]);
    } catch (err: any) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setSavingTax(false);
    }
  }

  async function handleDeleteTaxonomy(item: CatalogTaxonomy) {
    if (!confirm(`¿Eliminar "${item.name}" de la tienda?`)) return;
    await supabase.from('catalog_taxonomies').delete().eq('id', item.id);
    if (editingTaxOriginalName === item.name) resetTaxForm();
    setTaxonomies((prev) => prev.filter((t) => t.id !== item.id));
  }

  // Gestión de Pedidos por WhatsApp
  async function handleUpdateOrderStatus(
    order: WhatsAppOrder,
    newStatus: WhatsAppOrder['status']
  ) {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o))
    );
    await supabase
      .from('whatsapp_orders')
      .update({ status: newStatus })
      .eq('id', order.id);
  }

  async function handleDeductOrderStock(order: WhatsAppOrder) {
    if (order.stock_deducted) return;
    if (!confirm(`¿Descontar del inventario los productos del Pedido #${order.order_number}?`)) return;

    for (const item of order.items) {
      if (!item.product_id) continue;
      const prod = products.find((p) => p.id === item.product_id);
      if (prod) {
        const nextStock = Math.max(0, (prod.stock ?? 0) - item.quantity);
        await supabase.from('products').update({ stock: nextStock }).eq('id', prod.id);
      }
    }

    await supabase
      .from('whatsapp_orders')
      .update({ stock_deducted: true, status: 'confirmado' })
      .eq('id', order.id);

    await Promise.all([fetchProducts(), fetchOrders()]);
  }

  async function handleUpdateOrderNote(orderId: string, note: string) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, customer_note: note } : o))
    );
    await supabase
      .from('whatsapp_orders')
      .update({ customer_note: note })
      .eq('id', orderId);
  }

  async function handleDeleteOrder(order: WhatsAppOrder) {
    if (!confirm(`¿Eliminar registro del Pedido #${order.order_number}?`)) return;
    await supabase.from('whatsapp_orders').delete().eq('id', order.id);
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
  }

  async function handleQuickStock(product: Product, delta: number) {
    const newStock = Math.max(0, (product.stock ?? 0) + delta);
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p))
    );
    await supabase.from('products').update({ stock: newStock }).eq('id', product.id);
  }

  async function handleDelete(product: Product) {
    if (!confirm(`¿Seguro que deseas eliminar "${product.name}" del inventario?`)) return;
    await supabase.from('products').delete().eq('id', product.id);
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-cream-light flex items-center justify-center text-espresso-dark">
        Cargando panel...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-espresso-dark flex items-center justify-center px-4">
        <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-full bg-cream-light p-1.5 flex items-center justify-center">
              <img src="/logo.png" alt="VALDSTORE" className="object-contain w-full h-full" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-espresso-dark">VALDSTORE Admin</h1>
              <p className="text-xs text-text-muted">Control de Inventario, Marcas y Ventas</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-espresso-dark mb-1">
                Correo de Administrador
              </label>
              <input
                type="email"
                name="admin-login-email"
                autoComplete="off"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@prueba.com"
                className="w-full px-4 py-2.5 rounded-xl bg-card-surface border border-sand-badge text-sm text-espresso-dark placeholder:text-text-muted outline-none focus:border-espresso-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-espresso-dark mb-1">
                Contraseña
              </label>
              <input
                type="password"
                required
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-card-surface border border-sand-badge text-sm text-espresso-dark placeholder:text-text-muted outline-none focus:border-espresso-dark"
              />
            </div>

            {authError && <p className="text-xs text-red-600 font-medium">{authError}</p>}

            <button
              type="submit"
              className="w-full bg-brand-bronze hover:bg-brand-bronze-dark text-white font-semibold py-3 rounded-xl transition cursor-pointer"
            >
              Ingresar al Panel
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-espresso-dark"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver a la tienda
            </a>
          </div>
        </div>
      </div>
    );
  }

  const totalProducts = products.length;
  const totalUnits = products.reduce((acc, p) => acc + (p.stock ?? 0), 0);
  const promosCount = products.filter((p) => (p.discount_percent ?? 0) > 0).length;
  const lowStockCount = products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= 3).length;

  const pendingOrdersCount = orders.filter((o) => o.status === 'pendiente').length;
  const confirmedSalesTotal = orders
    .filter((o) => o.status === 'confirmado' || o.status === 'entregado')
    .reduce((acc, o) => acc + o.total_amount, 0);

  const filteredProducts = products.filter((p) => {
    const matchBrand = brandFilter === 'Todas' || p.brand === brandFilter;
    const matchSport = sportFilter === 'Todas' || (p.sport || '') === sportFilter;
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase());
    return matchBrand && matchSport && matchSearch;
  });

  const filteredOrders = orders.filter((o) =>
    orderStatusFilter === 'todos' ? true : o.status === orderStatusFilter
  );

  const previewBasePrice = Number(form.price) || 0;
  const previewDiscount = Number(form.discount_percent) || 0;
  const previewPromoPrice =
    previewDiscount > 0
      ? Math.round(previewBasePrice * (1 - previewDiscount / 100))
      : previewBasePrice;

  return (
    <div className="min-h-screen bg-card-surface text-espresso-dark">
      {/* Topbar */}
      <header className="bg-espresso-dark text-cream-light px-6 py-4 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-cream-light p-1 flex items-center justify-center">
              <img src="/logo.png" alt="VALDSTORE" className="object-contain w-full h-full" />
            </div>
            <div>
              <span className="font-bold tracking-wider text-base block leading-none">
                VALDSTORE
              </span>
              <span className="text-[11px] text-sand-badge">Administración General</span>
            </div>
          </div>

          {/* Navegación por Pestañas */}
          <div className="flex flex-wrap items-center gap-1.5 bg-espresso-surface p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-cream-light text-espresso-dark'
                  : 'text-cream-light/80 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5" /> Productos & Ofertas
            </button>

            <button
              onClick={() => {
                setActiveTab('orders');
                fetchOrders();
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-cream-light text-espresso-dark'
                  : 'text-cream-light/80 hover:text-white'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" /> Pedidos WhatsApp
              {pendingOrdersCount > 0 && (
                <span className="bg-brand-bronze text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {pendingOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setActiveTab('brands');
                resetTaxForm();
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'brands'
                  ? 'bg-cream-light text-espresso-dark'
                  : 'text-cream-light/80 hover:text-white'
              }`}
            >
              <Tag className="w-3.5 h-3.5" /> Marcas
            </button>

            <button
              onClick={() => {
                setActiveTab('sports');
                resetTaxForm();
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'sports'
                  ? 'bg-cream-light text-espresso-dark'
                  : 'text-cream-light/80 hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> Deportes
            </button>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-xs bg-espresso-surface hover:bg-brand-bronze px-3.5 py-2 rounded-xl transition"
            >
              Ver Tienda
            </a>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs bg-cream-light text-espresso-dark font-semibold px-3.5 py-2 rounded-xl hover:bg-white transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* PESTAÑA 1: PRODUCTOS & OFERTAS */}
        {activeTab === 'products' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-sand-badge/60">
                <p className="text-xs text-text-muted font-medium">Modelos Cargados</p>
                <p className="font-serif text-3xl font-bold text-espresso-dark mt-1">
                  {totalProducts}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-sand-badge/60">
                <p className="text-xs text-text-muted font-medium">Unidades Totales en Stock</p>
                <p className="font-serif text-3xl font-bold text-brand-bronze mt-1">{totalUnits}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-sand-badge/60">
                <p className="text-xs text-text-muted font-medium">Productos en Promoción</p>
                <p className="font-serif text-3xl font-bold text-emerald-700 mt-1">
                  {promosCount}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-sand-badge/60">
                <p className="text-xs text-text-muted font-medium">Stock Bajo (≤ 3 unid.)</p>
                <p className="font-serif text-3xl font-bold text-amber-600 mt-1">
                  {lowStockCount}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-sand-badge/60 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-60">
                  <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar producto o marca..."
                    className="w-full pl-9 pr-3 py-2 bg-card-surface rounded-xl text-xs outline-none border border-transparent focus:border-sand-badge"
                  />
                </div>

                <select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="bg-cream-light text-espresso-dark text-xs font-semibold px-3 py-2 rounded-xl outline-none cursor-pointer"
                >
                  <option value="Todas">Todos los deportes</option>
                  {availableSports.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="bg-cream-light text-espresso-dark text-xs font-semibold px-3 py-2 rounded-xl outline-none cursor-pointer"
                >
                  <option value="Todas">Todas las marcas</option>
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={openCreateModal}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-brand-bronze hover:bg-brand-bronze-dark text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" /> Nuevo Producto
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-sand-badge/60 overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-cream-light/70 text-espresso-dark text-xs uppercase tracking-wider border-b border-sand-badge">
                      <th className="py-3.5 px-4">Producto</th>
                      <th className="py-3.5 px-4">Marca / Deporte</th>
                      <th className="py-3.5 px-4">Precio / Promo</th>
                      <th className="py-3.5 px-4">Talles</th>
                      <th className="py-3.5 px-4 text-center">Control de Stock</th>
                      <th className="py-3.5 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-badge/40 text-sm">
                    {loadingProducts ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-text-muted">
                          Cargando inventario...
                        </td>
                      </tr>
                    ) : filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-text-muted">
                          <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
                          No hay productos con ese filtro.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((product) => {
                        const stock = product.stock ?? 0;
                        const discount = product.discount_percent ?? 0;
                        const finalPrice = getFinalPrice(product);
                        return (
                          <tr key={product.id} className="hover:bg-card-surface/60 transition">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.image_url}
                                  alt={product.name}
                                  className="w-12 h-12 rounded-xl object-contain bg-card-surface p-1.5 shrink-0"
                                />
                                <div>
                                  <p className="font-semibold text-espresso-dark">{product.name}</p>
                                  <p className="text-xs text-text-muted line-clamp-1 max-w-xs">
                                    {product.description}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-bold text-xs block">{product.brand}</span>
                              <span className="text-xs text-text-muted">
                                {product.sport || 'Training'} • {product.category}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-bold block">
                                Gs. {finalPrice.toLocaleString('es-PY')}
                              </span>
                              {discount > 0 && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-bronze">
                                  -{discount}% (Antes Gs. {product.price.toLocaleString('es-PY')})
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap gap-1 max-w-[140px]">
                                {product.sizes?.map((s) => (
                                  <span
                                    key={s}
                                    className="text-[11px] bg-cream-light px-2 py-0.5 rounded-md"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleQuickStock(product, -1)}
                                  className="w-7 h-7 rounded-lg bg-cream-light hover:bg-sand-badge font-bold text-espresso-dark cursor-pointer"
                                >
                                  -
                                </button>
                                <span
                                  className={`min-w-[68px] text-center text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center justify-center gap-1 ${
                                    stock === 0
                                      ? 'bg-red-100 text-red-700'
                                      : stock <= 3
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {stock === 0 ? (
                                    <>
                                      <AlertTriangle className="w-3 h-3" /> 0
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle2 className="w-3 h-3" /> {stock} u.
                                    </>
                                  )}
                                </span>
                                <button
                                  onClick={() => handleQuickStock(product, 1)}
                                  className="w-7 h-7 rounded-lg bg-cream-light hover:bg-sand-badge font-bold text-espresso-dark cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openEditModal(product)}
                                  className="p-2 rounded-lg hover:bg-cream-light text-espresso-dark transition cursor-pointer"
                                  title="Editar"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDelete(product)}
                                  className="p-2 rounded-lg hover:bg-red-50 text-red-600 transition cursor-pointer"
                                  title="Eliminar"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* PESTAÑA 2: CONTROL DE PEDIDOS POR WHATSAPP */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Métricas de Ventas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-sand-badge/60">
                <p className="text-xs text-text-muted font-medium">Pedidos Totales Iniciados</p>
                <p className="font-serif text-3xl font-bold text-espresso-dark mt-1">
                  {orders.length}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-sand-badge/60">
                <p className="text-xs text-text-muted font-medium">Pendientes de Confirmación</p>
                <p className="font-serif text-3xl font-bold text-amber-600 mt-1">
                  {pendingOrdersCount}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-sand-badge/60">
                <p className="text-xs text-text-muted font-medium">Ventas Confirmadas / Entregadas</p>
                <p className="font-serif text-3xl font-bold text-emerald-700 mt-1">
                  Gs. {confirmedSalesTotal.toLocaleString('es-PY')}
                </p>
              </div>
            </div>

            {/* Filtro por estado de pedido */}
            <div className="bg-white p-4 rounded-2xl border border-sand-badge/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'todos', label: 'Todos' },
                  { key: 'pendiente', label: 'Pendientes' },
                  { key: 'confirmado', label: 'Confirmados' },
                  { key: 'entregado', label: 'Entregados' },
                  { key: 'cancelado', label: 'Cancelados' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setOrderStatusFilter(tab.key)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      orderStatusFilter === tab.key
                        ? 'bg-espresso-dark text-cream-light'
                        : 'bg-cream-light text-espresso-dark hover:bg-sand-badge'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                onClick={fetchOrders}
                className="text-xs font-semibold text-brand-bronze hover:underline cursor-pointer"
              >
                Actualizar lista
              </button>
            </div>

            {/* Lista de Pedidos */}
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-sand-badge/60">
                <MessageCircle className="w-9 h-9 mx-auto mb-2 text-text-muted opacity-50" />
                <p className="font-serif text-lg font-bold text-espresso-dark">
                  No hay pedidos registrados en esta categoría
                </p>
                <p className="text-xs text-text-muted mt-1">
                  Cada vez que un cliente toque &quot;Comprar Ya&quot; o &quot;Finalizar Pedido por WhatsApp&quot;, aparecerá aquí automáticamente.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-sand-badge/60 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-serif font-bold text-base text-espresso-dark">
                          Pedido #{order.order_number}
                        </span>
                        <span className="text-xs text-text-muted">
                          •{' '}
                          {new Date(order.created_at).toLocaleString('es-PY', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>

                        {/* Badge Estado */}
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 uppercase ${
                            order.status === 'pendiente'
                              ? 'bg-amber-100 text-amber-800'
                              : order.status === 'confirmado'
                              ? 'bg-blue-100 text-blue-800'
                              : order.status === 'entregado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {order.status === 'pendiente' && <Clock className="w-3 h-3" />}
                          {order.status === 'confirmado' && <Check className="w-3 h-3" />}
                          {order.status === 'entregado' && <CheckCircle2 className="w-3 h-3" />}
                          {order.status === 'cancelado' && <XCircle className="w-3 h-3" />}
                          {order.status}
                        </span>

                        {order.stock_deducted && (
                          <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            ✓ Stock descontado
                          </span>
                        )}
                      </div>

                      {/* Artículos del pedido */}
                      <div className="bg-card-surface rounded-2xl p-3 space-y-1.5">
                        {order.items?.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs text-espresso-dark"
                          >
                            <span>
                              <strong>{item.quantity}x</strong> {item.name} ({item.brand}) — Talle:{' '}
                              <strong>{item.size}</strong>
                            </span>
                            <span className="font-semibold">
                              Gs. {(item.unit_price * item.quantity).toLocaleString('es-PY')}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Nota del cliente / referencia */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-text-muted shrink-0">
                          Cliente / Nota:
                        </span>
                        <input
                          type="text"
                          defaultValue={order.customer_note}
                          onBlur={(e) => handleUpdateOrderNote(order.id, e.target.value)}
                          placeholder="Escribe nombre del cliente, teléfono o dirección..."
                          className="w-full max-w-md px-3 py-1.5 rounded-xl bg-card-surface border border-sand-badge/60 text-xs outline-none focus:border-espresso-dark"
                        />
                      </div>
                    </div>

                    {/* Columna Derecha: Total y Acciones de Venta */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-sand-badge/50">
                      <div className="lg:text-right">
                        <span className="text-[11px] text-text-muted block">Total del Pedido</span>
                        <span className="font-serif text-2xl font-bold text-espresso-dark">
                          Gs. {order.total_amount.toLocaleString('es-PY')}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order, e.target.value as any)
                          }
                          className="bg-cream-light text-espresso-dark text-xs font-semibold px-3 py-2 rounded-xl border border-sand-badge outline-none cursor-pointer"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="confirmado">Confirmado</option>
                          <option value="entregado">Entregado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>

                        {!order.stock_deducted && order.status !== 'cancelado' && (
                          <button
                            onClick={() => handleDeductOrderStock(order)}
                            className="bg-brand-bronze hover:bg-brand-bronze-dark text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
                          >
                            Confirmar y Descontar Stock
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteOrder(order)}
                          className="p-2 rounded-xl hover:bg-red-50 text-red-600 transition cursor-pointer"
                          title="Eliminar pedido"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PESTAÑAS 3 Y 4: GESTIÓN DE MARCAS Y DEPORTES (EDITABLES TODOS) */}
        {(activeTab === 'brands' || activeTab === 'sports') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Formulario Crear / Editar Marca o Deporte */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-sand-badge/60 h-fit">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-serif text-xl font-bold text-espresso-dark">
                  {editingTaxOriginalName
                    ? `Editando: ${editingTaxOriginalName}`
                    : activeTab === 'brands'
                    ? 'Agregar Nueva Marca'
                    : 'Agregar Nuevo Deporte'}
                </h2>
                {editingTaxOriginalName && (
                  <button
                    type="button"
                    onClick={resetTaxForm}
                    className="text-xs text-text-muted hover:text-espresso-dark cursor-pointer"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>
              <p className="text-xs text-text-muted mb-5">
                Puedes editar tanto los incluidos por defecto como los nuevos que agregues.
              </p>

              <form
                onSubmit={(e) =>
                  handleSaveTaxonomy(e, activeTab === 'brands' ? 'brand' : 'sport')
                }
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block font-semibold mb-1">
                    {activeTab === 'brands' ? 'Nombre de la Marca' : 'Nombre del Deporte'}
                  </label>
                  <input
                    type="text"
                    required
                    value={taxForm.name}
                    onChange={(e) => setTaxForm({ ...taxForm, name: e.target.value })}
                    placeholder={
                      activeTab === 'brands'
                        ? 'Ej: Nike, Puma, New Balance'
                        : 'Ej: Tenis, Crossfit, Natación'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-card-surface border border-sand-badge outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Descripción Corta</label>
                  <input
                    type="text"
                    value={taxForm.tagline}
                    onChange={(e) => setTaxForm({ ...taxForm, tagline: e.target.value })}
                    placeholder={
                      activeTab === 'brands'
                        ? 'Ej: Calzado e indumentaria deportiva de alto rendimiento.'
                        : 'Ej: Raquetas, calzados y accesorios de cancha.'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-card-surface border border-sand-badge outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1.5">Imagen de Portada</label>
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-20 rounded-2xl bg-card-surface border border-sand-badge flex items-center justify-center overflow-hidden shrink-0">
                      {taxPreview ? (
                        <img
                          src={taxPreview}
                          alt="Vista previa"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Upload className="w-5 h-5 text-text-muted" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="inline-flex items-center gap-1.5 bg-cream-light hover:bg-sand-badge text-espresso-dark font-semibold px-3.5 py-2 rounded-xl cursor-pointer transition">
                        <Upload className="w-3.5 h-3.5" /> Subir Imagen
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setTaxFile(f);
                            setTaxPreview(URL.createObjectURL(f));
                          }}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="url"
                        value={taxForm.image_url}
                        onChange={(e) => {
                          setTaxForm({ ...taxForm, image_url: e.target.value });
                          setTaxPreview(e.target.value);
                          setTaxFile(null);
                        }}
                        placeholder="O pega URL de imagen..."
                        className="w-full px-3 py-1.5 rounded-lg bg-card-surface border border-sand-badge/60 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingTax}
                  className="w-full bg-brand-bronze hover:bg-brand-bronze-dark text-white font-semibold py-3 rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  {savingTax
                    ? 'Guardando...'
                    : editingTaxOriginalName
                    ? 'Actualizar Cambios'
                    : activeTab === 'brands'
                    ? 'Guardar Marca en la Tienda'
                    : 'Guardar Deporte en la Tienda'}
                </button>
              </form>
            </div>

            {/* Listado actual de Marcas o Deportes (Todos con botón Editar) */}
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-sand-badge/60">
              <h3 className="font-serif text-xl font-bold text-espresso-dark mb-4">
                {activeTab === 'brands'
                  ? `Marcas Activas (${availableBrands.length})`
                  : `Deportes Activos (${availableSports.length})`}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {(activeTab === 'brands' ? availableBrands : availableSports).map((name) => {
                  const type = activeTab === 'brands' ? 'brand' : 'sport';
                  const customItem = taxonomies.find(
                    (t) => t.type === type && t.name.toLowerCase() === name.toLowerCase()
                  );
                  const defaultInfo =
                    type === 'brand' ? DEFAULT_BRANDS_INFO[name] : DEFAULT_SPORTS_INFO[name];
                  const thumb = customItem?.image_url || defaultInfo?.img;
                  const desc =
                    customItem?.tagline || defaultInfo?.tagline || 'Incluido por defecto';

                  return (
                    <div
                      key={name}
                      className={`flex items-center justify-between gap-3 p-3 rounded-2xl bg-card-surface border transition ${
                        editingTaxOriginalName === name
                          ? 'border-brand-bronze ring-2 ring-brand-bronze/20'
                          : 'border-sand-badge/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={name}
                            className="w-11 h-11 rounded-xl object-cover shrink-0 bg-white"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-espresso-dark truncate">{name}</p>
                          <p className="text-[11px] text-text-muted truncate">{desc}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => startEditTaxonomy(type, name)}
                          className="p-2 rounded-lg hover:bg-cream-light text-espresso-dark transition cursor-pointer"
                          title="Editar nombre, texto o imagen"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {customItem && (
                          <button
                            onClick={() => handleDeleteTaxonomy(customItem)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-600 transition cursor-pointer"
                            title="Eliminar personalizado"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL CREAR / EDITAR PRODUCTO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-espresso-dark/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 md:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-sand-badge mb-5">
              <h2 className="font-serif text-xl font-bold text-espresso-dark">
                {editingProduct ? 'Editar Producto' : 'Agregar Producto al Stock'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-cream-light cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold">Imagen del Producto</label>
                  {bgRemoved && (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Fondo removido (PNG transparente)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-2xl bg-card-surface border border-sand-badge flex items-center justify-center overflow-hidden shrink-0 relative">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Vista previa"
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <Upload className="w-6 h-6 text-text-muted" />
                    )}
                    {removingBg && (
                      <div className="absolute inset-0 bg-espresso-dark/70 flex flex-col items-center justify-center text-cream-light text-[10px] text-center p-1">
                        <Loader2 className="w-5 h-5 animate-spin mb-1" />
                        Recortando...
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1.5 bg-cream-light hover:bg-sand-badge text-espresso-dark text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer transition">
                        <Upload className="w-3.5 h-3.5" /> Subir Foto
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleRemoveBackground}
                        disabled={removingBg || (!imageFile && !form.image_url)}
                        className="inline-flex items-center gap-1.5 bg-espresso-dark hover:bg-espresso-surface text-cream-light text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer transition disabled:opacity-40"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-sand-badge" />
                        {removingBg ? 'Procesando IA...' : 'Quitar Fondo'}
                      </button>
                    </div>

                    <input
                      type="url"
                      value={form.image_url}
                      onChange={(e) => {
                        setForm({ ...form, image_url: e.target.value });
                        setImagePreview(e.target.value);
                        setImageFile(null);
                        setBgRemoved(false);
                      }}
                      placeholder="O pega una URL de imagen..."
                      className="w-full px-3 py-1.5 rounded-lg bg-card-surface text-xs outline-none border border-sand-badge/60"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Nombre del Producto</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ej: UA Phantom 4"
                    className="w-full px-3.5 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Marca</label>
                  <select
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                  >
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Deporte / Disciplina</label>
                  <select
                    value={form.sport}
                    onChange={(e) => setForm({ ...form, sport: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                  >
                    {availableSports.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Tipo de Producto</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Precio Normal (Gs.)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="500000"
                    className="w-full px-3 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Descuento (%)</label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={95}
                      value={form.discount_percent}
                      onChange={(e) => setForm({ ...form, discount_percent: e.target.value })}
                      placeholder="0"
                      className="w-full px-3 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs font-bold text-brand-bronze outline-none"
                    />
                    <Percent className="w-3.5 h-3.5 text-text-muted absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Stock (Unid.)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs font-bold outline-none"
                  />
                </div>
              </div>

              {previewDiscount > 0 && previewBasePrice > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-xs text-emerald-900 flex items-center justify-between">
                  <span>Precio final con -{previewDiscount}% OFF:</span>
                  <strong className="text-sm">
                    Gs. {previewPromoPrice.toLocaleString('es-PY')}
                  </strong>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Talles (separados por coma)
                  </label>
                  <input
                    type="text"
                    value={form.sizes}
                    onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                    placeholder="39, 40, 41 o S, M, L"
                    className="w-full px-3.5 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Sección en Landing</label>
                  <select
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                  >
                    {SECTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Descripción Breve</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Material, tecnología, color..."
                  className="w-full px-3.5 py-2 rounded-xl bg-card-surface border border-sand-badge text-xs outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-cream-light text-espresso-dark text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || removingBg}
                  className="px-6 py-2.5 rounded-xl bg-brand-bronze hover:bg-brand-bronze-dark text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Guardando...' : editingProduct ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}