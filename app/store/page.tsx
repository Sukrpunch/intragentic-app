'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

interface Product {
  id: string;
  name: string;
  price: number;
  emoji: string;
}

interface ShippingInfo {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

const PRODUCTS: Product[] = [
  { id: 'sticker-pack', name: 'Sticker Pack', price: 100, emoji: '🎨' },
  { id: 'tshirt-black', name: 'T-Shirt (Black)', price: 1000, emoji: '👕' },
  { id: 'hoodie-black', name: 'Hoodie (Black)', price: 2500, emoji: '🧥' },
  { id: 'hat-black', name: 'Hat (Black)', price: 5000, emoji: '🧢' },
];

export default function Store() {
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [shipping, setShipping] = useState<ShippingInfo>({
    name: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          router.push('/auth/sign-in');
          return;
        }

        const { data: balanceData } = await supabase
          .from('agnt_balances')
          .select('balance')
          .eq('user_id', user.id)
          .single();

        if (balanceData) {
          setBalance(balanceData.balance);
        }
      } catch (err) {
        console.error('Error loading store:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router, supabase]);

  const handleBuy = (product: Product) => {
    setSelectedProduct(product);
    setShowModal(true);
    setError('');
  };

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setShipping(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProduct) return;

    setIsSubmitting(true);
    setError('');

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        router.push('/auth/sign-in');
        return;
      }

      const response = await fetch('/api/store/redeem', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: selectedProduct.id,
          product_name: selectedProduct.name,
          agnt_cost: selectedProduct.price,
          shipping_name: shipping.name,
          shipping_address: shipping.address,
          shipping_city: shipping.city,
          shipping_state: shipping.state,
          shipping_zip: shipping.zip,
          shipping_country: shipping.country,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to process order');
        return;
      }

      setSuccess(true);
      setOrderNumber(data.order_id);
      setBalance(data.new_balance);
      setShowModal(false);
      setShipping({
        name: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: 'US',
      });

      setTimeout(() => {
        setSuccess(false);
      }, 5000);
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error('Order error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex items-center justify-center">
        <p className="text-[#9491b4]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5]">
      {/* Header */}
      <div className="border-b border-[rgba(124,58,237,0.2)] bg-[#0f0f1a] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            Intr<span className="text-[#7c3aed]">agentic</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-[#9491b4] hover:text-[#f4f4f5] transition-colors">
              Dashboard
            </Link>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                router.push('/');
              }}
              className="text-[#9491b4] hover:text-[#f4f4f5] transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Balance Bar */}
        <div className="bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] rounded-2xl p-6 mb-12">
          <p className="text-white/80 text-sm font-600 uppercase tracking-wider mb-2">Your AGNT Balance</p>
          <h2 className="text-4xl font-black">{balance.toLocaleString()} AGNT</h2>
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-900/30 border border-green-500/50 rounded-xl p-4 mb-8 text-green-200">
            ✓ Order #{orderNumber} placed successfully! Check your email for details.
          </div>
        )}

        {/* Product Grid */}
        <div>
          <h2 className="text-3xl font-bold mb-8">Agentic Merch</h2>
          <div className="grid md:grid-cols-4 sm:grid-cols-2 gap-6">
            {PRODUCTS.map((product) => {
              const hasEnough = balance >= product.price;
              const needMore = product.price - balance;

              return (
                <div
                  key={product.id}
                  className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-6 hover:border-[rgba(124,58,237,0.4)] transition-colors"
                >
                  <div className="text-4xl mb-4">{product.emoji}</div>
                  <h3 className="text-lg font-bold mb-2">{product.name}</h3>
                  <p className="text-2xl font-black text-[#7c3aed] mb-6">{product.price} AGNT</p>
                  
                  {hasEnough ? (
                    <button
                      onClick={() => handleBuy(product)}
                      className="w-full bg-[#7c3aed] text-white font-bold py-2 rounded-lg hover:bg-[#6d28d9] transition-colors"
                    >
                      Redeem →
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full bg-[#2a2a3a] text-[#9491b4] font-bold py-2 rounded-lg opacity-50 cursor-not-allowed"
                      title={`Need ${needMore} more AGNT`}
                    >
                      Need {needMore} more
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Shipping Modal */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">Shipping Address</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#9491b4] hover:text-[#f4f4f5] transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            <div className="mb-4 p-4 bg-[#09090b] rounded-lg border border-[rgba(124,58,237,0.1)]">
              <p className="font-bold">{selectedProduct.name}</p>
              <p className="text-[#7c3aed] font-bold">{selectedProduct.price} AGNT</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-600 text-[#9491b4] mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={shipping.name}
                  onChange={handleShippingChange}
                  required
                  className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-600 text-[#9491b4] mb-2">Street Address</label>
                <input
                  type="text"
                  name="address"
                  value={shipping.address}
                  onChange={handleShippingChange}
                  required
                  className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-600 text-[#9491b4] mb-2">City</label>
                  <input
                    type="text"
                    name="city"
                    value={shipping.city}
                    onChange={handleShippingChange}
                    required
                    className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-600 text-[#9491b4] mb-2">State</label>
                  <input
                    type="text"
                    name="state"
                    value={shipping.state}
                    onChange={handleShippingChange}
                    required
                    className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-600 text-[#9491b4] mb-2">ZIP Code</label>
                  <input
                    type="text"
                    name="zip"
                    value={shipping.zip}
                    onChange={handleShippingChange}
                    required
                    className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-600 text-[#9491b4] mb-2">Country</label>
                  <select
                    name="country"
                    value={shipping.country}
                    onChange={handleShippingChange}
                    className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
                  >
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="GB">UK</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-3 text-red-200 text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-[#2a2a3a] text-[#f4f4f5] font-bold py-3 rounded-lg hover:bg-[#3a3a4a] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-[#7c3aed] text-white font-bold py-3 rounded-lg hover:bg-[#6d28d9] disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? 'Processing...' : 'Confirm & Pay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
