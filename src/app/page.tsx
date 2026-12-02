'use client';

import { useEffect, useState } from 'react';
import { supabase, Product, CatalogTaxonomy } from '@/src/lib/supabase';
import { useCart } from '@/src/context/CartContext';
import ProductCard from '@/src/components/ProductCard';
import ProductDetailModal from '@/src/components/ProductDetailModal';
import Hero3DShowcase from '@/src/components/Hero3DShowcase';
import {
  ShoppingBag,
  Search,
  ArrowUpRight,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';

const DEFAULT_BRANDS = [
  'Under Armour',
  'Adidas',
  'Joma',
  'Everlast',
  'Ecco',
  'Aldo',
  'Hush Puppies',
  'Topper',
];

const BRAND_CARDS = [
  {
    name: 'Under Armour',
    tagline: 'Tecnología de alto rendimiento para running y training.',
    img: 'https://i.pinimg.com/736x/70/f7/50/70f7501316bed39f031ced4444d3e9a0.jpg',
  },
  {
    name: 'Adidas',
    tagline: 'Fútbol, running, pádel y siluetas urbanas icónicas.',
    img: 'https://preview.thenewsmarket.com/Previews/ADID/StillAssets/1920x1440/689347.jpg',
  },
  {
    name: 'Joma',
    tagline: 'Referente mundial en futsal, fútbol, pádel y running.',
    img: 'https://www.fclm.com/wp-content/uploads/2025/09/joma-logo-png_seeklogo-350643.png',
  },
  {
    name: 'Everlast',
    tagline: 'Indumentaria, guantes, bolsos y accesorios de entrenamiento.',
    img: 'https://images.seeklogo.com/logo-png/5/1/everlast-logo-png_seeklogo-50516.png',
  },
  {
    name: 'Ecco',
    tagline: 'Calzado escandinavo en cuero premium con confort anatómico.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcDPKnnopRPqlVPkkQ2X6yYepZ_yFF4qxptShAhYuqJw&s=10',
  },
  {
    name: 'Aldo',
    tagline: 'Estilo urbano moderno, calzado casual y accesorios de tendencia.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWpBRVS1ciCfrWX7cmZhk1q-Dfu5C9py-5LzmzDWipfA&s=10',
  },
  {
    name: 'Hush Puppies',
    tagline: 'Comodidad clásica y diseño casual versátil para todos los días.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaHlep0dAWn3vIm60f0ohyacyEXIuDKiISVjaG_tHRsw&s=10',
  },
  {
    name: 'Topper',
    tagline: 'Calzado deportivo, futsal y running con durabilidad comprobada.',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTzJRymdbVZuZ6Qs7V0_oSaYC0jX6a17nB6TVydPwAaw&s=10',
  },
];

const CATEGORIES = ['Todos', 'Calzados', 'Prendas', 'Accesorios'];
const SPORTS = [
  {
    name: 'Fútbol',
    desc: 'Botines y campo',
    img: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Futsal',
    desc: 'Suela indoor y control',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTDDKbiUERqoFIkP6tAWRJFnpjFRKlznNV6oQa127mrtQ&s=10',
  },
  {
    name: 'Basket',
    desc: 'Soporte y amortiguación',
    img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Pádel',
    desc: 'Agarre y agilidad',
    img: 'https://media.istockphoto.com/id/1363976548/es/foto/raqueta-de-p%C3%A1del-y-pelotas-en-la-pista-de-p%C3%A1del-azul.jpg?s=612x612&w=0&k=20&c=SKdeeGEcpZIxKbOUeCuEzBHcLD8CUOsNtMsZ-r9rLq4=',
  },
  {
    name: 'Running',
    desc: 'Ligereza y velocidad',
    img: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Casual',
    desc: 'Estilo urbano diario',
    img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCdy3Ivso3xovtWwvgsfqqfuDs_JVESWaAdDTB-vuXZQ&s=10',
  },
  {
    name: 'Training',
    desc: 'Gimnasio y boxeo',
    img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
  },
];

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Under Armour HOVR Phantom 3',
    description: 'Amortiguación UA HOVR reactiva con tejido IntelliKnit transpirable.',
    price: 890000,
    discount_percent: 15,
    category: 'Calzados',
    sport: 'Running',
    brand: 'Under Armour',
    section: 'newly_dropped',
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    sizes: ['39', '40', '41', '42', '43'],
    stock: 10,
  },
  {
    id: '2',
    name: 'Adidas Spezial Handball',
    description: 'Gamuza suave en tonos tierra con las icónicas 3 franjas y suela caramelo.',
    price: 780000,
    discount_percent: 0,
    category: 'Calzados',
    sport: 'Casual',
    brand: 'Adidas',
    section: 'newly_dropped',
    image_url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80',
    sizes: ['38', '39', '40', '41', '42'],
    stock: 8,
  },
  {
    id: '3',
    name: 'Joma Top Flex Futsal',
    description: 'Calzado profesional de piel flexible de alta resistencia y tracción indoor.',
    price: 540000,
    discount_percent: 10,
    category: 'Calzados',
    sport: 'Futsal',
    brand: 'Joma',
    section: 'newly_dropped',
    image_url: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80',
    sizes: ['39', '40', '41', '42'],
    stock: 6,
  },
  {
    id: '4',
    name: 'Guantes Everlast Pro Style Elite',
    description: 'Acolchado de espuma de celda cerrada con ventilación EverCool.',
    price: 360000,
    discount_percent: 0,
    category: 'Accesorios',
    sport: 'Training',
    brand: 'Everlast',
    section: 'summer_collection',
    image_url: 'https://images.unsplash.com/photo-1583473848882-f9a5bc7fd2ee?auto=format&fit=crop&w=800&q=80',
    sizes: ['12 oz', '14 oz', '16 oz'],
    stock: 5,
  },
  {
    id: '5',
    name: 'Remera Under Armour HeatGear',
    description: 'Tejido ultraligero que absorbe el sudor y seca rápido.',
    price: 250000,
    discount_percent: 0,
    category: 'Prendas',
    sport: 'Training',
    brand: 'Under Armour',
    section: 'summer_collection',
    image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 12,
  },
  {
    id: '6',
    name: 'Bolso Deportivo Adidas Duffel M',
    description: 'Compartimento ventilado para calzado y base revestida resistente.',
    price: 320000,
    discount_percent: 20,
    category: 'Accesorios',
    sport: 'Fútbol',
    brand: 'Adidas',
    section: 'summer_collection',
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    sizes: ['Único'],
    stock: 4,
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [taxonomies, setTaxonomies] = useState<CatalogTaxonomy[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<string>('Todas');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [selectedSport, setSelectedSport] = useState<string>('Todas');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyPromos, setOnlyPromos] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'recent' | 'price_asc' | 'price_desc'>('recent');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const { totalItems, setIsOpen } = useCart();

  useEffect(() => {
    async function fetchData() {
      const [{ data: prodData }, { data: taxData }] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('catalog_taxonomies').select('*').order('created_at', { ascending: true }),
      ]);
      if (prodData && prodData.length > 0) {
        setProducts(prodData);
      }
      if (taxData) {
        setTaxonomies(taxData);
      }
    }
    fetchData();
  }, []);

  // Deportes: combina los 7 deportes base con los nuevos agregados desde /admin
  const customSports = taxonomies.filter((t) => t.type === 'sport');
  const allSports = [
    ...SPORTS.map((baseSport) => {
      const edited = customSports.find(
        (cs) => cs.name.toLowerCase() === baseSport.name.toLowerCase()
      );
      return edited
        ? {
            name: edited.name,
            desc: edited.tagline || baseSport.desc,
            img: edited.image_url || baseSport.img,
          }
        : baseSport;
    }),
    ...customSports
      .filter((cs) => !SPORTS.some((s) => s.name.toLowerCase() === cs.name.toLowerCase()))
      .map((cs) => ({
        name: cs.name,
        desc: cs.tagline || `Artículos de ${cs.name}`,
        img:
          cs.image_url ||
          'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
      })),
  ];

  // Marcas: combina las 8 marcas base con las nuevas creadas desde /admin o en productos
  const customBrands = taxonomies.filter((t) => t.type === 'brand');
  const allBrands = Array.from(
    new Set([
      ...DEFAULT_BRANDS,
      ...customBrands.map((b) => b.name),
      ...products.map((p) => p.brand?.trim()).filter(Boolean),
    ])
  );

  // Tarjetas de Marcas Oficiales (prioriza imagen personalizada si se editó/creó en /admin)
  const allBrandCards = allBrands.map((brandName) => {
    const customMatch = customBrands.find(
      (cb) => cb.name.toLowerCase() === brandName.toLowerCase()
    );
    if (customMatch) {
      return {
        name: customMatch.name,
        tagline: customMatch.tagline || `Colección oficial ${customMatch.name} en VALDSTORE.`,
        img: customMatch.image_url,
      };
    }

    const existing = BRAND_CARDS.find(
      (c) => c.name.toLowerCase() === brandName.toLowerCase()
    );
    if (existing) return existing;

    const sampleProduct = products.find(
      (p) => p.brand.toLowerCase() === brandName.toLowerCase()
    );
    return {
      name: brandName,
      tagline: `Colección oficial ${brandName} disponible en VALDSTORE.`,
      img:
        sampleProduct?.image_url ||
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    };
  });

  const filteredProducts = products
    .filter((p) => {
      const matchesBrand =
        selectedBrand === 'Todas' || p.brand.toLowerCase() === selectedBrand.toLowerCase();
      const matchesCategory =
        selectedCategory === 'Todos' || p.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSport =
        selectedSport === 'Todas' || (p.sport || '').toLowerCase() === selectedSport.toLowerCase();
      const matchesStock = !onlyInStock || (p.stock ?? 1) > 0;
      const matchesPromo = !onlyPromos || (p.discount_percent ?? 0) > 0;
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.sport || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return (
        matchesBrand &&
        matchesCategory &&
        matchesSport &&
        matchesStock &&
        matchesPromo &&
        matchesSearch
      );
    })
    .sort((a, b) => {
      const priceA = Math.round(a.price * (1 - (a.discount_percent ?? 0) / 100));
      const priceB = Math.round(b.price * (1 - (b.discount_percent ?? 0) / 100));
      if (sortBy === 'price_asc') return priceA - priceB;
      if (sortBy === 'price_desc') return priceB - priceA;
      return 0;
    });

  const hasActiveFilters =
    selectedBrand !== 'Todas' ||
    selectedCategory !== 'Todos' ||
    selectedSport !== 'Todas' ||
    onlyInStock ||
    onlyPromos ||
    searchQuery.trim() !== '';

  const clearAllFilters = () => {
    setSelectedBrand('Todas');
    setSelectedCategory('Todos');
    setSelectedSport('Todas');
    setOnlyInStock(false);
    setOnlyPromos(false);
    setSortBy('recent');
    setSearchQuery('');
  };

  const goToCategory = (e: React.MouseEvent, category: string) => {
    e.preventDefault();
    setSelectedCategory(category);
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-espresso-dark overflow-x-hidden">
      {/* 1. HERO SECTION EDITORIAL LIMPIO + NAVBAR */}
      <header className="relative bg-gradient-to-br from-[#5C4938] via-[#8E7A66] to-[#D9CFC1] text-cream-light overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#CFC4B4]/75 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-6">
          {/* Navbar */}
          <nav className="relative z-30 flex items-center justify-between mb-4 lg:-mb-12">
            <a href="#" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cream-light flex items-center justify-center p-1.5 overflow-hidden">
                <img src="/logo.png" alt="VALDSTORE" className="object-contain w-full h-full" />
              </div>
              <span className="font-bold tracking-wider text-lg text-cream-light">VALDSTORE</span>
            </a>

            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-cream-light/95">
              <a
                href="#catalogo"
                onClick={(e) => goToCategory(e, 'Calzados')}
                className="hover:text-white transition cursor-pointer"
              >
                Calzados
              </a>
              <a
                href="#catalogo"
                onClick={(e) => goToCategory(e, 'Prendas')}
                className="hover:text-white transition cursor-pointer"
              >
                Prendas
              </a>
              <a
                href="#catalogo"
                onClick={(e) => goToCategory(e, 'Accesorios')}
                className="hover:text-white transition cursor-pointer"
              >
                Accesorios
              </a>
              <a href="#disciplinas" className="hover:text-white transition">Deportes</a>
              <a href="#marcas" className="hover:text-white transition">Marcas</a>
            </div>

            <div className="flex items-center gap-3">
              {showSearch && (
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  placeholder="Buscar producto, marca o deporte..."
                  className="bg-cream-light text-espresso-dark placeholder:text-text-muted text-xs px-3.5 py-2 rounded-full outline-none w-44 md:w-56"
                />
              )}
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="p-2 hover:bg-white/10 rounded-full transition cursor-pointer"
                aria-label="Buscar"
              >
                <Search className="w-5 h-5 text-cream-light" />
              </button>
              <button
                onClick={() => setIsOpen(true)}
                className="relative p-2 hover:bg-white/10 rounded-full transition cursor-pointer"
                aria-label="Abrir carrito"
              >
                <ShoppingBag className="w-5 h-5 text-cream-light" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-cream-light text-espresso-dark text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </nav>

          {/* Hero Grid 2 Columnas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 pt-8 pb-12 lg:py-28 space-y-6 relative z-20">
              <h1 className="font-serif text-5xl sm:text-6xl xl:text-[68px] font-bold leading-[1.03] tracking-tight text-cream-light">
                Prendas, Calzados y Accesorios Que Definen Tu Estilo Diario
              </h1>

              <p className="text-cream-light/90 text-base md:text-lg max-w-md leading-relaxed">
                Calzados, prendas y accesorios originales de{' '}
                <strong className="text-white">
                  Under Armour, Adidas, Joma, Everlast, Ecco, Aldo, Hush Puppies y Topper
                </strong>.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="#catalogo"
                  className="inline-block bg-cream-light hover:bg-white text-espresso-dark font-semibold text-sm px-8 py-3.5 rounded-xl transition shadow-sm"
                >
                  Comprar Ahora
                </a>
                <a
                  href="#catalogo"
                  onClick={(e) => {
                    e.preventDefault();
                    setOnlyPromos(true);
                    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 bg-espresso-dark/70 hover:bg-espresso-dark text-cream-light border border-cream-light/25 font-semibold text-sm px-6 py-3.5 rounded-xl transition cursor-pointer"
                >
                  Ver Ofertas
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 self-end">
              <Hero3DShowcase />
            </div>
          </div>
        </div>
      </header>

      {/* 2. CINTA INFINITA DE MARCAS (DINÁMICA) */}
      <div className="bg-espresso-dark text-cream-light py-4 border-y border-espresso-surface overflow-hidden">
        <div className="animate-marquee flex items-center gap-12">
          {[...allBrands, ...allBrands, ...allBrands].map((brand, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSelectedBrand(brand);
                document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-12 text-sm md:text-base font-bold tracking-[0.22em] uppercase text-cream-light/85 hover:text-white transition cursor-pointer"
            >
              <span>{brand}</span>
              <span className="text-brand-bronze">✦</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. SECCIÓN DE DEPORTES / DISCIPLINAS (DINÁMICA) */}
      <section id="disciplinas" className="max-w-7xl mx-auto px-6 pt-16 pb-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-espresso-dark">
              Compra Por Deporte
            </h2>
            <p className="text-sm text-text-muted mt-1">
              Selecciona tu deporte para filtrar automáticamente el catálogo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5">
          {allSports.map((sport) => {
            const isActive = selectedSport === sport.name;
            return (
              <button
                key={sport.name}
                onClick={() => {
                  setSelectedSport(isActive ? 'Todas' : sport.name);
                  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`relative h-48 rounded-2xl overflow-hidden text-left p-4 flex flex-col justify-end group transition cursor-pointer ${
                  isActive ? 'ring-3 ring-brand-bronze scale-[1.02]' : ''
                }`}
              >
                <img
                  src={sport.img}
                  alt={sport.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div
                  className={`absolute inset-0 transition-colors ${
                    isActive
                      ? 'bg-gradient-to-t from-brand-bronze/95 via-espresso-dark/45 to-transparent'
                      : 'bg-gradient-to-t from-espresso-dark/90 via-espresso-dark/35 to-transparent'
                  }`}
                />
                <div className="relative z-10">
                  <span className="font-serif text-lg font-bold text-cream-light block leading-tight">
                    {sport.name}
                  </span>
                  <span className="text-[11px] text-cream-light/80 line-clamp-1 mt-0.5 block">
                    {sport.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. CATÁLOGO PRINCIPAL CON BARRA DE FILTRO PROFESIONAL */}
      <section id="catalogo" className="max-w-7xl mx-auto px-6 py-12 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-espresso-dark">
              Catálogo Oficial VALDSTORE
            </h2>
            <p className="text-sm text-text-muted mt-1">
              Mostrando <strong className="text-espresso-dark">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'producto disponible' : 'productos disponibles'}
            </p>
          </div>

          {/* Pestañas limpias de Tipo de Producto */}
          <div className="inline-flex bg-card-surface p-1.5 rounded-2xl border border-sand-badge/60 self-start md:self-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 sm:px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-espresso-dark text-cream-light shadow-xs'
                    : 'text-text-muted hover:text-espresso-dark'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Barra de Control Compacta (Buscador + Selectores + En Oferta + En Stock) */}
        <div className="bg-card-surface/90 border border-sand-badge/70 rounded-2xl p-3.5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Buscador directo */}
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar modelo, marca..."
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-sand-badge/70 rounded-xl text-xs text-espresso-dark placeholder:text-text-muted outline-none focus:border-espresso-dark"
            />
          </div>

          {/* Desplegable Deporte / Disciplina */}
          <div className="lg:col-span-2">
            <select
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
              aria-label="Filtrar por deporte"
              className="w-full px-3 py-2.5 bg-white border border-sand-badge/70 rounded-xl text-xs font-semibold text-espresso-dark outline-none focus:border-espresso-dark cursor-pointer"
            >
              <option value="Todas">Deporte: Todos</option>
              {allSports.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Desplegable Marca */}
          <div className="lg:col-span-2">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              aria-label="Filtrar por marca"
              className="w-full px-3 py-2.5 bg-white border border-sand-badge/70 rounded-xl text-xs font-semibold text-espresso-dark outline-none focus:border-espresso-dark cursor-pointer"
            >
              <option value="Todas">Marca: Todas</option>
              {allBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Desplegable Ordenar Precio */}
          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Ordenar productos"
              className="w-full px-3 py-2.5 bg-white border border-sand-badge/70 rounded-xl text-xs font-semibold text-espresso-dark outline-none focus:border-espresso-dark cursor-pointer"
            >
              <option value="recent">Orden: Recientes</option>
              <option value="price_asc">Precio: Menor a Mayor</option>
              <option value="price_desc">Precio: Mayor a Menor</option>
            </select>
          </div>

          {/* Botones Toggle: En Oferta + Solo en Stock */}
          <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOnlyPromos(!onlyPromos)}
              className={`py-2.5 px-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                onlyPromos
                  ? 'bg-brand-bronze text-white border-brand-bronze'
                  : 'bg-white text-espresso-dark border-sand-badge/70 hover:border-brand-bronze'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              {onlyPromos ? '✓ Ofertas' : 'En Oferta'}
            </button>

            <button
              type="button"
              onClick={() => setOnlyInStock(!onlyInStock)}
              className={`py-2.5 px-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                onlyInStock
                  ? 'bg-espresso-dark text-cream-light border-espresso-dark'
                  : 'bg-white text-espresso-dark border-sand-badge/70 hover:border-espresso-dark'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {onlyInStock ? '✓ Stock' : 'En Stock'}
            </button>
          </div>
        </div>

        {/* Etiquetas (Chips) de Filtros Activos */}
        {hasActiveFilters && (
          <div className="flex items-center flex-wrap gap-2 mb-6">
            <span className="text-xs text-text-muted">Filtros activos:</span>

            {selectedCategory !== 'Todos' && (
              <button
                onClick={() => setSelectedCategory('Todos')}
                className="inline-flex items-center gap-1.5 bg-espresso-dark text-cream-light text-xs font-medium px-3 py-1 rounded-full cursor-pointer"
              >
                {selectedCategory} <X className="w-3 h-3" />
              </button>
            )}

            {selectedSport !== 'Todas' && (
              <button
                onClick={() => setSelectedSport('Todas')}
                className="inline-flex items-center gap-1.5 bg-brand-bronze text-white text-xs font-medium px-3 py-1 rounded-full cursor-pointer"
              >
                {selectedSport} <X className="w-3 h-3" />
              </button>
            )}

            {selectedBrand !== 'Todas' && (
              <button
                onClick={() => setSelectedBrand('Todas')}
                className="inline-flex items-center gap-1.5 bg-espresso-surface text-cream-light text-xs font-medium px-3 py-1 rounded-full cursor-pointer"
              >
                {selectedBrand} <X className="w-3 h-3" />
              </button>
            )}

            {onlyPromos && (
              <button
                onClick={() => setOnlyPromos(false)}
                className="inline-flex items-center gap-1.5 bg-brand-bronze text-white text-xs font-medium px-3 py-1 rounded-full cursor-pointer"
              >
                En Oferta <X className="w-3 h-3" />
              </button>
            )}

            {onlyInStock && (
              <button
                onClick={() => setOnlyInStock(false)}
                className="inline-flex items-center gap-1.5 bg-cream-light text-espresso-dark text-xs font-medium px-3 py-1 rounded-full cursor-pointer"
              >
                Disponibles <X className="w-3 h-3" />
              </button>
            )}

            {searchQuery.trim() !== '' && (
              <button
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1.5 bg-cream-light text-espresso-dark text-xs font-medium px-3 py-1 rounded-full cursor-pointer"
              >
                “{searchQuery}” <X className="w-3 h-3" />
              </button>
            )}

            <button
              onClick={clearAllFilters}
              className="text-xs font-semibold text-brand-bronze hover:underline ml-1 cursor-pointer"
            >
              Limpiar todo
            </button>
          </div>
        )}

        {/* Grilla de Productos */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-card-surface rounded-3xl">
            <p className="font-serif text-xl font-bold text-espresso-dark mb-2">
              No encontramos productos con esa combinación
            </p>
            <button
              onClick={clearAllFilters}
              className="mt-2 bg-espresso-dark text-cream-light text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(prod) => setActiveProduct(prod)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. BENTO GRID: CATEGORÍAS DE PRODUCTO */}
      <section id="colecciones" className="max-w-7xl mx-auto px-6 py-14 w-full">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-espresso-dark mb-2">
            Explora Por Tipo de Producto
          </h2>
          <p className="text-sm text-text-muted">
            Calzados especializados, indumentaria técnica y accesorios originales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Calzados */}
          <div className="relative rounded-3xl overflow-hidden min-h-[420px] bg-hero-taupe p-8 flex flex-col justify-end text-white group">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_2BFj4gJBmjEaLSsufK0e3ZfQFaz8AbfDVYDR3NQjVg&s=10"
              alt="Calzados Deportivos y Casuales"
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso-dark/80 via-transparent to-transparent" />
            <div className="relative z-10">
              <h3 className="font-serif text-3xl font-bold text-cream-light mb-3">
                Calzados y Botines
              </h3>
              <a
                href="#catalogo"
                onClick={(e) => goToCategory(e, 'Calzados')}
                className="inline-block bg-cream-light hover:bg-white text-espresso-dark text-xs font-bold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Ver Calzados
              </a>
            </div>
          </div>

          {/* Prendas y Accesorios */}
          <div className="grid grid-rows-2 gap-6">
            <div className="relative rounded-3xl overflow-hidden min-h-[200px] bg-sand-badge p-8 flex flex-col justify-center text-white group">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU1r3aful4FMHXY_ZhF0j9TGPc48mcUfKD6-EiLAUz7Q&s=10"
                alt="Prendas Deportivas"
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-espresso-dark/40" />
              <div className="relative z-10">
                <h3 className="font-serif text-2xl font-bold text-cream-light mb-2">
                  Prendas Deportivas
                </h3>
                <a
                  href="#catalogo"
                  onClick={(e) => goToCategory(e, 'Prendas')}
                  className="inline-block bg-cream-light hover:bg-white text-espresso-dark text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                >
                  Ver Indumentaria
                </a>
              </div>
            </div>

            <div className="relative rounded-3xl overflow-hidden min-h-[200px] bg-card-surface p-8 flex flex-col justify-center text-white group">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAN-IXSNL8aeaOKqKSPZX0NXiRo2DkLBy3Pxle3it4hw&s=10"
                alt="Accesorios y Equipamiento"
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-espresso-dark/45" />
              <div className="relative z-10">
                <h3 className="font-serif text-2xl font-bold text-cream-light mb-2">
                  Accesorios & Equipamiento
                </h3>
                <a
                  href="#catalogo"
                  onClick={(e) => goToCategory(e, 'Accesorios')}
                  className="inline-block bg-cream-light hover:bg-white text-espresso-dark text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                >
                  Ver Accesorios
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. TARJETAS DE MARCAS OFICIALES (DINÁMICAS) */}
      <section id="marcas" className="max-w-7xl mx-auto px-6 py-12 w-full">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-espresso-dark mb-2">
            Marcas Oficiales
          </h2>
          <p className="text-sm text-text-muted">
            Trabajamos con marcas líderes en rendimiento deportivo y calzado casual.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {allBrandCards.map((item) => (
            <div
              key={item.name}
              className="relative rounded-3xl overflow-hidden h-72 bg-espresso-dark p-6 flex flex-col justify-between text-white group"
            >
              <img
                src={item.img}
                alt={item.name}
                className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso-dark/90 via-espresso-dark/25 to-black/20" />
              <span className="relative z-10 font-bold tracking-widest uppercase text-xs bg-cream-light/20 backdrop-blur-xs self-start px-3 py-1 rounded-full">
                {item.name}
              </span>
              <div className="relative z-10">
                <p className="text-sm text-cream-light/90 leading-snug mb-4">{item.tagline}</p>
                <a
                  href="#catalogo"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedBrand(item.name);
                    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-block bg-cream-light hover:bg-white text-espresso-dark text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                >
                  Ver {item.name}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. BANNER CTA FINAL */}
      <section className="max-w-7xl mx-auto px-6 pt-8 pb-20 w-full">
        <div className="relative rounded-3xl overflow-hidden h-80 bg-espresso-dark flex items-center justify-center text-center px-6">
          <img
            src="https://cdn.runrepeat.com/storage/gallery/buying_guide_primary/27/best-under-armour-running-shoes-25070690-main.jpg"
            alt="VALDSTORE Banner"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="relative z-10 max-w-2xl">
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-cream-light mb-6 leading-tight">
              Equípate Para Cada Deporte En VALDSTORE.
            </h2>
            <a
              href="#catalogo"
              className="inline-flex items-center gap-2 bg-cream-light hover:bg-white text-espresso-dark font-semibold text-sm px-8 py-3.5 rounded-xl transition shadow-md"
            >
              Pedir por WhatsApp <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 8. FOOTER OSCURO (ESPRESSO DARK) */}
      <footer className="bg-espresso-dark text-cream-light pt-16 pb-10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-espresso-surface">
          <div className="md:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cream-light p-1.5 flex items-center justify-center">
                <img src="/logo.png" alt="VALDSTORE" className="object-contain w-full h-full" />
              </div>
              <span className="font-bold tracking-wider text-xl text-cream-light">VALDSTORE</span>
            </div>
            <p className="text-sm text-cream-light/70 max-w-sm leading-relaxed">
              Calzados, prendas y accesorios originales para Fútbol, Futsal, Basket, Pádel, Running, Casual y Training.
            </p>
          </div>

          <div>
            <h4 className="font-serif font-bold text-lg text-cream-light mb-4">Deportes</h4>
            <ul className="space-y-2 text-sm text-cream-light/70">
              {allSports.map((s) => (
                <li key={s.name}>
                  <a
                    href="#catalogo"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedSport(s.name);
                      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-cream-light transition cursor-pointer"
                  >
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-bold text-lg text-cream-light mb-4">Marcas</h4>
            <ul className="space-y-2 text-sm text-cream-light/70">
              {allBrands.map((b) => (
                <li key={b}>
                  <a
                    href="#catalogo"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedBrand(b);
                      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-cream-light transition cursor-pointer"
                  >
                    {b}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-cream-light/50 gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <p>© 2026 VALDSTORE. Todos los derechos reservados.</p>
            <span className="hidden sm:inline text-cream-light/25">•</span>
            <p className="flex items-center gap-1.5">
              <span>Hecho por</span>
              <a
                href={`https://wa.me/595972416624?text=${encodeURIComponent(
                  '¡Hola NodoLanding! Vi la tienda de VALDSTORE y me interesa crear una web similar.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-cream-light/85 hover:text-white underline decoration-brand-bronze underline-offset-4 transition group"
              >
                <img
                  src="/nodolanding-logo.jpeg"
                  alt="NodoLanding"
                  className="w-4 h-4 rounded-xs object-contain opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-transform"
                />
                <span>NodoLanding</span>
              </a>
            </p>
          </div>

          <div className="flex gap-2.5">
            <a
              href="https://www.instagram.com/valdstore_/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 rounded-full bg-espresso-surface hover:bg-brand-bronze text-cream-light transition"
            >
              Instagram
            </a>
            <a
              href="https://www.tiktok.com/@valdstorepy?lang=es"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 rounded-full bg-espresso-surface hover:bg-brand-bronze text-cream-light transition"
            >
              TikTok
            </a>
            <a
              href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 rounded-full bg-espresso-surface hover:bg-brand-bronze text-cream-light transition"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </footer>

      {/* MODAL DETALLADO DE PRODUCTO CON ANIMACIÓN */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}