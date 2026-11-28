import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Maximize2, Music, Search, ShoppingBag, Smile, Volume2, X } from 'lucide-react';
import {
  CATEGORIES,
  HERO_IMAGE,
  ROCK_CATALOG,
  ROCK_FACES,
  ROCK_POSTERS,
  RockCategory,
  RockFaceId,
  RockPoster,
  RockProduct,
  RockVariant,
} from './data/rocks';
import { SpecimenImage } from './components/SpecimenImage';
import { FaceGlyph, RockFaceOverlay } from './components/RockFaceOverlay';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { cozyAudio } from './utils/cozyAudio';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'weight-asc';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<RockCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [catalogFace, setCatalogFace] = useState<RockFaceId>('none');
  const [selectedProduct, setSelectedProduct] = useState<RockProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [scrollStratum, setScrollStratum] = useState<'grass' | 'dirt' | 'stone'>('grass');
  const [selectedPoster, setSelectedPoster] = useState<RockPoster | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = window.scrollY / scrollable;
      if (ratio < 0.28) {
        setScrollStratum('grass');
      } else if (ratio < 0.64) {
        setScrollStratum('dirt');
      } else {
        setScrollStratum('stone');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cozyAudio.pause();
    };
  }, []);

  useEffect(() => {
    if (!selectedPoster) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPoster(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPoster]);

  const handleToggleMusic = async () => {
    if (isMusicPlaying) {
      cozyAudio.pause();
      setIsMusicPlaying(false);
    } else {
      await cozyAudio.start();
      setIsMusicPlaying(true);
    }
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = ROCK_CATALOG.filter((rock) => {
      const matchesCategory = activeCategory === 'All' || rock.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        rock.name.toLowerCase().includes(query) ||
        rock.category.toLowerCase().includes(query) ||
        rock.origin.toLowerCase().includes(query) ||
        rock.suggestedUse.toLowerCase().includes(query) ||
        rock.shortNote.toLowerCase().includes(query)
      );
    });

    const getDefaultVariant = (r: RockProduct) => r.variants[1] ?? r.variants[0];

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) =>
          a.basePrice +
          getDefaultVariant(a).priceDelta -
          (b.basePrice + getDefaultVariant(b).priceDelta)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) =>
          b.basePrice +
          getDefaultVariant(b).priceDelta -
          (a.basePrice + getDefaultVariant(a).priceDelta)
      );
    }
    if (sortBy === 'weight-asc') {
      return [...list].sort(
        (a, b) => getDefaultVariant(a).weightGrams - getDefaultVariant(b).weightGrams
      );
    }
    return list;
  }, [activeCategory, searchQuery, sortBy]);

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (
    product: RockProduct,
    variant: RockVariant,
    quantity = 1,
    pouch = false,
    rockName = '',
    face: RockFaceId = catalogFace
  ) => {
    const trimmedName = rockName.trim();
    const key = `${product.id}__${variant.id}__${pouch ? 'pouch' : 'std'}__${
      trimmedName ? trimmedName.toLowerCase() : 'unnamed'
    }__${face}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          product,
          variant,
          quantity,
          pouch,
          rockName: trimmedName || undefined,
          face,
        },
      ];
    });

    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1400);
  };

  const handleQuickAdd = (product: RockProduct) => {
    const defaultVariant = product.variants[1] ?? product.variants[0];
    handleAddToCart(product, defaultVariant, 1, false, '', catalogFace);
  };

  const handleToggleSmiles = () => {
    setCatalogFace((curr) => (curr === 'none' ? 'classic' : 'none'));
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleUpdateRockName = (key: string, rockName: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, rockName } : item))
    );
  };

  const handleUpdateRockFace = (key: string, face: RockFaceId) => {
    setCartItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, face } : item))
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const headerBgClass =
    scrollStratum === 'grass'
      ? 'bg-[#192B16]/88'
      : scrollStratum === 'dirt'
        ? 'bg-[#281C12]/88'
        : 'bg-[#212326]/88';

  return (
    <div className="relative min-h-screen flex flex-col bg-strata-base text-[#F4F5F1]">
      {/* Scrollable Geological Strata Layers: Grass -> Dirt -> Stone */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        <div className="absolute inset-x-0 top-0 h-[36%] bg-layer-grass" />
        <div className="absolute inset-x-0 top-[26%] h-[46%] bg-layer-dirt" />
        <div className="absolute inset-x-0 top-[62%] bottom-0 bg-layer-stone" />
      </div>

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header
        className={`sticky top-0 z-30 ${headerBgClass} transition-colors duration-500 backdrop-blur-md border-b border-[#F4F5F1]/12`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#"
            className="font-display text-xl font-semibold tracking-tight text-[#F4F5F1] whitespace-nowrap shrink-0"
          >
            Plainstone
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C9CCC3]"
          >
            <a
              href="#catalog"
              className="hover:text-[#F4F5F1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Catalog
            </a>
            <a
              href="#grading"
              className="hover:text-[#F4F5F1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Grading
            </a>
            <a
              href="#posters"
              className="hover:text-[#F4F5F1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Posters
            </a>
            <a
              href="#care"
              className="hover:text-[#F4F5F1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Rock Care
            </a>
          </nav>

          {/* Zone 3: Cozy music toggle + primary bag action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleMusic}
              aria-pressed={isMusicPlaying}
              aria-label={isMusicPlaying ? 'Pause cozy music' : 'Play cozy music'}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6BC7A] ${
                isMusicPlaying
                  ? 'bg-[#121311]/70 border-[#D6BC7A] text-[#F4F5F1]'
                  : 'bg-[#121311]/45 border-[#F4F5F1]/16 text-[#C9CCC3] hover:text-[#F4F5F1] hover:border-[#F4F5F1]/35'
              }`}
            >
              {isMusicPlaying ? (
                <Volume2 className="w-3.5 h-3.5 text-[#D6BC7A]" aria-hidden="true" />
              ) : (
                <Music className="w-3.5 h-3.5 text-[#D6BC7A]" aria-hidden="true" />
              )}
              <span>{isMusicPlaying ? 'Cozy Music: On' : 'Cozy Music'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D6BC7A] text-[#151613] text-xs font-semibold hover:bg-[#E3CB8E] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6BC7A]"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono tabular-nums">Bag ({totalBagCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* Section 1: Storefront Hero */}
        <section className="max-w-6xl mx-auto px-6 pt-10 pb-14 lg:pt-14 lg:pb-20 border-b border-[#F4F5F1]/12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs text-[#C9CCC3] tracking-[0.01em] mb-4">
                  Put in boxes · Only in Cebu · Talamban Christian School only
                </p>
                <h1
                  className="font-display font-medium tracking-tight text-[#F4F5F1] text-balance leading-[1.08] mb-5"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.4rem)' }}
                >
                  Ordinary rocks, honestly cataloged.
                </h1>
                <p className="text-base leading-relaxed text-[#D6D9D1] max-w-[44ch] mb-8">
                  We get everyday cobbles, granite chunks, and flat slate straight from the campus
                  soil, put them in plain cardboard boxes, and hand them off only in Cebu at
                  Talamban Christian School.
                </p>

                <div className="flex flex-wrap items-center gap-4 mb-10">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#D6BC7A] text-[#151613] text-sm font-semibold hover:bg-[#E3CB8E] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Browse Catalog</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#grading"
                    className="px-3 py-2.5 text-sm font-medium text-[#F4F5F1] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Read Grading Standard
                  </a>
                </div>
              </div>

              <div className="pt-6 border-t border-[#F4F5F1]/12 grid grid-cols-2 gap-6 text-xs">
                <div>
                  <div className="font-mono tabular-nums text-base font-medium text-[#F4F5F1]">
                    4,820+
                  </div>
                  <div className="text-[#C9CCC3] mt-0.5">Boxed stones handed off on campus</div>
                </div>
                <div>
                  <div className="font-mono tabular-nums text-base font-medium text-[#F4F5F1]">
                    1 School
                  </div>
                  <div className="text-[#C9CCC3] mt-0.5">Talamban Christian School, Cebu only</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col">
              <div className="relative flex-1 rounded-xl overflow-hidden bg-[#101110]/65 border border-[#F4F5F1]/14">
                <SpecimenImage
                  src={HERO_IMAGE}
                  alt="Three ordinary rocks—a smooth gray river cobble, a speckled granite stone, and a flat charcoal slate piece—resting on natural green campus grass"
                  title="Three-Stone Field Set"
                  className="w-full h-full aspect-[4/3] lg:aspect-auto object-cover"
                />
                <RockFaceOverlay face={catalogFace} rockId={ROCK_CATALOG[5].id} size="card" />
              </div>
              <div className="mt-3 flex items-center justify-between gap-4 text-xs text-[#C9CCC3]">
                <span>
                  Assortment No. 01 · Cobble, granite, and slate gathered from the campus soil
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(ROCK_CATALOG[5])}
                  className="font-medium text-[#D6BC7A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Inspect Set (₱{ROCK_CATALOG[5].basePrice.toLocaleString('en-PH')})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Featured Collection Grid */}
        <section id="catalog" className="max-w-6xl mx-auto px-6 py-14 lg:py-20 border-b border-[#F4F5F1]/12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F4F5F1]">
                Available Specimens
              </h2>
              <p className="text-sm text-[#C9CCC3] mt-1.5">
                Every rock is put in a box for pickup only at Talamban Christian School in Cebu. Select any stone to pick a size and give it a name.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-[#C9CCC3]">
              Showing {filteredProducts.length} of {ROCK_CATALOG.length} specimens
            </div>
          </div>

          {/* Filter, Search, Sort & Smile Controls */}
          <div className="flex flex-col gap-4 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter rocks by geological class"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#101110]/65 border border-[#F4F5F1]/10 rounded-lg w-fit"
              >
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#121311]/46 text-[#F4F5F1] shadow-xs border border-[#F4F5F1]/12'
                          : 'text-[#C9CCC3] hover:text-[#F4F5F1]'
                      }`}
                    >
                      {category === 'All' ? 'All Rocks' : category}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleSmiles}
                  aria-pressed={catalogFace !== 'none'}
                  className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    catalogFace !== 'none'
                      ? 'bg-[#D6BC7A] border-[#D6BC7A] text-[#151613] hover:bg-[#E3CB8E]'
                      : 'bg-[#121311]/46 border-[#F4F5F1]/16 text-[#F4F5F1] hover:border-[#F4F5F1]/35'
                  }`}
                >
                  <Smile className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {catalogFace !== 'none' ? 'Smiles On Rocks: On' : 'Put Smiles on Rocks'}
                  </span>
                </button>

                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#94968F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by stone, spot, or use..."
                    aria-label="Search rocks"
                    className="w-full sm:w-60 h-10 pl-9 pr-3 rounded-lg border border-[#F4F5F1]/14 bg-[#121311]/46 text-sm text-[#F4F5F1] placeholder:text-[#94968F] focus:outline-none focus:border-[#D6BC7A]"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort specimens"
                  className="h-10 px-3 rounded-lg border border-[#F4F5F1]/14 bg-[#121311]/46 text-sm text-[#F4F5F1] focus:outline-none focus:border-[#D6BC7A] cursor-pointer"
                >
                  <option value="featured" className="bg-[#22211E] text-[#F4F5F1]">Sort: Featured</option>
                  <option value="price-asc" className="bg-[#22211E] text-[#F4F5F1]">Price: Low to High</option>
                  <option value="price-desc" className="bg-[#22211E] text-[#F4F5F1]">Price: High to Low</option>
                  <option value="weight-asc" className="bg-[#22211E] text-[#F4F5F1]">Weight: Light to Heavy</option>
                </select>
              </div>
            </div>

            {/* Face Picker Strip */}
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-[#121311]/46 border border-[#F4F5F1]/12">
              <span className="text-xs font-medium text-[#C9CCC3] px-1.5 whitespace-nowrap">
                Choose a face:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCatalogFace('none')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    catalogFace === 'none'
                      ? 'border-[#D6BC7A] bg-[#D6BC7A] text-[#151613]'
                      : 'border-[#F4F5F1]/12 bg-[#121311]/62 text-[#C9CCC3] hover:text-[#F4F5F1] hover:border-[#F4F5F1]/30'
                  }`}
                >
                  Plain
                </button>
                {ROCK_FACES.map((option) => {
                  const isActive = catalogFace === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setCatalogFace(option.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'border-[#D6BC7A] bg-[#D6BC7A] text-[#151613]'
                          : 'border-[#F4F5F1]/12 bg-[#121311]/62 text-[#C9CCC3] hover:text-[#F4F5F1] hover:border-[#F4F5F1]/30'
                      }`}
                    >
                      <FaceGlyph
                        face={option.id}
                        inkTone={isActive ? 'dark' : 'light'}
                        className="w-4 h-3.5 shrink-0"
                      />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 px-6 text-center bg-[#121311]/46 rounded-xl border border-[#F4F5F1]/12">
              <p className="font-display text-lg text-[#F4F5F1] mb-2">
                No ordinary rocks matched your search.
              </p>
              <p className="text-sm text-[#C9CCC3] mb-5">
                Try clearing your filter or searching for granite, slate, or cobble.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                  setSortBy('featured');
                }}
                className="px-4 py-2 rounded-lg bg-[#D6BC7A] text-[#151613] text-xs font-semibold hover:bg-[#E3CB8E] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((rock) => {
                const defaultVariant = rock.variants[1] ?? rock.variants[0];
                const displayPrice = rock.basePrice + defaultVariant.priceDelta;
                const isAdded = recentlyAddedId === rock.id;

                return (
                  <article
                    key={rock.id}
                    className="group flex flex-col bg-[#121311]/46 rounded-xl border border-[#F4F5F1]/12 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(rock)}
                      className="relative block aspect-[4/3] w-full bg-[#101110]/65 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6BC7A]"
                    >
                      <SpecimenImage
                        src={rock.image}
                        alt={`${rock.name} on green campus grass`}
                        title={rock.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <RockFaceOverlay face={catalogFace} rockId={rock.id} size="card" />
                    </button>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#C9CCC3] mb-1.5">
                          <span className="truncate">
                            {rock.category} ·{' '}
                            <span className="font-mono tabular-nums">
                              {defaultVariant.weightGrams} g
                            </span>{' '}
                            · Mohs <span className="font-mono tabular-nums">{rock.mohs}</span>
                          </span>
                          {rock.tag && (
                            <span className="text-[11px] font-medium text-[#D6BC7A] whitespace-nowrap shrink-0">
                              {rock.tag}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedProduct(rock)}
                          className="text-left cursor-pointer"
                        >
                          <h3 className="text-base font-semibold text-[#F4F5F1] group-hover:underline underline-offset-4">
                            {rock.name}
                          </h3>
                        </button>
                        <p className="text-xs text-[#C9CCC3] mt-1 leading-relaxed">
                          {rock.shortNote}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#F4F5F1]/10 flex items-center justify-between gap-3">
                        <div>
                          <span className="font-mono tabular-nums text-[15px] font-medium text-[#F4F5F1]">
                            ₱{displayPrice.toLocaleString('en-PH')}
                          </span>
                          <span className="text-[11px] text-[#C9CCC3] ml-1.5">
                            {defaultVariant.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(rock)}
                            className="px-3 py-2 text-xs font-medium text-[#C9CCC3] hover:text-[#F4F5F1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Name & Size
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(rock)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isAdded
                                ? 'bg-[#F4F5F1] text-[#151613]'
                                : 'bg-[#D6BC7A] text-[#151613] hover:bg-[#E3CB8E]'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <span>Add to Bag</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Grading Standard & Provenance Comparison */}
        <section id="grading" className="max-w-6xl mx-auto px-6 py-14 lg:py-20 border-b border-[#F4F5F1]/12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F4F5F1] text-balance">
                How we inspect an ordinary rock.
              </h2>
              <p className="text-sm leading-relaxed text-[#D6D9D1] mt-3 max-w-[44ch]">
                Every rock listed here is unexceptional by design. Before we put them in boxes, each
                piece is brushed free of loose dirt, rinsed in plain tap water, air-dried for 24
                hours, and checked so it does not crumble onto your desk.
              </p>
            </div>

            <div id="provenance" className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-[#121311]/46 border border-[#F4F5F1]/12">
                <div className="text-xs font-mono tabular-nums text-[#D6BC7A] mb-2">01.</div>
                <h3 className="text-sm font-semibold text-[#F4F5F1] mb-1.5">Dry Mass Check</h3>
                <p className="text-xs leading-relaxed text-[#C9CCC3]">
                  Weighed to the nearest 5 grams on an uncalibrated kitchen-grade scale after drying.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#121311]/46 border border-[#F4F5F1]/12">
                <div className="text-xs font-mono tabular-nums text-[#D6BC7A] mb-2">02.</div>
                <h3 className="text-sm font-semibold text-[#F4F5F1] mb-1.5">Surface Honesty</h3>
                <p className="text-xs leading-relaxed text-[#C9CCC3]">
                  No rotary tumblers, mineral oils, or clear acrylic sprays. What you touch is raw mineral.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#121311]/46 border border-[#F4F5F1]/12">
                <div className="text-xs font-mono tabular-nums text-[#D6BC7A] mb-2">03.</div>
                <h3 className="text-sm font-semibold text-[#F4F5F1] mb-1.5">Campus Soil Sourcing</h3>
                <p className="text-xs leading-relaxed text-[#C9CCC3]">
                  We get them straight from the campus soil, garden edges, and walkways at Talamban
                  Christian School.
                </p>
              </div>
            </div>
          </div>

          {/* Specimen Reference Table */}
          <div className="bg-[#121311]/46 rounded-xl border border-[#F4F5F1]/12 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F4F5F1]/10 flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-[#F4F5F1]">
                Standard Specimen Comparison
              </h3>
              <span className="text-xs text-[#C9CCC3]">Click any row to select size</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#F4F5F1]/10 text-[#C9CCC3] bg-[#121311]/62">
                    <th className="py-3 px-6 font-medium">SKU</th>
                    <th className="py-3 px-4 font-medium">Specimen</th>
                    <th className="py-3 px-4 font-medium">Class</th>
                    <th className="py-3 px-4 font-medium text-right">Standard Mass</th>
                    <th className="py-3 px-4 font-medium text-right">Mohs</th>
                    <th className="py-3 px-4 font-medium">Ordinary Use</th>
                    <th className="py-3 px-6 font-medium text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F5F1]/8">
                  {ROCK_CATALOG.map((rock) => {
                    const std = rock.variants[1] ?? rock.variants[0];
                    const price = rock.basePrice + std.priceDelta;
                    return (
                      <tr
                        key={rock.id}
                        onClick={() => setSelectedProduct(rock)}
                        className="hover:bg-white/[0.06] transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-6 font-mono tabular-nums text-[#C9CCC3]">
                          {rock.sku}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#F4F5F1] whitespace-nowrap">
                          {rock.name}
                        </td>
                        <td className="py-3.5 px-4 text-[#C9CCC3]">{rock.category}</td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-right text-[#F4F5F1]">
                          {std.weightGrams} g
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-right text-[#F4F5F1]">
                          {rock.mohs}
                        </td>
                        <td className="py-3.5 px-4 text-[#C9CCC3] whitespace-nowrap">
                          {rock.suggestedUse}
                        </td>
                        <td className="py-3.5 px-6 font-mono tabular-nums text-right font-medium text-[#F4F5F1]">
                          ₱{price.toLocaleString('en-PH')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 4: Posters About Rocks */}
        <section
          id="posters"
          className="max-w-6xl mx-auto px-6 py-14 lg:py-20 border-b border-[#F4F5F1]/12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F4F5F1]">
                Posters About Rocks
              </h2>
              <p className="text-sm text-[#C9CCC3] mt-1.5 max-w-[56ch]">
                Campus flyers promoting Plainstone alongside illustrated rock charts covering classes,
                Mohs hardness, and earth layers. Click any poster to view it full size.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#C9CCC3]">
              {ROCK_POSTERS.length} Posters
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {ROCK_POSTERS.map((poster) => (
              <article
                key={poster.id}
                className="group flex flex-col bg-[#121311]/46 rounded-xl border border-[#F4F5F1]/12 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPoster(poster)}
                  aria-label={`View full-size poster: ${poster.title}`}
                  className="relative block aspect-[3/4] w-full bg-[#101110]/65 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6BC7A]"
                >
                  <img
                    src={poster.image}
                    alt={poster.alt}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#151613]/85 border border-[#F4F5F1]/20 text-[11px] font-medium text-[#F4F5F1] opacity-90 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3 h-3 text-[#D6BC7A]" aria-hidden="true" />
                    <span>Inspect</span>
                  </span>
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono tabular-nums text-[#D6BC7A] mb-1">
                      {poster.code}
                    </div>
                    <h3 className="text-base font-semibold text-[#F4F5F1]">{poster.title}</h3>
                    <p className="text-xs text-[#C9CCC3] mt-1.5 leading-relaxed">
                      {poster.subtitle}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 5: How to Take Care of Your Rock */}
        <section id="care" className="max-w-6xl mx-auto px-6 py-14 lg:py-16">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F4F5F1]">
              How to Take Care of Your Rock
            </h2>
            <p className="text-sm text-[#C9CCC3] mt-1.5 max-w-[54ch]">
              Normal rocks last for millions of years on their own, so upkeep is minimal. Follow
              these four habits to keep yours clean and out of trouble indoors.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl bg-[#121311]/46 border border-[#F4F5F1]/12">
              <div className="text-xs font-mono tabular-nums text-[#D6BC7A] mb-2">01.</div>
              <h3 className="text-sm font-semibold text-[#F4F5F1] mb-1.5">
                Rinse With Water Only
              </h3>
              <p className="text-xs leading-relaxed text-[#C9CCC3]">
                If dust collects, rinse briefly under cool tap water and pat dry with a rag. Never
                use dish soap, wax, or oil—they leave a shiny residue.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121311]/46 border border-[#F4F5F1]/12">
              <div className="text-xs font-mono tabular-nums text-[#D6BC7A] mb-2">02.</div>
              <h3 className="text-sm font-semibold text-[#F4F5F1] mb-1.5">
                Watch Your Desks
              </h3>
              <p className="text-xs leading-relaxed text-[#C9CCC3]">
                Granite and river cobbles rate 6.0–6.5 on the Mohs scale and will scratch glass or
                lacquered wood if dragged. Lift the rock instead of sliding it.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121311]/46 border border-[#F4F5F1]/12">
              <div className="text-xs font-mono tabular-nums text-[#D6BC7A] mb-2">03.</div>
              <h3 className="text-sm font-semibold text-[#F4F5F1] mb-1.5">
                Keep Slate Dry
              </h3>
              <p className="text-xs leading-relaxed text-[#C9CCC3]">
                Layered slate and porous sandstone can stain if soaked in coffee or ink. Wipe spills
                promptly and let the stone air-dry flat on paper.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#121311]/46 border border-[#F4F5F1]/12">
              <div className="text-xs font-mono tabular-nums text-[#D6BC7A] mb-2">04.</div>
              <h3 className="text-sm font-semibold text-[#F4F5F1] mb-1.5">
                Rest Outside Anytime
              </h3>
              <p className="text-xs leading-relaxed text-[#C9CCC3]">
                Rocks do not need feeding or sunlight, though setting yours back in the dirt once in
                a while keeps it right at home. 30-day returns at school if it looks too shiny.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#F4F5F1]/12 bg-[#111315]/75">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#C9CCC3]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-medium text-[#F4F5F1]">Plainstone</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Plainstone Cebu · Talamban Christian School Only</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#catalog" className="hover:text-[#F4F5F1] transition-colors">
              Catalog
            </a>
            <a href="#grading" className="hover:text-[#F4F5F1] transition-colors">
              Grading Standard
            </a>
            <a href="#posters" className="hover:text-[#F4F5F1] transition-colors">
              Posters
            </a>
            <a href="#care" className="hover:text-[#F4F5F1] transition-colors">
              Rock Care
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="hover:text-[#F4F5F1] transition-colors cursor-pointer"
            >
              Open Box
            </button>
          </div>
        </div>
      </footer>

      {/* Poster Full-Size Preview Modal */}
      {selectedPoster && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="poster-modal-title"
          onClick={() => setSelectedPoster(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#22211E] border border-[#F4F5F1]/16 rounded-xl shadow-2xl overflow-hidden my-auto text-[#F4F5F1]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#F4F5F1]/12 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono tabular-nums text-[#D6BC7A]">
                  {selectedPoster.code}
                </div>
                <h2 id="poster-modal-title" className="font-display text-lg font-medium text-[#F4F5F1]">
                  {selectedPoster.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPoster(null)}
                aria-label="Close poster preview"
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#171614] border border-[#F4F5F1]/15 text-[#F4F5F1] hover:bg-[#2F2D29] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 sm:p-6 bg-[#131210] flex items-center justify-center">
              <img
                src={selectedPoster.image}
                alt={selectedPoster.alt}
                className="w-full max-h-[75vh] object-contain rounded-md shadow-lg"
              />
            </div>
            <div className="px-5 py-3.5 border-t border-[#F4F5F1]/12 text-xs text-[#C9CCC3]">
              {selectedPoster.subtitle}
            </div>
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        defaultFace={catalogFace}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateRockName={handleUpdateRockName}
        onUpdateRockFace={handleUpdateRockFace}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
