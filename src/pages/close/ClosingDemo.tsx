/**
 * Closing Demo / Receptionist Mode
 *
 * URL: /demo/:slug
 * Purpose: Shareable "here's what YOUR dispensary would look like on Buddash.ai"
 *          — shows a live setup, AI budtender, ROI calc, one-click claim
 *
 * Use in sales calls: open on a laptop, show the prospect their own store
 * Send as link: prospect clicks, sees their branding, fills in their info
 */

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2, Zap, TrendingUp, Users, ShoppingBag, Star,
  MessageSquare, ArrowRight, DollarSign, Clock, Globe, Shield,
  ChevronDown, Phone, Mail, MapPin, Wifi, RefreshCw, Package,
  BarChart3, Calendar, Sparkles, X, Send
} from 'lucide-react';

const DEMO_PRODUCTS = [
  { name: 'Blue Dream 3.5g', category: 'Flower', thc: '22.4%', price: 45, img: 'https://images.unsplash.com/photo-1536819114556-1e10f967fb61?w=120&h=120&fit=crop' },
  { name: 'OG Kush Pre-Roll 5pk', category: 'Pre-Rolls', thc: '19.1%', price: 35, img: 'https://images.unsplash.com/photo-1601823984263-b87b59798b70?w=120&h=120&fit=crop' },
  { name: 'Watermelon Gummies 100mg', category: 'Edibles', thc: '100mg', price: 25, img: 'https://images.unsplash.com/photo-1582663783982-7f2c5dc38f0b?w=120&h=120&fit=crop' },
  { name: 'Wedding Cake Wax 1g', category: 'Concentrates', thc: '78.2%', price: 55, img: 'https://images.unsplash.com/photo-1559181567-c3190ca9be46?w=120&h=120&fit=crop' },
  { name: 'Pineapple Express Vape', category: 'Vapes', thc: '85%', price: 65, img: 'https://images.unsplash.com/photo-1527168027773-0cc890c4f42e?w=120&h=120&fit=crop' },
  { name: 'Gelato Eighth', category: 'Flower', thc: '25.1%', price: 50, img: 'https://images.unsplash.com/photo-1578985824175-2fb4c9f92f87?w=120&h=120&fit=crop' },
];

const DEMO_DEALS = [
  { title: '20% Off All Edibles', description: 'Every Wednesday · No code needed', badge: 'Weekly' },
  { title: 'First-Timer Special', description: 'Get 15% off your first order', badge: 'New Customer' },
  { title: 'Mix N Match Ounce', description: 'Any 4 eighths for $160', badge: 'Bundle' },
];

const ROI_TIERS = [
  { plan: 'Starter', price: 197, desc: '1 location, menu sync, AI budtender, basic analytics', highlight: false },
  { plan: 'Growth', price: 497, desc: '3 locations, staffing, order routing, price comparison pages', highlight: true },
  { plan: 'Enterprise', price: 997, desc: 'Unlimited locations, white-label, dedicated Zeus agent, API access', highlight: false },
];

export default function ClosingDemo() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<'menu' | 'chat' | 'analytics' | 'roi'>('menu');
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: "Hi! I'm your AI Budtender. Ask me anything — effects, strains, deals, recommendations..." },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isReceptionistMode, setIsReceptionistMode] = useState(false);
  const [claimForm, setClaimForm] = useState({ name: '', email: '', phone: '' });
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimSubmitted, setClaimSubmitted] = useState(false);
  const [roiRevenue, setRoiRevenue] = useState(50000);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Try to load real dispensary by slug
  const { data: dispensary } = useQuery({
    queryKey: ['demo-dispensary', slug],
    queryFn: async () => {
      if (!slug) return null;
      const { data } = await supabase
        .from('dispensaries')
        .select('*')
        .eq('slug', slug)
        .single();
      return data;
    },
    enabled: !!slug,
  });

  // Load real products if dispensary exists
  const { data: products = DEMO_PRODUCTS } = useQuery({
    queryKey: ['demo-products', dispensary?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('dispensary_id', dispensary!.id)
        .eq('in_stock', true)
        .limit(6);
      if (!data?.length) return DEMO_PRODUCTS;
      return data.map(p => ({
        name: p.name,
        category: p.category,
        thc: p.thc_percentage ? `${p.thc_percentage}%` : '—',
        price: p.price,
        img: p.image_url || DEMO_PRODUCTS[0].img,
      }));
    },
    enabled: !!dispensary?.id,
  });

  const storeName = dispensary?.name || (slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Your Dispensary');
  const storeCity = dispensary?.city || 'New Buffalo, MI';

  // ROI Calculator
  const platformFee = roiRevenue * 0.015; // 1.5% platform fee on orders
  const newCustomers = Math.round(roiRevenue / 150 * 0.3); // 30% new customers from platform
  const seoRevenue = newCustomers * 150;
  const totalROI = seoRevenue + platformFee * 0 + roiRevenue * 0.08;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_ZEUS_API_URL || 'https://api.opulentbots.com'}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `You are an AI Budtender for ${storeName} dispensary in ${storeCity}. Answer in 2-3 sentences max. Be helpful, knowledgeable, and friendly. Current question: ${userMsg}`,
          channel: 'web',
          userId: 'demo-visitor',
        }),
      });
      const data = await res.json();
      const reply = data?.response?.content || "Great question! Our team can help you find the perfect product for your needs. We recommend checking out our current deals section.";
      setChatMessages(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        text: 'Our AI Budtender is ready to help — come visit us or ask about strains, effects, or current deals!'
      }]);
    }
    setIsChatLoading(false);
  };

  const submitClaim = async () => {
    if (!claimForm.email) return;
    await supabase.from('leads').insert({
      email: claimForm.email,
      phone: claimForm.phone,
      campaign: 'closing-demo',
      source: `demo/${slug}`,
      payload_json: { name: claimForm.name, dispensary_name: storeName, demo_slug: slug },
    });
    setClaimSubmitted(true);
  };

  if (isReceptionistMode) {
    return <ReceptionistMode storeName={storeName} storeCity={storeCity} products={products} onExit={() => setIsReceptionistMode(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Demo Bar */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-500 px-4 py-2 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span className="font-medium">This is a live preview of Buddash.ai for {storeName}</span>
          <Badge className="bg-white/20 text-white border-white/30 text-xs">Demo Mode</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="border-white/30 text-white hover:bg-white/10 h-7 text-xs"
            onClick={() => setIsReceptionistMode(true)}
          >
            <Globe className="w-3 h-3 mr-1" /> Receptionist View
          </Button>
          <Button
            size="sm"
            className="bg-white text-green-700 hover:bg-green-50 h-7 text-xs font-semibold"
            onClick={() => setShowClaimModal(true)}
          >
            Claim This Page →
          </Button>
        </div>
      </div>

      {/* Store Header */}
      <div className="bg-gradient-to-b from-gray-900 to-[#0a0a0a] px-6 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-2xl">
                  🌿
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">{storeName}</h1>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-gray-400 text-sm">
                      <MapPin className="w-3 h-3" /> {storeCity}
                    </span>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                      <Wifi className="w-3 h-3 mr-1" /> Open Now
                    </Badge>
                    <div className="flex items-center gap-1 text-yellow-400 text-sm">
                      <Star className="w-3 h-3 fill-current" /> 4.8
                      <span className="text-gray-500">(124 reviews)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <Button variant="outline" className="border-gray-700 text-gray-300 hover:text-white">
                <Phone className="w-4 h-4 mr-2" /> Call
              </Button>
              <Button className="bg-green-600 hover:bg-green-700">
                <ShoppingBag className="w-4 h-4 mr-2" /> Order Pickup
              </Button>
            </div>
          </div>

          {/* Features strip */}
          <div className="flex flex-wrap gap-2 mt-4">
            {['Pickup', 'Delivery', 'Recreational', 'Medical', 'ADA Accessible', 'Veteran Discount'].map(tag => (
              <Badge key={tag} variant="outline" className="border-gray-700 text-gray-400 text-xs">{tag}</Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="border-b border-gray-800 sticky top-0 bg-[#0a0a0a] z-10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex gap-0">
            {[
              { id: 'menu', label: 'Menu', icon: Package },
              { id: 'chat', label: 'Ask Budtender', icon: MessageSquare },
              { id: 'analytics', label: 'Live Analytics', icon: BarChart3 },
              { id: 'roi', label: 'ROI Calculator', icon: TrendingUp },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors ${
                  activeSection === id
                    ? 'border-green-500 text-green-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* ── MENU TAB ─────────────────────────────────────────────────────────── */}
        {activeSection === 'menu' && (
          <div className="space-y-8">
            {/* Active Deals */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" /> Today's Deals
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {DEMO_DEALS.map((deal, i) => (
                  <div key={i} className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-4">
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs mb-2">{deal.badge}</Badge>
                    <div className="font-semibold text-white">{deal.title}</div>
                    <div className="text-gray-400 text-sm mt-1">{deal.description}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Products */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Package className="w-4 h-4 text-green-400" /> Live Menu
                <Badge variant="outline" className="border-gray-700 text-gray-400 text-xs">
                  <RefreshCw className="w-3 h-3 mr-1" /> Synced 4m ago
                </Badge>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products.map((p: any, i) => (
                  <div key={i} className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden hover:border-green-500/40 transition-all group">
                    <div className="aspect-square bg-gray-700 relative">
                      <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                      <Badge className="absolute top-2 left-2 bg-black/60 text-white border-0 text-xs">
                        {p.category}
                      </Badge>
                      <Badge className="absolute top-2 right-2 bg-green-500/80 text-white border-0 text-xs">
                        THC {p.thc}
                      </Badge>
                    </div>
                    <div className="p-3">
                      <div className="font-medium text-white text-sm leading-tight">{p.name}</div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-green-400 font-bold">${p.price}</span>
                        <Button size="sm" className="h-7 text-xs bg-green-600 hover:bg-green-700 opacity-0 group-hover:opacity-100 transition-opacity">
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── BUDTENDER CHAT ────────────────────────────────────────────────────── */}
        {activeSection === 'chat' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl overflow-hidden">
              {/* Chat header */}
              <div className="bg-gradient-to-r from-green-600/20 to-emerald-500/20 border-b border-gray-700 px-4 py-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-xl">🌿</div>
                <div>
                  <div className="font-semibold text-white">AI Budtender</div>
                  <div className="flex items-center gap-1 text-xs text-green-400">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    Online now · Powered by Zeus
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="p-4 space-y-4 h-80 overflow-y-auto">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs rounded-2xl px-4 py-2 text-sm ${
                      msg.role === 'user'
                        ? 'bg-green-600 text-white rounded-tr-sm'
                        : 'bg-gray-700 text-gray-100 rounded-tl-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-700 rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick prompts */}
              <div className="px-4 pb-2 flex flex-wrap gap-2">
                {["What's good for sleep?", "Best sativa you have?", "Any deals today?", "Difference between indica and hybrid?"].map(q => (
                  <button
                    key={q}
                    onClick={() => { setChatInput(q); }}
                    className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full px-3 py-1 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="border-t border-gray-700 p-4 flex gap-2">
                <Input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendChat()}
                  placeholder="Ask about strains, effects, deals..."
                  className="bg-gray-900 border-gray-700 text-white"
                />
                <Button onClick={sendChat} disabled={isChatLoading} className="bg-green-600 hover:bg-green-700 shrink-0">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <p className="text-center text-gray-500 text-xs mt-3">
              AI Budtender knows your full menu, current deals, and strain effects. Answers 24/7.
            </p>
          </div>
        )}

        {/* ── ANALYTICS TAB ─────────────────────────────────────────────────────── */}
        {activeSection === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-center gap-3">
              <BarChart3 className="w-5 h-5 text-blue-400 shrink-0" />
              <div className="text-sm">
                <div className="text-blue-400 font-medium">Live Analytics Preview</div>
                <div className="text-gray-400">Claim this page to see your real traffic, conversion rates, and revenue data.</div>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 shrink-0" onClick={() => setShowClaimModal(true)}>
                Unlock Real Data
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Page Views (30d)', value: '12,483', change: '+23%', icon: Globe, color: 'text-blue-400' },
                { label: 'Leads Captured', value: '147', change: '+18%', icon: Users, color: 'text-green-400' },
                { label: 'Orders This Week', value: '89', change: '+31%', icon: ShoppingBag, color: 'text-purple-400' },
                { label: 'Avg Order Value', value: '$62', change: '+12%', icon: DollarSign, color: 'text-yellow-400' },
              ].map(({ label, value, change, icon: Icon, color }) => (
                <div key={label} className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
                  <div className={`${color} mb-2`}><Icon className="w-5 h-5" /></div>
                  <div className="text-2xl font-bold text-white">{value}</div>
                  <div className="text-gray-400 text-xs mt-1">{label}</div>
                  <div className="text-green-400 text-xs mt-1 font-medium">{change} vs last month</div>
                </div>
              ))}
            </div>

            {/* Mini chart placeholder */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
              <h3 className="text-white font-medium mb-4">Revenue Trend (Demo Data)</h3>
              <div className="flex items-end gap-2 h-32">
                {[40, 55, 45, 70, 60, 80, 72, 90, 85, 95, 88, 100, 92, 110, 105, 120, 115, 130, 125, 140, 135, 150, 142, 160, 155, 175, 165, 180, 170, 185].map((h, i) => (
                  <div key={i} className="flex-1 bg-green-500/30 rounded-t hover:bg-green-500/50 transition-colors" style={{ height: `${h * 0.6}%` }} />
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>30 days ago</span>
                <span>Today</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
                <h3 className="text-white font-medium mb-3">Top Products</h3>
                {products.slice(0, 4).map((p: any, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-700 last:border-0">
                    <div className="text-sm text-gray-300">{p.name}</div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-700 rounded-full h-1.5">
                        <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${90 - i * 15}%` }} />
                      </div>
                      <span className="text-xs text-gray-400">{90 - i * 15}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
                <h3 className="text-white font-medium mb-3">Traffic Sources</h3>
                {[
                  { source: 'Google Search', percent: 48, color: 'bg-blue-500' },
                  { source: 'Buddash.ai Marketplace', percent: 31, color: 'bg-green-500' },
                  { source: 'Direct', percent: 14, color: 'bg-purple-500' },
                  { source: 'Social Media', percent: 7, color: 'bg-yellow-500' },
                ].map(({ source, percent, color }) => (
                  <div key={source} className="flex items-center gap-3 py-2 border-b border-gray-700 last:border-0">
                    <div className={`w-2 h-2 rounded-full ${color}`} />
                    <div className="text-sm text-gray-300 flex-1">{source}</div>
                    <div className="w-20 bg-gray-700 rounded-full h-1.5">
                      <div className={`${color} h-1.5 rounded-full`} style={{ width: `${percent}%` }} />
                    </div>
                    <span className="text-xs text-gray-400 w-8 text-right">{percent}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── ROI CALCULATOR ────────────────────────────────────────────────────── */}
        {activeSection === 'roi' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white">What's Buddash.ai worth to you?</h2>
              <p className="text-gray-400 mt-2">Move the slider to your monthly revenue. We'll show you the real numbers.</p>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-white font-medium">Your Monthly Revenue</label>
                  <span className="text-green-400 font-bold text-lg">${roiRevenue.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="500000"
                  step="5000"
                  value={roiRevenue}
                  onChange={e => setRoiRevenue(parseInt(e.target.value))}
                  className="w-full accent-green-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>$10K/mo</span>
                  <span>$500K/mo</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                {[
                  { label: 'New Customers/Month from Platform', value: newCustomers, format: (v: number) => `+${v}`, color: 'text-blue-400' },
                  { label: 'Revenue from New Customers', value: seoRevenue, format: (v: number) => `$${v.toLocaleString()}`, color: 'text-green-400' },
                  { label: 'Time Saved on Menu Updates', value: 12, format: (v: number) => `${v}h`, color: 'text-purple-400' },
                  { label: 'Est. Annual Revenue Lift', value: totalROI * 12, format: (v: number) => `$${Math.round(v).toLocaleString()}`, color: 'text-yellow-400' },
                ].map(({ label, value, format, color }) => (
                  <div key={label} className="bg-gray-900 rounded-xl p-4 text-center">
                    <div className={`text-2xl font-bold ${color}`}>{format(value)}</div>
                    <div className="text-xs text-gray-400 mt-1">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-3 gap-4">
              {ROI_TIERS.map(tier => (
                <div key={tier.plan} className={`relative rounded-2xl p-5 border ${
                  tier.highlight
                    ? 'border-green-500 bg-green-500/10'
                    : 'border-gray-700 bg-gray-800/50'
                }`}>
                  {tier.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-green-500 text-white border-0">Most Popular</Badge>
                    </div>
                  )}
                  <div className="font-bold text-white text-lg">{tier.plan}</div>
                  <div className="text-3xl font-bold text-white mt-2">${tier.price}<span className="text-gray-400 text-base font-normal">/mo</span></div>
                  <div className="text-gray-400 text-sm mt-3">{tier.desc}</div>
                  <Button
                    className={`w-full mt-4 ${tier.highlight ? 'bg-green-600 hover:bg-green-700' : 'border-gray-600 text-gray-300 hover:text-white'}`}
                    variant={tier.highlight ? 'default' : 'outline'}
                    onClick={() => setShowClaimModal(true)}
                  >
                    Get Started <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
              <h3 className="text-white font-medium mb-3">Everything included on every plan:</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'Live menu on Buddash.ai marketplace',
                  'AI Budtender (24/7 customer chat)',
                  'Price comparison pages',
                  'Google-indexed SEO pages',
                  'Lead capture & CRM',
                  'Analytics dashboard',
                  'Deal management',
                  'Mobile-optimized storefront',
                  'Zeus automation engine',
                  '14-day free trial',
                ].map(f => (
                  <div key={f} className="flex items-center gap-2 text-sm text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 inset-x-0 bg-gradient-to-t from-gray-900 to-transparent pt-6 pb-4 px-4 flex justify-center gap-3 z-20">
        <Button
          size="lg"
          className="bg-green-600 hover:bg-green-700 shadow-lg shadow-green-900/50 text-base px-8"
          onClick={() => setShowClaimModal(true)}
        >
          <Zap className="w-5 h-5 mr-2" /> Claim {storeName} on Buddash.ai
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="border-gray-600 text-gray-300 hover:text-white"
          onClick={() => setIsReceptionistMode(true)}
        >
          <Globe className="w-5 h-5 mr-2" /> Receptionist Mode
        </Button>
      </div>
      <div className="h-20" />

      {/* Claim Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => !claimSubmitted && setShowClaimModal(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            {claimSubmitted ? (
              <div className="text-center py-4">
                <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-white">You're in!</h3>
                <p className="text-gray-400 mt-2">We'll set up your full dashboard and contact you within 24 hours to get your menu connected.</p>
                <Button className="mt-4 bg-green-600 hover:bg-green-700 w-full" onClick={() => setShowClaimModal(false)}>Done</Button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">Claim {storeName}</h3>
                    <p className="text-gray-400 text-sm mt-1">Start your 14-day free trial. No credit card required.</p>
                  </div>
                  <button onClick={() => setShowClaimModal(false)} className="text-gray-500 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-3">
                  <Input
                    placeholder="Your name"
                    value={claimForm.name}
                    onChange={e => setClaimForm(p => ({ ...p, name: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                  <Input
                    placeholder="Email address *"
                    type="email"
                    value={claimForm.email}
                    onChange={e => setClaimForm(p => ({ ...p, email: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                  <Input
                    placeholder="Phone number"
                    type="tel"
                    value={claimForm.phone}
                    onChange={e => setClaimForm(p => ({ ...p, phone: e.target.value }))}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700 text-base py-5"
                    onClick={submitClaim}
                    disabled={!claimForm.email}
                  >
                    Start Free Trial → <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                  <p className="text-xs text-gray-500 text-center">
                    By continuing, you agree to our Terms of Service. We'll reach out to connect your menu within 24 hours.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── RECEPTIONIST MODE ─────────────────────────────────────────────────────────
// Full-screen, kiosk-style display to show prospects what the platform looks like
// when running as the front desk display in a dispensary

function ReceptionistMode({ storeName, storeCity, products, onExit }: {
  storeName: string;
  storeCity: string;
  products: any[];
  onExit: () => void;
}) {
  const [time, setTime] = useState(new Date());
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: `Welcome to ${storeName}! I'm your AI Budtender. What can I help you find today?` }
  ]);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const sendMsg = async () => {
    if (!chatMsg.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: chatMsg }]);
    setChatMsg('');
    setTimeout(() => {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: "Great choice! Let me help you find that. Our budtenders can also assist you in person — we're here to make sure you find exactly what you need."
      }]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-[#0a0a0a] text-white z-50 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-gray-800">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-xl">🌿</div>
          <div>
            <div className="font-bold text-xl">{storeName}</div>
            <div className="text-gray-400 text-sm">{storeCity}</div>
          </div>
        </div>
        <div className="text-center">
          <div className="text-4xl font-mono font-bold text-green-400">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          <div className="text-gray-400 text-sm">{time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-sm px-3 py-1">
            <span className="w-2 h-2 bg-green-400 rounded-full inline-block mr-2 animate-pulse" />
            Open Now
          </Badge>
          <Button size="sm" variant="outline" className="border-gray-700 text-gray-400" onClick={onExit}>
            Exit
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Today's deals + featured products */}
        <div className="flex-1 p-8 overflow-y-auto space-y-6">
          {/* Deals banner */}
          <div className="bg-gradient-to-r from-green-600/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-yellow-400" />
              <h2 className="font-bold text-xl text-white">Today's Deals</h2>
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Live</Badge>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {DEMO_DEALS.map((deal, i) => (
                <div key={i} className="bg-gray-800/80 rounded-xl p-4">
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs mb-2">{deal.badge}</Badge>
                  <div className="font-semibold text-white text-sm">{deal.title}</div>
                  <div className="text-gray-400 text-xs mt-1">{deal.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Featured menu */}
          <div>
            <h2 className="font-bold text-xl text-white mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-green-400" /> Featured Menu
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {products.slice(0, 6).map((p: any, i) => (
                <div key={i} className="bg-gray-800/50 border border-gray-700 rounded-2xl overflow-hidden">
                  <div className="aspect-video bg-gray-700 relative">
                    <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 p-2">
                      <Badge className="bg-green-500/80 text-white border-0 text-xs">THC {p.thc}</Badge>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="font-medium text-white text-sm">{p.name}</div>
                    <div className="text-gray-400 text-xs">{p.category}</div>
                    <div className="text-green-400 font-bold text-lg mt-1">${p.price}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: AI Budtender panel */}
        <div className="w-96 border-l border-gray-800 flex flex-col">
          <div className="p-4 border-b border-gray-800 bg-gradient-to-b from-green-600/10 to-transparent">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-2xl">🌿</div>
              <div>
                <div className="font-bold text-white">AI Budtender</div>
                <div className="text-green-400 text-xs flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  Ready to help
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user' ? 'bg-green-600 text-white rounded-tr-sm' : 'bg-gray-700 text-gray-100 rounded-tl-sm'
                }`}>{msg.text}</div>
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="p-3 space-y-2">
            {["Help me find something for pain", "Best deal right now?", "Sativa for daytime?", "Something for beginners?"].map(q => (
              <button key={q} onClick={() => setMessages(p => [...p, { role: 'user', text: q }, { role: 'assistant', text: "Great question! Let me point you in the right direction. Our budtenders are also here to give you a personal recommendation." }])} className="w-full text-left text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl px-4 py-2.5 transition-colors">
                {q} →
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-gray-800 flex gap-2">
            <Input
              value={chatMsg}
              onChange={e => setChatMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMsg()}
              placeholder="Type your question..."
              className="bg-gray-800 border-gray-700 text-white"
            />
            <Button onClick={sendMsg} className="bg-green-600 hover:bg-green-700 shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
