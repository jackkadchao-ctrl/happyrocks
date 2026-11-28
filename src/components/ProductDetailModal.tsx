import { useEffect, useState } from 'react';
import { Minus, Plus, Shuffle, Smile, X } from 'lucide-react';
import { RockProduct, RockVariant } from '../data/rocks';
import { SpecimenImage } from './SpecimenImage';
import { FaceGlyph, ROCK_FACE_OPTIONS, RockFaceId } from './RockFaceOverlay';

const SUGGESTED_ROCK_NAMES = [
  'Bato',
  'Greg',
  'Mateo',
  'Pebbles',
  'Chalky',
  'Barnaby',
  'Bong',
  'Toby',
  'Lump',
  'Dante',
  'Milo',
  'Stony',
];

interface ProductDetailModalProps {
  product: RockProduct | null;
  defaultFace?: RockFaceId;
  onClose: () => void;
  onAddToCart: (
    product: RockProduct,
    variant: RockVariant,
    quantity: number,
    pouch: boolean,
    rockName?: string,
    face?: RockFaceId
  ) => void;
}

export function ProductDetailModal({
  product,
  defaultFace = 'none',
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [includePouch, setIncludePouch] = useState(false);
  const [rockName, setRockName] = useState('');
  const [selectedFace, setSelectedFace] = useState<RockFaceId>(defaultFace);

  useEffect(() => {
    if (product) {
      const defaultVariant = product.variants[1] ?? product.variants[0];
      setSelectedVariantId(defaultVariant.id);
      setQuantity(1);
      setIncludePouch(false);
      setRockName('');
      setSelectedFace(defaultFace);
    }
  }, [product, defaultFace]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.basePrice + activeVariant.priceDelta + (includePouch ? 5 : 0);

  const handleSuggestName = () => {
    const candidates = SUGGESTED_ROCK_NAMES.filter(
      (n) => n.toLowerCase() !== rockName.trim().toLowerCase()
    );
    const next = candidates[Math.floor(Math.random() * candidates.length)] ?? 'Bato';
    setRockName(next);
  };

  const handleConfirmAdd = () => {
    onAddToCart(product, activeVariant, quantity, includePouch, rockName.trim(), selectedFace);
    onClose();
  };

  const activeFaceLabel =
    selectedFace === 'none'
      ? null
      : ROCK_FACE_OPTIONS.find((f) => f.id === selectedFace)?.label ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#22211E] border border-[#F4F5F1]/14 rounded-xl shadow-2xl overflow-hidden my-auto text-[#F4F5F1]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close specimen details"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-lg bg-[#171614]/90 border border-[#F4F5F1]/15 text-[#F4F5F1] hover:bg-[#2F2D29] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6BC7A]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          {/* Left: Gallery */}
          <div className="bg-[#131210] flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#F4F5F1]/12">
            <div className="aspect-[4/3] md:aspect-auto md:h-full w-full overflow-hidden">
              <SpecimenImage
                src={product.image}
                alt={`${product.name} on natural grass`}
                title={product.name}
                face={selectedFace}
                rockId={product.id}
                isTrio={product.category === 'Sets'}
                modalFace
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-6 py-4 border-t border-[#F4F5F1]/10 flex items-center justify-between text-xs text-[#C9CCC3] font-mono tabular-nums gap-2">
              <span>{product.sku}</span>
              <span className="truncate">
                {rockName.trim()
                  ? `Tag: "${rockName.trim()}"${activeFaceLabel ? ` · ${activeFaceLabel}` : ''}`
                  : activeFaceLabel
                    ? `Marker face: ${activeFaceLabel}`
                    : 'Unpolished · Washed in tap water'}
              </span>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#C9CCC3] mb-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.origin}</span>
              </div>

              <div className="flex items-baseline justify-between gap-4 mb-3">
                <h2
                  id="pdp-title"
                  className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F4F5F1]"
                >
                  {product.name}
                </h2>
                <span className="font-mono text-xl font-medium text-[#F4F5F1] tabular-nums shrink-0">
                  ₱{unitPrice.toLocaleString('en-PH')}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#D6D9D1] mb-5">{product.description}</p>

              {/* Size / Mass Variant Selector */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs text-[#C9CCC3] mb-2">
                  <span className="font-medium text-[#F4F5F1]">Specimen Size</span>
                  <span className="font-mono tabular-nums">
                    {activeVariant.weightGrams} g · {activeVariant.dimensions}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`px-3 py-2.5 text-left rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6BC7A] ${
                          isSelected
                            ? 'border-[#D6BC7A] bg-[#D6BC7A] text-[#151613]'
                            : 'border-[#F4F5F1]/14 bg-[#171614] text-[#F4F5F1] hover:border-[#F4F5F1]/35'
                        }`}
                      >
                        <div className="text-xs font-semibold whitespace-nowrap truncate">
                          {variant.label}
                        </div>
                        <div
                          className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                            isSelected ? 'text-[#151613]/80' : 'text-[#C9CCC3]'
                          }`}
                        >
                          {variant.weightGrams} g
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Put a Smile / Choose Face */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-[#F4F5F1]">Put a Smile on It</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedFace((curr) => (curr === 'none' ? 'classic' : 'none'))
                    }
                    className="inline-flex items-center gap-1 text-xs text-[#D6BC7A] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <Smile className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{selectedFace === 'none' ? 'Add Smile' : 'Remove Face'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {ROCK_FACE_OPTIONS.map((faceOption) => {
                    const isSelected = selectedFace === faceOption.id;
                    return (
                      <button
                        key={faceOption.id}
                        type="button"
                        onClick={() => setSelectedFace(faceOption.id)}
                        title={faceOption.label}
                        className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#D6BC7A] bg-[#D6BC7A] text-[#151613]'
                            : 'border-[#F4F5F1]/14 bg-[#171614] text-[#F4F5F1] hover:border-[#F4F5F1]/35'
                        }`}
                      >
                        <FaceGlyph
                          face={faceOption.id}
                          inkTone={isSelected ? 'dark' : 'light'}
                          className="w-7 h-6"
                        />
                        <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap truncate max-w-full">
                          {faceOption.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name Your Rock */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="rock-name-input" className="font-medium text-[#F4F5F1]">
                    Name Your Rock (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={handleSuggestName}
                    className="inline-flex items-center gap-1 text-xs text-[#D6BC7A] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3" aria-hidden="true" />
                    <span>Suggest Name</span>
                  </button>
                </div>
                <input
                  id="rock-name-input"
                  type="text"
                  maxLength={32}
                  value={rockName}
                  onChange={(e) => setRockName(e.target.value)}
                  placeholder="e.g., Bato, Greg, Mateo..."
                  className="w-full h-10 px-3 rounded-lg border border-[#F4F5F1]/16 bg-[#171614] text-sm text-[#F4F5F1] placeholder:text-[#94968F] focus:outline-none focus:border-[#D6BC7A]"
                />
                {rockName.trim() && (
                  <p className="text-[11px] text-[#C9CCC3] mt-1.5">
                    Written on the box sticker:{' '}
                    <span className="text-[#F4F5F1] font-medium">
                      Hello, my name is {rockName.trim()}
                    </span>
                  </p>
                )}
              </div>

              {/* Packaging option */}
              <div className="mb-4">
                <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#F4F5F1]/14 bg-[#171614] cursor-pointer hover:border-[#F4F5F1]/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={includePouch}
                      onChange={(e) => setIncludePouch(e.target.checked)}
                      className="w-4 h-4 accent-[#D6BC7A] rounded cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-semibold text-[#F4F5F1]">
                        Include unbleached canvas drawstring pouch
                      </div>
                      <div className="text-xs text-[#C9CCC3]">
                        Useful if carrying in a bag or pocket
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#F4F5F1] shrink-0">
                    +₱5
                  </span>
                </label>
              </div>

              {/* Geological Spec Table */}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[#F4F5F1]/12 text-xs">
                <div>
                  <dt className="text-[#C9CCC3]">Composition</dt>
                  <dd className="font-medium text-[#F4F5F1] mt-0.5">{product.composition}</dd>
                </div>
                <div>
                  <dt className="text-[#C9CCC3]">Mohs Hardness</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#F4F5F1] mt-0.5">
                    {product.mohs} / 10
                  </dd>
                </div>
                <div>
                  <dt className="text-[#C9CCC3]">Surface</dt>
                  <dd className="font-medium text-[#F4F5F1] mt-0.5">{product.surfaceFinish}</dd>
                </div>
                <div>
                  <dt className="text-[#C9CCC3]">Ordinary Use</dt>
                  <dd className="font-medium text-[#F4F5F1] mt-0.5">{product.suggestedUse}</dd>
                </div>
              </dl>
            </div>

            {/* Purchase Action Row */}
            <div className="pt-4 border-t border-[#F4F5F1]/12">
              <div className="flex items-center justify-between text-xs text-[#C9CCC3] mb-3">
                <span>Put in a box · Cebu (Talamban Christian School only)</span>
                <span className="font-mono tabular-nums">
                  Total: ₱{(unitPrice * quantity).toLocaleString('en-PH')}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#F4F5F1]/16 bg-[#171614] rounded-lg h-11">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-full flex items-center justify-center text-[#F4F5F1] hover:bg-[#2F2D29] rounded-l-lg transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-mono tabular-nums font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-full flex items-center justify-center text-[#F4F5F1] hover:bg-[#2F2D29] rounded-r-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmAdd}
                  className="flex-1 h-11 px-5 rounded-lg bg-[#D6BC7A] text-[#151613] text-sm font-semibold hover:bg-[#E3CB8E] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6BC7A]"
                >
                  Add to Box — ₱{(unitPrice * quantity).toLocaleString('en-PH')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
