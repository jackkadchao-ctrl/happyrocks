import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, Shuffle, Trash2, X } from 'lucide-react';
import { RockProduct, RockVariant } from '../data/rocks';
import { SpecimenImage } from './SpecimenImage';
import { ROCK_FACE_OPTIONS, RockFaceId } from './RockFaceOverlay';

const SUGGESTED_NAMES = [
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

export interface CartItem {
  key: string;
  product: RockProduct;
  variant: RockVariant;
  quantity: number;
  pouch: boolean;
  rockName?: string;
  face: RockFaceId;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onUpdateRockName: (key: string, rockName: string) => void;
  onUpdateRockFace: (key: string, face: RockFaceId) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

interface ConfirmedOrder {
  orderNumber: string;
  customerName: string;
  email: string;
  handoffSpot: string;
  paymentMethod: 'ewallet' | 'cod';
  items: CartItem[];
  total: number;
  totalWeightGrams: number;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onUpdateRockName,
  onUpdateRockFace,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [handoffSpot, setHandoffSpot] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'ewallet' | 'cod'>('cod');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [items.length, step]);

  if (!isOpen) return null;

  const total = items.reduce((sum, item) => {
    const unit = item.product.basePrice + item.variant.priceDelta + (item.pouch ? 5 : 0);
    return sum + unit * item.quantity;
  }, 0);

  const totalWeightGrams = items.reduce(
    (sum, item) => sum + item.variant.weightGrams * item.quantity,
    0
  );

  const handleSuggestForItem = (item: CartItem) => {
    const current = (item.rockName ?? '').trim().toLowerCase();
    const candidates = SUGGESTED_NAMES.filter((n) => n.toLowerCase() !== current);
    const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? 'Bato';
    onUpdateRockName(item.key, picked);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !handoffSpot.trim()) {
      setFormError(
        'Please enter your name, email, and where at Talamban Christian School to hand off the box.'
      );
      return;
    }
    if (paymentMethod === 'cod' && !phone.trim()) {
      setFormError('A mobile number is required for pay-at-handoff confirmation.');
      return;
    }

    setFormError('');
    const orderNum = `PS-${Math.floor(1040 + Math.random() * 8900)}`;
    setConfirmedOrder({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      email: email.trim(),
      handoffSpot: handoffSpot.trim(),
      paymentMethod,
      items: [...items],
      total,
      totalWeightGrams,
    });
    onClearCart();
    setStep('confirmed');
  };

  const handleCloseDrawer = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Your Box"
      onClick={handleCloseDrawer}
    >
      <div
        className="w-full max-w-md bg-[#22211E] text-[#F4F5F1] h-full flex flex-col border-l border-[#F4F5F1]/14 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#F4F5F1]/12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to box"
                className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[#2F2D29] text-[#F4F5F1] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-xl font-medium text-[#F4F5F1]">
              {step === 'bag' && 'Your Box'}
              {step === 'checkout' && 'Campus Box Handoff'}
              {step === 'confirmed' && 'Order Receipt'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close box"
            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#2F2D29] text-[#F4F5F1] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Bag Contents */}
        {step === 'bag' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#171614] border-b border-[#F4F5F1]/10 flex items-center justify-between text-xs text-[#C9CCC3]">
                <span>Packed in a cardboard box · Talamban Christian School, Cebu</span>
                <span className="font-mono tabular-nums">
                  {(totalWeightGrams / 1000).toFixed(2)} kg
                </span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <p className="font-display text-lg text-[#F4F5F1] mb-2">
                    Your box is completely empty.
                  </p>
                  <p className="text-sm text-[#C9CCC3] max-w-[28ch] mb-6">
                    Pick out a river cobble, granite chunk, or slate tile—we put them in boxes for
                    pickup at Talamban Christian School in Cebu.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="px-5 py-2.5 rounded-lg bg-[#D6BC7A] text-[#151613] text-sm font-semibold hover:bg-[#E3CB8E] transition-colors cursor-pointer"
                  >
                    Browse Rocks
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#F4F5F1]/10">
                  {items.map((item) => {
                    const unitPrice =
                      item.product.basePrice + item.variant.priceDelta + (item.pouch ? 5 : 0);
                    return (
                      <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                        <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#131210] shrink-0 border border-[#F4F5F1]/12">
                          <SpecimenImage
                            src={item.product.image}
                            alt={item.product.name}
                            title={item.product.name}
                            face={item.face}
                            rockId={item.product.id}
                            isTrio={item.product.category === 'Sets'}
                            compactFace
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#F4F5F1] truncate">
                              {item.product.name}
                            </h3>
                            <span className="text-sm font-mono tabular-nums font-medium text-[#F4F5F1] shrink-0">
                              ₱{(unitPrice * item.quantity).toLocaleString('en-PH')}
                            </span>
                          </div>
                          <p className="text-xs text-[#C9CCC3] mt-0.5">
                            {item.variant.label} ({item.variant.weightGrams} g)
                            {item.pouch ? ' · + Canvas pouch' : ''}
                          </p>

                          {/* Inline Rock Naming & Face Selector */}
                          <div className="mt-2 space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                maxLength={32}
                                value={item.rockName ?? ''}
                                onChange={(e) => onUpdateRockName(item.key, e.target.value)}
                                placeholder="Name this rock (optional)..."
                                aria-label={`Name for ${item.product.name}`}
                                className="flex-1 h-8 px-2.5 rounded-md border border-[#F4F5F1]/14 bg-[#171614] text-xs text-[#F4F5F1] placeholder:text-[#94968F] focus:outline-none focus:border-[#D6BC7A]"
                              />
                              <button
                                type="button"
                                onClick={() => handleSuggestForItem(item)}
                                title="Suggest a rock name"
                                aria-label={`Suggest a name for ${item.product.name}`}
                                className="h-8 px-2 rounded-md border border-[#F4F5F1]/14 bg-[#171614] text-[#D6BC7A] hover:bg-[#2F2D29] transition-colors cursor-pointer shrink-0"
                              >
                                <Shuffle className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <select
                              value={item.face}
                              onChange={(e) =>
                                onUpdateRockFace(item.key, e.target.value as RockFaceId)
                              }
                              aria-label={`Choose face for ${item.product.name}`}
                              className="w-full h-8 px-2.5 rounded-md border border-[#F4F5F1]/14 bg-[#171614] text-xs text-[#F4F5F1] focus:outline-none focus:border-[#D6BC7A] cursor-pointer"
                            >
                              <option value="none">Face: Plain (No smile)</option>
                              {ROCK_FACE_OPTIONS.map((face) => (
                                <option key={face.id} value={face.id}>
                                  Face: {face.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center border border-[#F4F5F1]/16 bg-[#171614] rounded-md h-8">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label={`Decrease quantity of ${item.product.name}`}
                                className="w-8 h-full flex items-center justify-center text-[#F4F5F1] hover:bg-[#2F2D29] rounded-l-md cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-mono tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label={`Increase quantity of ${item.product.name}`}
                                className="w-8 h-full flex items-center justify-center text-[#F4F5F1] hover:bg-[#2F2D29] rounded-r-md cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="inline-flex items-center gap-1 text-xs text-[#C9CCC3] hover:text-[#F4F5F1] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#F4F5F1]/12 bg-[#171614]">
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between text-[#C9CCC3]">
                    <span>Boxed rocks ({items.reduce((s, i) => s + i.quantity, 0)})</span>
                    <span className="font-mono tabular-nums text-[#F4F5F1]">
                      {totalWeightGrams} g
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#F4F5F1] pt-2 border-t border-[#F4F5F1]/12">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">
                      ₱{total.toLocaleString('en-PH')}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-11 rounded-lg bg-[#D6BC7A] text-[#151613] text-sm font-semibold hover:bg-[#E3CB8E] transition-colors cursor-pointer"
                >
                  Reserve Box
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form (Talamban Christian School, Cebu Only) */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-y-auto">
            <div className="flex-1 p-6 space-y-4">
              <div className="px-3.5 py-2.5 rounded-lg bg-[#171614] border border-[#F4F5F1]/12 text-xs text-[#C9CCC3]">
                We put them in boxes and hand them off only in Cebu, exclusively at Talamban
                Christian School.
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#9E2A2B]/25 border border-[#E07A7B]/40 text-xs text-[#F9DADA]"
                >
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#F4F5F1] mb-1.5">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Juanita Reyes"
                  className="w-full h-10 px-3 rounded-lg border border-[#F4F5F1]/16 bg-[#171614] text-sm text-[#F4F5F1] placeholder:text-[#94968F] focus:outline-none focus:border-[#D6BC7A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#F4F5F1] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="juanita@example.ph"
                    className="w-full h-10 px-3 rounded-lg border border-[#F4F5F1]/16 bg-[#171614] text-sm text-[#F4F5F1] placeholder:text-[#94968F] focus:outline-none focus:border-[#D6BC7A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#F4F5F1] mb-1.5">
                    Cebu Mobile {paymentMethod === 'cod' ? '(Required)' : '(Optional)'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0917 555 0148"
                    className="w-full h-10 px-3 rounded-lg border border-[#F4F5F1]/16 bg-[#171614] text-sm text-[#F4F5F1] placeholder:text-[#94968F] focus:outline-none focus:border-[#D6BC7A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F4F5F1] mb-1.5">
                  Campus Location (Fixed)
                </label>
                <input
                  type="text"
                  readOnly
                  value="Talamban Christian School, Cebu City"
                  className="w-full h-10 px-3 rounded-lg border border-[#F4F5F1]/12 bg-[#131210] text-sm text-[#C9CCC3] cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F4F5F1] mb-1.5">
                  Classroom, Grade & Section, or Gate Handoff Note
                </label>
                <input
                  type="text"
                  value={handoffSpot}
                  onChange={(e) => setHandoffSpot(e.target.value)}
                  placeholder="Room 204 / Main Guard Gate after dismissal"
                  className="w-full h-10 px-3 rounded-lg border border-[#F4F5F1]/16 bg-[#171614] text-sm text-[#F4F5F1] placeholder:text-[#94968F] focus:outline-none focus:border-[#D6BC7A]"
                />
              </div>

              <div className="pt-1">
                <span className="block text-xs font-semibold text-[#F4F5F1] mb-2">
                  Payment Method
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#D6BC7A] bg-[#D6BC7A] text-[#151613]'
                        : 'border-[#F4F5F1]/16 bg-[#171614] text-[#F4F5F1] hover:border-[#F4F5F1]/35'
                    }`}
                  >
                    <div className="text-xs font-semibold">Pay at Handoff</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        paymentMethod === 'cod' ? 'text-[#151613]/80' : 'text-[#C9CCC3]'
                      }`}
                    >
                      Cash at school
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ewallet')}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'ewallet'
                        ? 'border-[#D6BC7A] bg-[#D6BC7A] text-[#151613]'
                        : 'border-[#F4F5F1]/16 bg-[#171614] text-[#F4F5F1] hover:border-[#F4F5F1]/35'
                    }`}
                  >
                    <div className="text-xs font-semibold">GCash / Maya / Card</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        paymentMethod === 'ewallet' ? 'text-[#151613]/80' : 'text-[#C9CCC3]'
                      }`}
                    >
                      Standard checkout
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[#F4F5F1]/12 bg-[#171614] space-y-3">
              <div className="flex justify-between text-xs text-[#C9CCC3]">
                <span>Box weight ({items.reduce((s, i) => s + i.quantity, 0)} rocks)</span>
                <span className="font-mono tabular-nums">{totalWeightGrams} g</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#F4F5F1]">
                <span>Amount Due {paymentMethod === 'cod' ? '(at handoff)' : ''}</span>
                <span className="font-mono tabular-nums">₱{total.toLocaleString('en-PH')}</span>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#D6BC7A] text-[#151613] text-sm font-semibold hover:bg-[#E3CB8E] transition-colors cursor-pointer"
              >
                Confirm Box — ₱{total.toLocaleString('en-PH')}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Order Confirmed Receipt */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-3 mb-6">
                <CheckCircle2 className="w-5 h-5 text-[#D6BC7A] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-lg font-medium text-[#F4F5F1]">
                    Order #{confirmedOrder.orderNumber} Confirmed
                  </h3>
                  <p className="text-xs text-[#C9CCC3] mt-1">
                    Rocks placed in a box · Ready for handoff at Talamban Christian School, Cebu
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#171614] border border-[#F4F5F1]/12 space-y-3 text-xs mb-6">
                <div>
                  <span className="text-[#C9CCC3]">Recipient</span>
                  <p className="font-medium text-[#F4F5F1] mt-0.5">
                    {confirmedOrder.customerName} ({confirmedOrder.email})
                  </p>
                </div>
                <div>
                  <span className="text-[#C9CCC3]">School Handoff Spot (Cebu Only)</span>
                  <p className="font-medium text-[#F4F5F1] mt-0.5">
                    Talamban Christian School, Cebu — {confirmedOrder.handoffSpot}
                  </p>
                </div>
                <div>
                  <span className="text-[#C9CCC3]">Payment Terms</span>
                  <p className="font-medium text-[#F4F5F1] mt-0.5">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? `Cash at Handoff — ₱${confirmedOrder.total.toLocaleString('en-PH')} due at school`
                      : `Paid via GCash / Maya / Card — ₱${confirmedOrder.total.toLocaleString('en-PH')}`}
                  </p>
                </div>
              </div>

              <h4 className="text-xs font-semibold text-[#F4F5F1] mb-2">Box Contents</h4>
              <ul className="divide-y divide-[#F4F5F1]/10 border-t border-b border-[#F4F5F1]/12 text-xs mb-4">
                {confirmedOrder.items.map((item) => {
                  const unit =
                    item.product.basePrice + item.variant.priceDelta + (item.pouch ? 5 : 0);
                  const cleanName = item.rockName?.trim();
                  const faceLabel =
                    item.face !== 'none'
                      ? ROCK_FACE_OPTIONS.find((f) => f.id === item.face)?.label
                      : null;
                  return (
                    <li key={item.key} className="py-2.5 flex justify-between gap-3">
                      <span className="text-[#F4F5F1]">
                        {item.quantity} × {item.product.name} ({item.variant.label})
                        {cleanName ? ` — Named "${cleanName}"` : ''}
                        {faceLabel ? ` · ${faceLabel}` : ''}
                        {item.pouch ? ' + Pouch' : ''}
                      </span>
                      <span className="font-mono tabular-nums text-[#F4F5F1] shrink-0">
                        ₱{(unit * item.quantity).toLocaleString('en-PH')}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#C9CCC3]">
                  <span>Total Box Mass</span>
                  <span className="font-mono tabular-nums">{confirmedOrder.totalWeightGrams} g</span>
                </div>
                <div className="flex justify-between font-semibold text-sm text-[#F4F5F1] pt-2">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    ₱{confirmedOrder.total.toLocaleString('en-PH')}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full h-11 mt-6 rounded-lg bg-[#D6BC7A] text-[#151613] text-sm font-semibold hover:bg-[#E3CB8E] transition-colors cursor-pointer"
            >
              Continue Browsing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
