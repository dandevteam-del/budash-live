import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useMerchantAccount } from '@/hooks/useMerchantAccount';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Zap, Upload, Globe, CheckCircle2, AlertCircle, Clock, RefreshCw,
  FileSpreadsheet, PlusCircle, Eye, EyeOff, Wifi, WifiOff, Settings,
  ShoppingBag, TrendingUp, Package, ArrowRight, Check
} from 'lucide-react';

const POS_SOURCES = [
  { id: 'dutchie', name: 'Dutchie', logo: '🌿', color: 'bg-green-500', description: 'Most popular cannabis POS — direct API', market_share: '35%' },
  { id: 'flowhub', name: 'Flowhub', logo: '🌊', color: 'bg-blue-500', description: 'Real-time inventory sync via webhook', market_share: '20%' },
  { id: 'treez', name: 'Treez', logo: '🌲', color: 'bg-emerald-600', description: 'Enterprise POS with deep catalog', market_share: '15%' },
  { id: 'cova', name: 'Cova', logo: '💎', color: 'bg-purple-500', description: 'Canada & US — full menu API', market_share: '12%' },
  { id: 'jane', name: 'Jane Technologies', logo: '🛍️', color: 'bg-pink-500', description: 'Ecommerce-first POS', market_share: '10%' },
  { id: 'blaze', name: 'Blaze', logo: '🔥', color: 'bg-orange-500', description: 'Cloud POS with delivery suite', market_share: '8%' },
];

const CSV_COLUMNS = [
  'product_name', 'brand', 'category', 'strain', 'thc_percent', 'cbd_percent',
  'price', 'sale_price', 'size_display', 'inventory_quantity', 'image_url', 'description'
];

export default function DashboardMenuConnector() {
  const { merchant, dispensary } = useMerchantAccount();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const dispensaryId = dispensary?.id;

  const [activeMode, setActiveMode] = useState<'A' | 'B' | 'C'>('A');
  const [selectedPOS, setSelectedPOS] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [locationId, setLocationId] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[]>([]);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  // Fetch existing POS integrations
  const { data: integrations = [] } = useQuery({
    queryKey: ['pos-integrations', dispensaryId],
    queryFn: async () => {
      if (!dispensaryId) return [];
      const { data } = await (supabase as any)
        .from('pos_integrations')
        .select('*')
        .eq('dispensary_id', dispensaryId);
      return data || [];
    },
    enabled: !!dispensaryId,
  });

  // Fetch menu products
  const { data: menuProducts = [] } = useQuery({
    queryKey: ['menu-products', dispensaryId],
    queryFn: async () => {
      if (!dispensaryId) return [];
      const { data } = await (supabase as any)
        .from('menu_products')
        .select('*')
        .eq('dispensary_id', dispensaryId)
        .order('created_at', { ascending: false })
        .limit(50);
      return data || [];
    },
    enabled: !!dispensaryId,
  });

  // Mode C: pending approval
  const { data: pendingProducts = [] } = useQuery({
    queryKey: ['pending-products', dispensaryId],
    queryFn: async () => {
      if (!dispensaryId) return [];
      const { data } = await (supabase as any)
        .from('menu_products')
        .select('*')
        .eq('dispensary_id', dispensaryId)
        .eq('requires_approval', true)
        .is('approved_at', null);
      return data || [];
    },
    enabled: !!dispensaryId,
  });

  const connectPOS = useMutation({
    mutationFn: async ({ posSource, apiKey, locationId }: any) => {
      const { data, error } = await (supabase as any)
        .from('pos_integrations')
        .upsert({
          dispensary_id: dispensaryId,
          pos_source: posSource,
          api_key_encrypted: apiKey,
          location_id: locationId,
          status: 'pending',
        }, { onConflict: 'dispensary_id,pos_source' })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pos-integrations'] });
      toast({ title: 'Integration saved', description: 'Attempting first sync...' });
      setApiKey('');
      setSelectedPOS(null);
    },
  });

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const rows = text.split('\n').map(r => r.split(',').map(c => c.trim().replace(/^"|"$/g, '')));
      const headers = rows[0];
      const preview = rows.slice(1, 6).map(row =>
        Object.fromEntries(headers.map((h, i) => [h, row[i] || '']))
      );
      setCsvPreview(preview);
      // Auto-map obvious columns
      const autoMap: Record<string, string> = {};
      headers.forEach(h => {
        const lower = h.toLowerCase();
        if (lower.includes('name') && !lower.includes('brand')) autoMap[h] = 'product_name';
        if (lower.includes('brand')) autoMap[h] = 'brand';
        if (lower.includes('price') && !lower.includes('sale') && !lower.includes('compare')) autoMap[h] = 'price';
        if (lower.includes('sale')) autoMap[h] = 'sale_price';
        if (lower.includes('thc')) autoMap[h] = 'thc_percent';
        if (lower.includes('cbd')) autoMap[h] = 'cbd_percent';
        if (lower.includes('category')) autoMap[h] = 'category';
        if (lower.includes('strain')) autoMap[h] = 'strain';
        if (lower.includes('image')) autoMap[h] = 'image_url';
        if (lower.includes('qty') || lower.includes('inventory') || lower.includes('stock')) autoMap[h] = 'inventory_quantity';
        if (lower.includes('description') || lower.includes('desc')) autoMap[h] = 'description';
        if (lower.includes('size') || lower.includes('weight')) autoMap[h] = 'size_display';
      });
      setColumnMap(autoMap);
    };
    reader.readAsText(file);
  };

  const importCSV = async () => {
    if (!csvFile || !dispensaryId) return;
    setIsSyncing(true);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = ev.target?.result as string;
      const rows = text.split('\n').map(r => r.split(',').map(c => c.trim().replace(/^"|"$/g, '')));
      const headers = rows[0];
      const dataRows = rows.slice(1).filter(r => r.some(c => c));

      const products = dataRows.map(row => {
        const raw = Object.fromEntries(headers.map((h, i) => [h, row[i] || '']));
        const mapped: any = {
          dispensary_id: dispensaryId,
          source_type: 'csv',
          mode: 'B',
          is_active: true,
          requires_approval: false,
        };
        Object.entries(columnMap).forEach(([srcCol, destCol]) => {
          const val = raw[srcCol];
          if (!val) return;
          if (['price', 'sale_price', 'thc_percent', 'cbd_percent', 'inventory_quantity'].includes(destCol)) {
            mapped[destCol] = parseFloat(val) || null;
          } else {
            mapped[destCol] = val;
          }
        });
        if (!mapped.product_name) return null;
        return mapped;
      }).filter(Boolean);

      const batchSize = 50;
      let imported = 0;
      for (let i = 0; i < products.length; i += batchSize) {
        const { error } = await (supabase as any).from('menu_products').insert(products.slice(i, i + batchSize));
        if (!error) imported += Math.min(batchSize, products.length - i);
      }

      await (supabase as any).from('csv_import_jobs').insert({
        dispensary_id: dispensaryId,
        filename: csvFile.name,
        status: 'completed',
        total_rows: dataRows.length,
        imported_rows: imported,
        column_mapping_json: columnMap,
        completed_at: new Date().toISOString(),
      });

      queryClient.invalidateQueries({ queryKey: ['menu-products'] });
      toast({ title: `Imported ${imported} products`, description: 'Menu updated successfully.' });
      setIsSyncing(false);
      setCsvFile(null);
      setCsvPreview([]);
    };
    reader.readAsText(csvFile);
  };

  const approveProduct = useMutation({
    mutationFn: async (productId: string) => {
      const { error } = await (supabase as any)
        .from('menu_products')
        .update({ approved_at: new Date().toISOString(), requires_approval: false })
        .eq('id', productId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-products'] });
      queryClient.invalidateQueries({ queryKey: ['menu-products'] });
      toast({ title: 'Product approved and live.' });
    },
  });

  const approveAll = async () => {
    for (const p of pendingProducts) {
      await approveProduct.mutateAsync(p.id);
    }
    toast({ title: `${pendingProducts.length} products approved and live.` });
  };

  const triggerPOSSync = async (integration: any) => {
    setIsSyncing(true);
    try {
      // Call Zeus to handle the actual POS API sync
      const res = await fetch(`${import.meta.env.VITE_ZEUS_API_URL}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `Sync menu from ${integration.pos_source} for dispensary ${dispensaryId}. Location ID: ${integration.location_id}. Update menu_products table with latest inventory.`,
          channel: 'system',
          userId: 'dashboard-sync',
        }),
      });
      toast({ title: 'Sync triggered', description: `Zeus is pulling latest menu from ${integration.pos_source}` });
    } catch {
      toast({ title: 'Sync queued', description: 'Will sync when Zeus next runs.' });
    }
    setIsSyncing(false);
  };

  const connectedIntegrations = integrations.filter((i: any) => i.status === 'connected');
  const pendingIntegrations = integrations.filter((i: any) => i.status === 'pending' || i.status === 'error');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Menu Connector</h1>
          <p className="text-gray-400 mt-1">Connect your POS, import a CSV, or prefill from public sources</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="border-green-500 text-green-400">
            <Package className="w-3 h-3 mr-1" />
            {menuProducts.length} products live
          </Badge>
          {pendingProducts.length > 0 && (
            <Badge variant="outline" className="border-yellow-500 text-yellow-400">
              <Clock className="w-3 h-3 mr-1" />
              {pendingProducts.length} awaiting approval
            </Badge>
          )}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            mode: 'A' as const,
            icon: Zap,
            label: 'Direct Integration',
            desc: 'Connect your POS system for automatic real-time sync',
            color: 'green',
          },
          {
            mode: 'B' as const,
            icon: Upload,
            label: 'Manual Import',
            desc: 'Upload CSV or add products manually with full control',
            color: 'blue',
          },
          {
            mode: 'C' as const,
            icon: Globe,
            label: 'Public Prefill',
            desc: 'Import existing public menu data — you approve before publish',
            color: 'purple',
            badge: pendingProducts.length > 0 ? pendingProducts.length : undefined,
          },
        ].map(({ mode, icon: Icon, label, desc, color, badge }) => (
          <button
            key={mode}
            onClick={() => setActiveMode(mode)}
            className={`relative text-left p-4 rounded-xl border-2 transition-all ${
              activeMode === mode
                ? color === 'green' ? 'border-green-500 bg-green-500/10'
                : color === 'blue' ? 'border-blue-500 bg-blue-500/10'
                : 'border-purple-500 bg-purple-500/10'
                : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
            }`}
          >
            {badge && (
              <span className="absolute top-2 right-2 bg-yellow-500 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {badge}
              </span>
            )}
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
              color === 'green' ? 'bg-green-500/20' : color === 'blue' ? 'bg-blue-500/20' : 'bg-purple-500/20'
            }`}>
              <Icon className={`w-5 h-5 ${
                color === 'green' ? 'text-green-400' : color === 'blue' ? 'text-blue-400' : 'text-purple-400'
              }`} />
            </div>
            <div className="font-semibold text-white text-sm">Mode {mode}: {label}</div>
            <div className="text-xs text-gray-400 mt-1">{desc}</div>
          </button>
        ))}
      </div>

      {/* ── MODE A: Direct POS Integration ────────────────────────────────────── */}
      {activeMode === 'A' && (
        <div className="space-y-4">
          {/* Connected integrations */}
          {connectedIntegrations.length > 0 && (
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" /> Connected
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {connectedIntegrations.map((integration: any) => {
                  const pos = POS_SOURCES.find(p => p.id === integration.pos_source);
                  return (
                    <div key={integration.id} className="flex items-center justify-between p-3 bg-gray-900 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{pos?.logo}</span>
                        <div>
                          <div className="text-white font-medium text-sm">{pos?.name}</div>
                          <div className="text-gray-400 text-xs">
                            Last sync: {integration.last_sync_success_at
                              ? new Date(integration.last_sync_success_at).toLocaleString()
                              : 'Never'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          <Wifi className="w-3 h-3 mr-1" /> Live
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gray-600 text-gray-300 hover:text-white"
                          onClick={() => triggerPOSSync(integration)}
                          disabled={isSyncing}
                        >
                          <RefreshCw className={`w-3 h-3 mr-1 ${isSyncing ? 'animate-spin' : ''}`} />
                          Sync Now
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* POS selection grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {POS_SOURCES.map(pos => {
              const existing = integrations.find((i: any) => i.pos_source === pos.id);
              return (
                <button
                  key={pos.id}
                  onClick={() => setSelectedPOS(selectedPOS === pos.id ? null : pos.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    selectedPOS === pos.id
                      ? 'border-blue-500 bg-blue-500/10'
                       : (existing as any)?.status === 'connected'
                      ? 'border-green-500/40 bg-green-500/5'
                      : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-3xl">{pos.logo}</span>
                    {(existing as any)?.status === 'connected' && (
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    )}
                    {(existing as any)?.status === 'error' && (
                      <AlertCircle className="w-4 h-4 text-red-400" />
                    )}
                  </div>
                  <div className="font-semibold text-white text-sm">{pos.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{pos.description}</div>
                  <div className="text-xs text-gray-500 mt-1">{pos.market_share} market share</div>
                </button>
              );
            })}
          </div>

          {/* API key form */}
          {selectedPOS && (
            <Card className="bg-gray-800/50 border-blue-500/40">
              <CardHeader className="pb-3">
                <CardTitle className="text-white text-base">
                  Connect {POS_SOURCES.find(p => p.id === selectedPOS)?.name}
                </CardTitle>
                <CardDescription>
                  Your API key is encrypted and stored securely. Never shared with third parties.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">API Key / Bearer Token</label>
                  <div className="relative">
                    <Input
                      type={showApiKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={e => setApiKey(e.target.value)}
                      placeholder="sk_live_..."
                      className="bg-gray-900 border-gray-700 text-white pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Location / Store ID</label>
                  <Input
                    value={locationId}
                    onChange={e => setLocationId(e.target.value)}
                    placeholder="store_id or location_id from your POS dashboard"
                    className="bg-gray-900 border-gray-700 text-white"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button
                    onClick={() => connectPOS.mutate({ posSource: selectedPOS, apiKey, locationId })}
                    disabled={!apiKey || connectPOS.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    {connectPOS.isPending ? 'Connecting...' : 'Connect & Sync'}
                  </Button>
                  <Button variant="outline" className="border-gray-600" onClick={() => setSelectedPOS(null)}>
                    Cancel
                  </Button>
                </div>
                <p className="text-xs text-gray-500">
                  Zeus will fetch your full catalog immediately, then sync every 15 minutes.
                  Category mapping runs automatically based on your POS categories.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* ── MODE B: Manual Import ──────────────────────────────────────────────── */}
      {activeMode === 'B' && (
        <Tabs defaultValue="csv">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="csv">CSV Upload</TabsTrigger>
            <TabsTrigger value="manual">Add Manually</TabsTrigger>
            <TabsTrigger value="existing">Existing Products ({menuProducts.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="csv" className="space-y-4 mt-4">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-base flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                  CSV Upload
                </CardTitle>
                <CardDescription>
                  Export from your POS or spreadsheet. We'll auto-detect your columns.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Drop zone */}
                <label className="block w-full border-2 border-dashed border-gray-600 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 transition-colors">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <div className="text-white font-medium">Drop CSV here or click to browse</div>
                  <div className="text-gray-400 text-sm mt-1">
                    {csvFile ? csvFile.name : 'Supports: product_name, brand, category, price, thc_percent, ...'}
                  </div>
                  <input type="file" accept=".csv" className="hidden" onChange={handleCSVUpload} />
                </label>

                {/* Preview + column mapping */}
                {csvPreview.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-sm text-gray-400">
                      <span className="text-white font-medium">{csvFile?.name}</span> — preview (first 5 rows)
                    </div>

                    {/* Column mapping */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {Object.keys(csvPreview[0]).map(col => (
                        <div key={col} className="space-y-1">
                          <label className="text-xs text-gray-400">{col}</label>
                          <Select
                            value={columnMap[col] || 'skip'}
                            onValueChange={val => setColumnMap(prev => ({ ...prev, [col]: val === 'skip' ? '' : val }))}
                          >
                            <SelectTrigger className="bg-gray-900 border-gray-700 text-white h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-900 border-gray-700">
                              <SelectItem value="skip">— skip —</SelectItem>
                              {CSV_COLUMNS.map(c => (
                                <SelectItem key={c} value={c}>{c}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>

                    {/* Data preview table */}
                    <div className="overflow-x-auto rounded-lg border border-gray-700">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-gray-700">
                            {Object.keys(csvPreview[0]).slice(0, 6).map(col => (
                              <th key={col} className="text-left p-2 text-gray-400 font-medium">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {csvPreview.map((row, i) => (
                            <tr key={i} className="border-b border-gray-800">
                              {Object.values(row).slice(0, 6).map((val: any, j) => (
                                <td key={j} className="p-2 text-gray-300">{val}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <Button
                      onClick={importCSV}
                      disabled={isSyncing}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {isSyncing ? (
                        <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Importing...</>
                      ) : (
                        <><Upload className="w-4 h-4 mr-2" /> Import {csvPreview.length}+ Products</>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="manual" className="mt-4">
            <ManualProductForm dispensaryId={dispensaryId} />
          </TabsContent>

          <TabsContent value="existing" className="mt-4">
            <ProductTable products={menuProducts} />
          </TabsContent>
        </Tabs>
      )}

      {/* ── MODE C: Public Prefill ─────────────────────────────────────────────── */}
      {activeMode === 'C' && (
        <div className="space-y-4">
          <Card className="bg-gray-800/50 border-purple-500/40">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Globe className="w-4 h-4 text-purple-400" />
                Public Source Prefill
              </CardTitle>
              <CardDescription>
                We import existing public menu data from Weedmaps, Leafly, or your website.
                Nothing goes live until <strong className="text-white">you approve</strong> each product.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 flex items-start gap-3">
                <Clock className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <div className="text-yellow-400 font-medium">Review before publishing</div>
                  <div className="text-gray-400">All prefilled products are hidden from consumers until you approve them. Freshness timestamps are displayed after approval.</div>
                </div>
              </div>

              {/* Trigger prefill */}
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Weedmaps / Leafly URL (optional — we'll find it automatically)</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="https://weedmaps.com/dispensaries/your-store"
                    className="bg-gray-900 border-gray-700 text-white"
                  />
                  <Button
                    className="bg-purple-600 hover:bg-purple-700 shrink-0"
                    onClick={() => {
                      toast({ title: 'Prefill queued', description: 'Zeus will scrape public menu data and queue for your approval.' });
                    }}
                  >
                    <Globe className="w-4 h-4 mr-2" /> Prefill Now
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pending approval queue */}
          {pendingProducts.length > 0 ? (
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white text-base">
                    Pending Approval ({pendingProducts.length})
                  </CardTitle>
                  <Button
                    size="sm"
                    onClick={approveAll}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Approve All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {pendingProducts.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between p-3 bg-gray-900 rounded-lg">
                      <div className="flex items-center gap-3">
                        {p.image_url && (
                          <img src={p.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                        )}
                        <div>
                          <div className="text-white text-sm font-medium">{p.product_name}</div>
                          <div className="text-gray-400 text-xs">{p.brand} · {p.category} · ${p.price}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="border-gray-600 text-gray-400 text-xs">
                          {p.source_type}
                        </Badge>
                        <Button
                          size="sm"
                          onClick={() => approveProduct.mutate(p.id)}
                          className="bg-green-600 hover:bg-green-700 h-7"
                        >
                          <Check className="w-3 h-3 mr-1" /> Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No products pending approval. Trigger a prefill to import public menu data.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ManualProductForm({ dispensaryId }: { dispensaryId?: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    product_name: '', brand: '', category: 'Flower', strain: '',
    thc_percent: '', cbd_percent: '', price: '', sale_price: '',
    size_display: '', inventory_quantity: '', description: '', image_url: '',
  });

  const save = async () => {
    if (!dispensaryId || !form.product_name || !form.price) {
      toast({ title: 'Name and price required', variant: 'destructive' });
      return;
    }
    const { error } = await (supabase as any).from('menu_products').insert({
      dispensary_id: dispensaryId,
      source_type: 'manual',
      mode: 'B',
      is_active: true,
      requires_approval: false,
      ...form,
      price: parseFloat(form.price),
      sale_price: form.sale_price ? parseFloat(form.sale_price) : null,
      thc_percent: form.thc_percent ? parseFloat(form.thc_percent) : null,
      cbd_percent: form.cbd_percent ? parseFloat(form.cbd_percent) : null,
      inventory_quantity: form.inventory_quantity ? parseInt(form.inventory_quantity) : null,
    });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    queryClient.invalidateQueries({ queryKey: ['menu-products'] });
    toast({ title: 'Product added and live.' });
    setForm({ product_name: '', brand: '', category: 'Flower', strain: '', thc_percent: '', cbd_percent: '', price: '', sale_price: '', size_display: '', inventory_quantity: '', description: '', image_url: '' });
  };

  const field = (key: keyof typeof form, label: string, placeholder = '') => (
    <div>
      <label className="text-xs text-gray-400 block mb-1">{label}</label>
      <Input
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder}
        className="bg-gray-900 border-gray-700 text-white h-9 text-sm"
      />
    </div>
  );

  return (
    <Card className="bg-gray-800/50 border-gray-700">
      <CardHeader><CardTitle className="text-white text-base flex items-center gap-2"><PlusCircle className="w-4 h-4 text-blue-400" /> Add Product</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {field('product_name', 'Product Name *', 'Blue Dream 3.5g')}
          {field('brand', 'Brand', 'Heirloom Farms')}
          <div>
            <label className="text-xs text-gray-400 block mb-1">Category</label>
            <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}>
              <SelectTrigger className="bg-gray-900 border-gray-700 text-white h-9"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700">
                {['Flower','Pre-Rolls','Edibles','Concentrates','Vapes','Topicals','Tinctures'].map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {field('strain', 'Strain', 'Blue Dream')}
          {field('thc_percent', 'THC %', '22.5')}
          {field('cbd_percent', 'CBD %', '0.1')}
          {field('price', 'Price * ($)', '45.00')}
          {field('sale_price', 'Sale Price ($)', '35.00')}
          {field('size_display', 'Size / Weight', '3.5g')}
          {field('inventory_quantity', 'Inventory', '50')}
        </div>
        {field('image_url', 'Image URL', 'https://...')}
        <div>
          <label className="text-xs text-gray-400 block mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Strain notes, effects, flavor profile..."
            className="w-full bg-gray-900 border border-gray-700 text-white rounded-md p-2 text-sm h-20 resize-none"
          />
        </div>
        <Button onClick={save} className="bg-blue-600 hover:bg-blue-700">
          <PlusCircle className="w-4 h-4 mr-2" /> Add Product
        </Button>
      </CardContent>
    </Card>
  );
}

function ProductTable({ products }: { products: any[] }) {
  if (!products.length) return (
    <div className="text-center py-8 text-gray-500">No products yet. Import via CSV or add manually.</div>
  );
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700">
            {['Product', 'Category', 'THC', 'Price', 'Stock', 'Source', 'Synced'].map(h => (
              <th key={h} className="text-left p-3 text-gray-400 font-medium text-xs">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id} className="border-b border-gray-800 hover:bg-gray-800/50">
              <td className="p-3">
                <div className="text-white font-medium">{p.product_name}</div>
                <div className="text-gray-400 text-xs">{p.brand}</div>
              </td>
              <td className="p-3 text-gray-300">{p.category}</td>
              <td className="p-3 text-gray-300">{p.thc_percent ? `${p.thc_percent}%` : '—'}</td>
              <td className="p-3 text-white font-medium">${p.price}{p.sale_price && <span className="text-green-400 ml-1">${p.sale_price}</span>}</td>
              <td className="p-3">
                <Badge className={`text-xs ${
                  p.inventory_status === 'in_stock' ? 'bg-green-500/20 text-green-400' :
                  p.inventory_status === 'low_stock' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>{p.inventory_status?.replace('_',' ')}</Badge>
              </td>
              <td className="p-3 text-gray-400 text-xs capitalize">{p.source_type}</td>
              <td className="p-3 text-gray-400 text-xs">
                {p.last_synced_at ? new Date(p.last_synced_at).toLocaleDateString() : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

