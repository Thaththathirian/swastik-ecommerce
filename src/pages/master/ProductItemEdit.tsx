import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ERPLayout } from "@/components/ERPLayout";
import { ERP_BASE as BASE } from "@/lib/erpBase";
import {
  Home, Package, Layers, Grid, Tag, DollarSign,
  Percent, Box, Settings, Shield, Loader2, Save, ArrowLeft, ChevronDown, X,
} from "lucide-react";

/* ── TagSelect ────────────────────────────────────────────────────────────── */
function TagSelect({
  options, value, onChange, placeholder = "Click to select…",
}: {
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const remove = (v: string) => onChange(value.filter(x => x !== v));
  const toggle = (v: string) => {
    onChange(value.includes(v) ? value.filter(x => x !== v) : [...value, v]);
  };

  const filtered = options.filter(o =>
    !search || o.label.toLowerCase().includes(search.toLowerCase())
  );
  const selectedOpts = value.map(v => options.find(o => o.value === v)).filter(Boolean) as { value: string; label: string }[];

  return (
    <div className="relative" ref={ref}>
      {/* Input area showing tags */}
      <div
        onClick={() => setOpen(o => !o)}
        className="min-h-[40px] w-full border border-slate-200 rounded-md px-2 py-1.5 flex flex-wrap gap-1 cursor-pointer bg-white focus-within:ring-2 focus-within:ring-orange-300 focus-within:border-orange-400"
      >
        {selectedOpts.length === 0 && (
          <span className="text-slate-400 text-sm self-center px-1">{placeholder}</span>
        )}
        {selectedOpts.map(o => (
          <span key={o.value} className="inline-flex items-center gap-1 bg-orange-100 text-orange-800 text-xs font-medium px-2 py-0.5 rounded-full">
            {o.label}
            <button
              type="button"
              onClick={e => { e.stopPropagation(); remove(o.value); }}
              className="text-orange-500 hover:text-orange-700 leading-none"
            >
              <X size={11} />
            </button>
          </span>
        ))}
        <span className="ml-auto self-center text-slate-300 pl-1"><ChevronDown size={14} /></span>
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg">
          <div className="p-2 border-b border-slate-100">
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search…"
              className="w-full text-sm border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-orange-300"
            />
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filtered.length === 0 && (
              <p className="text-xs text-slate-400 px-3 py-2 italic">No options found</p>
            )}
            {filtered.map(o => {
              const selected = value.includes(o.value);
              return (
                <div
                  key={o.value}
                  onClick={() => toggle(o.value)}
                  className={`flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 ${selected ? "bg-orange-50/60 font-medium" : ""}`}
                >
                  <input type="checkbox" checked={selected} readOnly className="accent-orange-500 pointer-events-none" />
                  <span className={selected ? "text-orange-700" : "text-slate-700"}>{o.label}</span>
                </div>
              );
            })}
          </div>
          <div className="px-3 py-1.5 border-t border-slate-100 flex justify-between">
            <span className="text-xs text-slate-400">{value.length} selected</span>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-orange-500 hover:text-orange-700 font-medium">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Types ───────────────────────────────────────────────────────────────── */
type Opt = { value: string; label: string };

interface ProductData {
  id: string;
  code: string;
  name: string;
  description: string;
  selling_unit_name: string;
  purchase_unit_name: string;
  category_name: string;
  group_name: string;
  model_name: string;
  brand_name: string;
  purchase_price: string;
  dealer_billing_price: string;
  wholesale_price: string;
  mpo: string;
  include_gst: boolean;
  sales_commission_type: string;
  sales_commission_value: string;
  hsn_sac_code: string;
  tax_id: string;
  tax_value: string;
  min_stock: string;
  max_stock: string;
  primary_rack_number_id: string;
  sub_rack_number_id: string;
  is_component: boolean;
  is_active: boolean;
  warranty_terms: string;
  selected_collections: string[];
  selected_bins: string[];
  selected_suppliers: string[];
}

/* ── Section Card ────────────────────────────────────────────────────────── */
function SectionCard({
  title, icon, accent, children,
}: {
  title: string;
  icon: React.ReactNode;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`bg-white rounded-lg border border-slate-200 border-l-4 ${accent} shadow-sm`}>
      <div className="px-5 py-3 border-b border-slate-100">
        <h6 className="flex items-center gap-2 font-semibold text-slate-700 text-sm">
          {icon}{title}
        </h6>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

/* ── Field ───────────────────────────────────────────────────────────────── */
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400";
const selectCls = inputCls;
const readonlyCls = "w-full border border-slate-100 rounded-md px-3 py-2 text-sm text-slate-500 bg-slate-50";

/* ── MultiSelect ────────────────────────────────────────────────────────── */
function MultiSelect({
  options, value, onChange, placeholder,
}: {
  options: Opt[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const toggle = (v: string) => {
    onChange(value.includes(v) ? value.filter(x => x !== v) : [...value, v]);
  };
  return (
    <div className="border border-slate-200 rounded-md overflow-hidden">
      <div className="max-h-36 overflow-y-auto divide-y divide-slate-50">
        {options.length === 0 && (
          <p className="px-3 py-2 text-xs text-slate-400 italic">{placeholder || "No options"}</p>
        )}
        {options.map(o => (
          <label key={o.value} className="flex items-center gap-2 px-3 py-1.5 hover:bg-orange-50 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={value.includes(o.value)}
              onChange={() => toggle(o.value)}
              className="accent-orange-500"
            />
            <span className="text-xs text-slate-700">{o.label}</span>
          </label>
        ))}
      </div>
      {value.length > 0 && (
        <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-1">
          {value.map(v => {
            const o = options.find(x => x.value === v);
            return (
              <span key={v} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs">
                {o?.label || v}
                <button type="button" onClick={() => toggle(v)} className="text-orange-400 hover:text-orange-700">×</button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── ProductItemEdit ─────────────────────────────────────────────────────── */
export default function ProductItemEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");

  /* form state */
  const [form, setForm] = useState({
    icode: "", name: "", description: "",
    purchaseprice: "", dealerbprice: "", wholesaleprice: "", mop: "",
    include_gst: false,
    sales_commission_type: "", sales_commission_value: "",
    code: "", tax: "",
    minimumstock: "", maximumstock: "",
    primary_rack_number_id: "", sub_rack_number_id: "",
    is_component: false, is_active: true,
    warranty_terms: "",
    product_collection: [] as string[],
    bin_number_id: [] as string[],
    suppliers: [] as string[],
  });

  /* dropdown options */
  const [taxes,       setTaxes]       = useState<Opt[]>([]);
  const [collections, setCollections] = useState<Opt[]>([]);
  const [suppliers,   setSuppliers]   = useState<Opt[]>([]);
  const [primaryRacks,setPrimaryRacks]= useState<Opt[]>([]);
  const [subRacks,    setSubRacks]    = useState<Opt[]>([]);
  const [bins,        setBins]        = useState<Opt[]>([]);

  const loadJson = useCallback(async (url: string) => {
    try { const r = await fetch(url); return await r.json(); } catch { return null; }
  }, []);

  /* Load product + static options */
  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`${BASE}master/product_item_edit_json/${id}`).then(r => r.json()),
      fetch(`${BASE}master/get_form_options`).then(r => r.json()),
    ]).then(([resp, opts]) => {
      // API returns { success, product: {...}, selected_suppliers: [...], sub_racks: [...], ... }
      const p = resp.product || resp;

      // selected_collections and selected_bins are already plain ID arrays from array_column()
      // selected_suppliers are full objects — extract ids
      const selCollections = (resp.selected_collections || []).map(String);
      const selBins        = (resp.selected_bins        || []).map(String);
      const selSuppliers   = (resp.selected_suppliers   || []).map(
        (s: { id: string } | string) => typeof s === "object" ? String(s.id) : String(s)
      );

      setProduct({ ...p, selected_suppliers: selSuppliers, selected_collections: selCollections, selected_bins: selBins });

      const toOpt = (arr?: { id: string; name: string }[]) =>
        (arr || []).map(x => ({ value: String(x.id), label: x.name }));

      // taxes use { id, value } — label is the tax percentage, not name
      setTaxes(
        (opts.taxes || []).map((t: { id: string; value: string; name?: string }) => ({
          value: String(t.id),
          label: t.name ? `${t.value}% - ${t.name}` : `${t.value}%`,
        }))
      );
      setCollections(toOpt(opts.collections));
      setPrimaryRacks(toOpt(opts.primary_racks));
      setSuppliers(
        (opts.suppliers || []).map((s: { id: string; name: string; contact_no: string }) => ({
          value: String(s.id),
          label: `${s.name}${s.contact_no ? " | " + s.contact_no : ""}`,
        }))
      );

      // Use sub_racks from response directly (already loaded for this product's primary rack)
      if (resp.sub_racks && resp.sub_racks.length > 0) {
        setSubRacks(resp.sub_racks.map((r: { id: string; name: string }) => ({ value: String(r.id), label: r.name })));
      }

      const toBool = (v: unknown) => v === "1" || v === 1 || v === true;

      setForm(f => ({
        ...f,
        icode:                  p.code || "",
        name:                   p.name || "",
        description:            p.description || "",
        purchaseprice:          p.purchase_price || "",
        dealerbprice:           p.dealer_billing_price || "",
        wholesaleprice:         p.wholesale_price || "",
        mop:                    p.mpo || "",
        include_gst:            toBool(p.include_gst),
        sales_commission_type:  p.sales_commission_type || "",
        sales_commission_value: p.sales_commission_value || "",
        code:                   p.hsn_sac_code || "",
        tax:                    p.tax_master_id ? String(p.tax_master_id) : "",
        minimumstock:           p.min_stock || "",
        maximumstock:           p.max_stock || "",
        primary_rack_number_id: p.primary_rack_number_id ? String(p.primary_rack_number_id) : "",
        sub_rack_number_id:     p.sub_rack_number_id ? String(p.sub_rack_number_id) : "",
        is_component:           toBool(p.is_component),
        is_active:              p.is_active !== "0" && p.is_active !== 0 && p.is_active !== false,
        warranty_terms:         p.warranty_terms || "",
        product_collection:     selCollections,
        bin_number_id:          selBins,
        suppliers:              selSuppliers,
      }));
      initialised.current = true;
    }).catch(() => setError("Failed to load product."))
      .finally(() => setLoading(false));
  }, [id, BASE]);

  /* track whether form has been initialised from API (to avoid cascade wiping pre-filled values) */
  const initialised = useRef(false);

  /* Cascade: primary rack → subracks */
  useEffect(() => {
    const rackId = form.primary_rack_number_id;
    if (rackId) {
      loadJson(`${BASE}master/get_subracks_by_rack?rack_id=${rackId}`)
        .then((d: { id: string; name: string }[] | null) => {
          setSubRacks((d || []).map(x => ({ value: String(x.id), label: x.name })));
        });
    } else if (initialised.current) {
      // only clear when user deliberately clears the rack (not on first load)
      setSubRacks([]);
      setForm(f => ({ ...f, sub_rack_number_id: "", bin_number_id: [] }));
    }
  }, [form.primary_rack_number_id, loadJson]);

  /* Cascade: subrack → bins */
  useEffect(() => {
    const srId = form.sub_rack_number_id;
    if (srId) {
      loadJson(`${BASE}master/get_bins_by_subrack?subrack_id=${srId}`)
        .then((d: { id: string; name: string }[] | null) => {
          setBins((d || []).map(x => ({ value: String(x.id), label: x.name })));
        });
    } else if (initialised.current) {
      setBins([]);
      setForm(f => ({ ...f, bin_number_id: [] }));
    }
  }, [form.sub_rack_number_id, loadJson]);

  const set = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) =>
    setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(""); setSuccess("");
    try {
      const res = await fetch(`${BASE}master/product_item_update_json/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success || json.type === "success") {
        setSuccess("Product updated successfully.");
        setTimeout(() => navigate("/master/product_item_view"), 1200);
      } else {
        setError(json.message || "Update failed.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ERPLayout>
        <div className="flex items-center justify-center py-24 text-slate-400">
          <Loader2 size={28} className="animate-spin mr-3" />
          <span>Loading product…</span>
        </div>
      </ERPLayout>
    );
  }

  return (
    <ERPLayout>
      {/* Title + breadcrumb */}
      <h4 className="text-xl font-bold text-slate-800 mb-0">Edit Product</h4>
      <nav className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 mb-5">
        <Link to="/" className="hover:text-orange-500 transition-colors"><Home size={12} /></Link>
        <span>/</span>
        <Link to="/master/product_item_view" className="hover:text-orange-500 transition-colors">Product Master</Link>
        <span>/</span>
        <Link to="/master/product_item_view" className="hover:text-orange-500 transition-colors">Product</Link>
        <span>/</span>
        <span className="text-slate-500">Edit</span>
      </nav>

      {/* Alerts */}
      {error   && <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
      {success && <div className="mb-4 px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* ── Item Details ── */}
          <SectionCard title="Item Details" icon={<Package size={14} className="text-blue-500" />} accent="border-l-blue-500">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Item Code" required>
                <input className={inputCls} value={form.icode} onChange={e => set("icode", e.target.value)} required placeholder="Item Code" />
              </Field>
              <Field label="Item Name" required>
                <input className={inputCls} value={form.name} onChange={e => set("name", e.target.value)} required placeholder="Item Name" />
              </Field>
              <div className="col-span-2">
                <Field label="Description">
                  <input className={inputCls} value={form.description} onChange={e => set("description", e.target.value)} placeholder="Description" />
                </Field>
              </div>
            </div>
          </SectionCard>

          {/* ── UOM ── */}
          <SectionCard title="UOM" icon={<Layers size={14} className="text-cyan-500" />} accent="border-l-cyan-500">
            <div className="grid grid-cols-1 gap-3">
              <Field label="Selling Unit of Materials">
                <p className={readonlyCls}>{product?.selling_unit_name || "—"}</p>
              </Field>
              <Field label="Purchase Unit of Materials">
                <p className={readonlyCls}>{product?.purchase_unit_name || "—"}</p>
              </Field>
            </div>
          </SectionCard>

          {/* ── Categorisation ── */}
          <SectionCard title="Categorisation" icon={<Grid size={14} className="text-yellow-500" />} accent="border-l-yellow-400">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category"><p className={readonlyCls}>{product?.category_name || "—"}</p></Field>
              <Field label="Model"><p className={readonlyCls}>{product?.model_name || "—"}</p></Field>
              <Field label="Group"><p className={readonlyCls}>{product?.group_name || "—"}</p></Field>
              <Field label="Brand"><p className={readonlyCls}>{product?.brand_name || "—"}</p></Field>
              <div className="col-span-2">
                <Field label="Product Collection">
                  <TagSelect
                    options={collections}
                    value={form.product_collection}
                    onChange={v => set("product_collection", v)}
                    placeholder="Click to select collections…"
                  />
                </Field>
              </div>
            </div>
          </SectionCard>

          {/* ── Price Details ── */}
          <SectionCard title="Price Details" icon={<Tag size={14} className="text-green-500" />} accent="border-l-green-500">
            <div className="grid grid-cols-1 gap-3">
              <Field label="Purchase Price">
                <input type="number" step="0.01" className={inputCls} value={form.purchaseprice} onChange={e => set("purchaseprice", e.target.value)} placeholder="0.00" />
              </Field>
              <Field label="Dealer Billing Price">
                <input type="number" step="0.01" className={inputCls} value={form.dealerbprice} onChange={e => set("dealerbprice", e.target.value)} placeholder="0.00" />
              </Field>
              <Field label="Wholesale Price">
                <input type="number" step="0.01" className={inputCls} value={form.wholesaleprice} onChange={e => set("wholesaleprice", e.target.value)} placeholder="0.00" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="MOP">
                  <input type="number" step="0.01" className={inputCls} value={form.mop} onChange={e => set("mop", e.target.value)} placeholder="0.00" />
                </Field>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-slate-600">
                    <input type="checkbox" checked={form.include_gst} onChange={e => set("include_gst", e.target.checked)} className="accent-orange-500" />
                    Price Includes GST
                  </label>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* ── Sales Commission ── */}
          <SectionCard title="Sales Commission" icon={<DollarSign size={14} className="text-cyan-500" />} accent="border-l-cyan-400">
            <div className="grid grid-cols-1 gap-3">
              <Field label="Commission Type">
                <select className={selectCls} value={form.sales_commission_type} onChange={e => set("sales_commission_type", e.target.value)}>
                  <option value="">Select Commission Type</option>
                  <option value="1">Percentagewise</option>
                  <option value="2">Amount per Unit wise</option>
                </select>
              </Field>
              <Field label="Commission Value">
                <input type="number" step="0.01" className={inputCls} value={form.sales_commission_value} onChange={e => set("sales_commission_value", e.target.value)} placeholder="0.00" />
              </Field>
            </div>
          </SectionCard>

          {/* ── Tax Details ── */}
          <SectionCard title="Tax Details" icon={<Percent size={14} className="text-red-500" />} accent="border-l-red-400">
            <div className="grid grid-cols-1 gap-3">
              <Field label="HSN / SAC Code">
                <input className={inputCls} value={form.code} onChange={e => set("code", e.target.value)} placeholder="HSN / SAC Code" />
              </Field>
              <Field label="Tax">
                <select className={selectCls} value={form.tax} onChange={e => set("tax", e.target.value)}>
                  <option value="">Select Tax</option>
                  {taxes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </Field>
            </div>
          </SectionCard>

          {/* ── Stock Details ── */}
          <SectionCard title="Stock Details" icon={<Box size={14} className="text-slate-500" />} accent="border-l-slate-400">
            <div className="grid grid-cols-1 gap-3">
              <Field label="Minimum Stock">
                <input type="number" className={inputCls} value={form.minimumstock} onChange={e => set("minimumstock", e.target.value)} placeholder="0" />
              </Field>
              <Field label="Maximum Stock">
                <input type="number" className={inputCls} value={form.maximumstock} onChange={e => set("maximumstock", e.target.value)} placeholder="0" />
              </Field>
            </div>
          </SectionCard>

          {/* ── Bin / Rack ── */}
          <SectionCard title="Bin Number / Rack Number" icon={<Layers size={14} className="text-yellow-500" />} accent="border-l-yellow-400">
            <div className="grid grid-cols-1 gap-3">
              <Field label="Primary Rack Number">
                <select
                  className={selectCls}
                  value={form.primary_rack_number_id}
                  onChange={e => {
                    initialised.current = true;
                    set("primary_rack_number_id", e.target.value);
                    setForm(f => ({ ...f, sub_rack_number_id: "", bin_number_id: [] }));
                  }}
                >
                  <option value="">Select Primary Rack</option>
                  {primaryRacks.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </Field>
              <Field label="Sub-Rack Number">
                <select
                  className={selectCls}
                  value={form.sub_rack_number_id}
                  onChange={e => {
                    initialised.current = true;
                    set("sub_rack_number_id", e.target.value);
                    setForm(f => ({ ...f, bin_number_id: [] }));
                  }}
                  disabled={!form.primary_rack_number_id}
                >
                  <option value="">Select Sub-Rack</option>
                  {subRacks.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </Field>
              <Field label="Bin Number">
                {!form.sub_rack_number_id
                  ? <p className="text-xs text-slate-400 italic py-2">Select sub-rack first</p>
                  : <TagSelect
                      options={bins}
                      value={form.bin_number_id}
                      onChange={v => set("bin_number_id", v)}
                      placeholder="Click to select bin numbers…"
                    />
                }
              </Field>
            </div>
          </SectionCard>

          {/* ── Others (Suppliers + is_component) ── */}
          <div className="lg:col-span-2">
            <SectionCard title="Others" icon={<Settings size={14} className="text-slate-700" />} accent="border-l-slate-700">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Field label="Default Suppliers">
                  <TagSelect
                    options={suppliers}
                    value={form.suppliers}
                    onChange={v => set("suppliers", v)}
                    placeholder="Click to select suppliers…"
                  />
                </Field>
                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-slate-600">
                    <input type="checkbox" checked={form.is_component} onChange={e => set("is_component", e.target.checked)} className="accent-orange-500" />
                    Is Component
                  </label>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* ── Warranty & Status ── */}
          <div className="lg:col-span-2">
            <SectionCard title="Warranty & Status" icon={<Shield size={14} className="text-slate-500" />} accent="border-l-slate-400">
              <div className="grid grid-cols-1 gap-3">
                <Field label="Warranty Terms">
                  <textarea
                    className={`${inputCls} resize-none`}
                    rows={3}
                    value={form.warranty_terms}
                    onChange={e => set("warranty_terms", e.target.value)}
                    placeholder="Enter warranty terms"
                  />
                </Field>
                <div>
                  <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-slate-600">
                    <input type="checkbox" checked={form.is_active} onChange={e => set("is_active", e.target.checked)} className="accent-orange-500" />
                    Product Active (uncheck to deactivate)
                  </label>
                  <p className="text-[10px] text-slate-400 mt-1">Deactivated products are hidden from entry pages and reports unless explicitly filtered.</p>
                </div>
              </div>
            </SectionCard>
          </div>

        </div>

        {/* ── Submit bar ── */}
        <div className="flex items-center gap-3 mt-5 pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer border-0"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Saving…" : "Update Product"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/master/product_item_view")}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-white border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ArrowLeft size={15} />Back
          </button>
        </div>
      </form>
    </ERPLayout>
  );
}
