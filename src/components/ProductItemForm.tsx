import { useState, useEffect, useRef } from "react";
import {
  Home, Package, Layers, Grid, Tag, DollarSign,
  Percent, Box, Settings, Shield, ChevronDown, X,
  Image, Truck, Search, Star, Plus, Trash2, Link2,
} from "lucide-react";
import MediaUploader, { ProductMedia } from "@/components/MediaUploader";

/* ── Exported types ──────────────────────────────────────────────────────── */
export type Opt = { value: string; label: string };

export interface FormState {
  icode: string; name: string; description: string;
  purchaseprice: string; dealerbprice: string; wholesaleprice: string; mop: string;
  include_gst: boolean;
  sales_commission_type: string; sales_commission_value: string;
  code: string; tax: string;
  minimumstock: string; maximumstock: string;
  primary_rack_number_id: string; sub_rack_number_id: string;
  is_component: boolean; is_active: boolean; warranty_terms: string;
  product_collection: string[];
  bin_number_id: string[];
  suppliers: string[];
  category_id: string; group_id: string; model_id: string; brand_id: string;
}

export interface EcomState {
  sku: string; slug: string; subCategory: string;
  shortDescription: string; detailedDescription: string; usage: string;
  mrp: string; sellingPrice: string; discountPercent: string; gstPercent: string;
  stockQuantity: string; stockStatus: "in_stock" | "out_of_stock"; lowStockWarning: string;
  isFeatured: boolean; isBestSeller: boolean; isNewArrival: boolean;
  seoTitle: string; seoDescription: string; seoKeywords: string;
  shippingWeight: string; shippingLength: string; shippingWidth: string;
  shippingHeight: string; estimatedDelivery: string;
}

export interface VariantRow {
  id: string; type: string; name: string; price: string; stock: string;
  customAttributes: { id: string; key: string; value: string }[];
}

export interface FeatureSectionRow {
  id: string; title: string;
  items: { id: string; label: string; value: string }[];
}

export interface SpecRow { id: string; key: string; value: string; }

export interface ProductData {
  id: string; code: string; name: string; description: string;
  selling_unit_name: string; purchase_unit_name: string;
  category_name: string; group_name: string; model_name: string; brand_name: string;
  purchase_price: string; dealer_billing_price: string; wholesale_price: string; mpo: string;
  include_gst: boolean; sales_commission_type: string; sales_commission_value: string;
  hsn_sac_code: string; tax_id: string; tax_value: string;
  min_stock: string; max_stock: string;
  primary_rack_number_id: string; sub_rack_number_id: string;
  is_component: boolean; is_active: boolean; warranty_terms: string;
  selected_collections: string[]; selected_bins: string[]; selected_suppliers: string[];
}

/* ── Style constants ─────────────────────────────────────────────────────── */
export const inputCls   = "w-full border border-slate-200 rounded px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-orange-300 focus:border-orange-400";
export const selectCls  = inputCls;
export const readonlyCls = "w-full border border-slate-100 rounded px-3 py-2 text-sm text-slate-500 bg-slate-50";

/* ── TagSelect ───────────────────────────────────────────────────────────── */
function TagSelect({
  options, value, onChange, placeholder = "Click to select…",
}: {
  options: Opt[]; value: string[]; onChange: (v: string[]) => void; placeholder?: string;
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
  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter(x => x !== v) : [...value, v]);

  const filtered = options.filter(o =>
    !search || o.label.toLowerCase().includes(search.toLowerCase())
  );
  const selectedOpts = value
    .map(v => options.find(o => o.value === v))
    .filter(Boolean) as Opt[];

  return (
    <div className="relative" ref={ref}>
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
            <button type="button" onClick={e => { e.stopPropagation(); remove(o.value); }} className="text-orange-500 hover:text-orange-700 leading-none">
              <X size={11} />
            </button>
          </span>
        ))}
        <span className="ml-auto self-center text-slate-300 pl-1"><ChevronDown size={14} /></span>
      </div>
      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg">
          <div className="p-2 border-b border-slate-100">
            <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" className="w-full text-sm border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-orange-300" />
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filtered.length === 0 && <p className="text-xs text-slate-400 px-3 py-2 italic">No options found</p>}
            {filtered.map(o => {
              const selected = value.includes(o.value);
              return (
                <div key={o.value} onClick={() => toggle(o.value)} className={`flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 ${selected ? "bg-orange-50/60 font-medium" : ""}`}>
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

/* ── StringListEditor ────────────────────────────────────────────────────── */
function StringListEditor({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [input, setInput] = useState("");
  const add = () => {
    const v = input.trim();
    if (v && !value.includes(v)) { onChange([...value, v]); setInput(""); }
  };
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1.5">
        <input
          className="flex-1 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-orange-300"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={placeholder || "Type and press Enter"}
        />
        <button type="button" onClick={add} className="px-2.5 py-1.5 rounded bg-orange-100 text-orange-600 text-xs hover:bg-orange-200 transition-colors">
          <Plus size={12} />
        </button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {value.map((v, i) => (
            <span key={i} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] px-2 py-0.5 rounded-full">
              {v}
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-slate-400 hover:text-red-500"><X size={9} /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── SingleSelect ────────────────────────────────────────────────────────── */
function SingleSelect({
  options, value, onChange, placeholder = "Select…", disabled = false,
}: {
  options: Opt[]; value: string; onChange: (v: string) => void; placeholder?: string; disabled?: boolean;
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

  const filtered = options.filter(o =>
    !search || o.label.toLowerCase().includes(search.toLowerCase())
  );
  const selected = options.find(o => o.value === value);

  return (
    <div className="relative" ref={ref}>
      <div
        onClick={() => !disabled && setOpen(o => !o)}
        className={`w-full border rounded px-3 py-2 text-sm flex items-center justify-between bg-white ${disabled ? "border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed" : "border-slate-200 cursor-pointer hover:border-orange-300"} ${open ? "ring-1 ring-orange-300 border-orange-400" : ""}`}
      >
        <span className={selected ? "text-slate-700" : "text-slate-400"}>{selected ? selected.label : placeholder}</span>
        <ChevronDown size={14} className="text-slate-300 shrink-0" />
      </div>
      {open && !disabled && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg">
          <div className="p-2 border-b border-slate-100">
            <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" className="w-full text-sm border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-orange-300" />
          </div>
          <div className="max-h-48 overflow-y-auto">
            <div onClick={() => { onChange(""); setOpen(false); setSearch(""); }} className="px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 text-slate-400 italic">
              {placeholder}
            </div>
            {filtered.length === 0 && <p className="text-xs text-slate-400 px-3 py-2 italic">No options found</p>}
            {filtered.map(o => (
              <div key={o.value} onClick={() => { onChange(o.value); setOpen(false); setSearch(""); }} className={`px-3 py-2 text-sm cursor-pointer hover:bg-orange-50 ${value === o.value ? "bg-orange-50/60 font-medium text-orange-700" : "text-slate-700"}`}>
                {o.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── SectionCard ─────────────────────────────────────────────────────────── */
function SectionCard({ title, icon, accent, children }: { title: string; icon: React.ReactNode; accent: string; children: React.ReactNode }) {
  return (
    <div className={`bg-white rounded-lg border border-slate-200 border-l-4 ${accent} shadow-sm`}>
      <div className="px-4 py-2.5 border-b border-slate-100">
        <h6 className="flex items-center gap-1.5 font-semibold text-slate-700 text-sm">{icon}{title}</h6>
      </div>
      <div className="px-4 py-3">{children}</div>
    </div>
  );
}

/* ── Field ───────────────────────────────────────────────────────────────── */
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

/* ── Props ───────────────────────────────────────────────────────────────── */
export interface ProductItemFormProps {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  ecom: EcomState;
  setEcom: React.Dispatch<React.SetStateAction<EcomState>>;
  media: ProductMedia[]; setMedia: (m: ProductMedia[]) => void;
  tags: string[]; setTags: (t: string[]) => void;
  highlights: string[]; setHighlights: (h: string[]) => void;
  relatedProductIds: string[]; setRelatedProductIds: (ids: string[]) => void;
  variants: VariantRow[]; setVariants: React.Dispatch<React.SetStateAction<VariantRow[]>>;
  featureSections: FeatureSectionRow[]; setFeatureSections: React.Dispatch<React.SetStateAction<FeatureSectionRow[]>>;
  specs: SpecRow[]; setSpecs: React.Dispatch<React.SetStateAction<SpecRow[]>>;
  taxes: Opt[]; collections: Opt[]; suppliers: Opt[];
  primaryRacks: Opt[]; subRacks: Opt[]; bins: Opt[];
  categories: Opt[]; brands: Opt[]; groups: Opt[]; models: Opt[];
  isAddMode: boolean;
  product?: ProductData | null;
  /** Ref shared with page-level cascade effects — set to true on user rack changes */
  initialised: React.MutableRefObject<boolean>;
}

/* ── ProductItemForm ─────────────────────────────────────────────────────── */
export default function ProductItemForm({
  form, setForm, ecom, setEcom,
  media, setMedia,
  tags, setTags, highlights, setHighlights,
  relatedProductIds, setRelatedProductIds,
  variants, setVariants,
  featureSections, setFeatureSections,
  specs, setSpecs,
  taxes, collections, suppliers, primaryRacks, subRacks, bins,
  categories, brands, groups, models,
  isAddMode, product, initialised,
}: ProductItemFormProps) {

  const set = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm(f => ({ ...f, [key]: val }));
  const setE = <K extends keyof EcomState>(key: K, val: EcomState[K]) =>
    setEcom(e => ({ ...e, [key]: val }));

  /* ── Variant helpers ── */
  const addVariant    = () => setVariants(v => [...v, { id: crypto.randomUUID(), type: "", name: "", price: "", stock: "", customAttributes: [] }]);
  const updateVariant = (idx: number, field: keyof VariantRow, val: string) =>
    setVariants(v => v.map((row, i) => i === idx ? { ...row, [field]: val } : row));
  const removeVariant = (idx: number) => setVariants(v => v.filter((_, i) => i !== idx));
  const addVariantAttr = (vIdx: number) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: [...row.customAttributes, { id: crypto.randomUUID(), key: "", value: "" }] } : row));
  const updateVariantAttr = (vIdx: number, aIdx: number, field: "key" | "value", val: string) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: row.customAttributes.map((a, j) => j === aIdx ? { ...a, [field]: val } : a) } : row));
  const removeVariantAttr = (vIdx: number, aIdx: number) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: row.customAttributes.filter((_, j) => j !== aIdx) } : row));

  /* ── Feature section helpers ── */
  const addFeatureSection  = () => setFeatureSections(s => [...s, { id: crypto.randomUUID(), title: "", items: [{ id: crypto.randomUUID(), label: "", value: "" }] }]);
  const updateFsTitle      = (idx: number, title: string) => setFeatureSections(s => s.map((row, i) => i === idx ? { ...row, title } : row));
  const removeFsRow        = (idx: number) => setFeatureSections(s => s.filter((_, i) => i !== idx));
  const addFsItem          = (idx: number) => setFeatureSections(s => s.map((row, i) => i === idx ? { ...row, items: [...row.items, { id: crypto.randomUUID(), label: "", value: "" }] } : row));
  const updateFsItem       = (fIdx: number, iIdx: number, field: "label" | "value", val: string) =>
    setFeatureSections(s => s.map((row, i) => i === fIdx ? { ...row, items: row.items.map((it, j) => j === iIdx ? { ...it, [field]: val } : it) } : row));
  const removeFsItem       = (fIdx: number, iIdx: number) =>
    setFeatureSections(s => s.map((row, i) => i === fIdx ? { ...row, items: row.items.filter((_, j) => j !== iIdx) } : row));

  /* ── Spec helpers ── */
  const addSpec    = () => setSpecs(s => [...s, { id: crypto.randomUUID(), key: "", value: "" }]);
  const updateSpec = (idx: number, field: "key" | "value", val: string) =>
    setSpecs(s => s.map((row, i) => i === idx ? { ...row, [field]: val } : row));
  const removeSpec = (idx: number) => setSpecs(s => s.filter((_, i) => i !== idx));

  return (
    <div className="flex flex-col lg:flex-row gap-3 items-start">

      {/* ══ LEFT COLUMN ══ */}
      <div className="flex flex-col gap-3 flex-1 min-w-0">

        {/* ── Item Details ── */}
        <SectionCard title="Item Details" icon={<Package size={13} className="text-blue-500" />} accent="border-l-blue-500">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Item Code" required>
              <input className={inputCls} value={form.icode} onChange={e => set("icode", e.target.value)} required placeholder="Item Code" />
            </Field>
            <Field label="Item Name" required>
              <input className={inputCls} value={form.name} onChange={e => set("name", e.target.value)} required placeholder="Item Name" />
            </Field>
            {!isAddMode && (
              <>
                <Field label="Selling UOM">
                  <p className={readonlyCls}>{product?.selling_unit_name || "—"}</p>
                </Field>
                <Field label="Purchase UOM">
                  <p className={readonlyCls}>{product?.purchase_unit_name || "—"}</p>
                </Field>
              </>
            )}
            <Field label="SKU">
              <input className={inputCls} value={ecom.sku} onChange={e => setE("sku", e.target.value)} placeholder="e.g. SKU-001" />
            </Field>
            <Field label="Slug">
              <input className={inputCls} value={ecom.slug} onChange={e => setE("slug", e.target.value)} placeholder="product-url-slug" />
            </Field>
            <div className="col-span-2">
              <Field label="Short Description">
                <input className={inputCls} value={ecom.shortDescription} onChange={e => setE("shortDescription", e.target.value)} placeholder="Brief product summary" />
              </Field>
            </div>
            <div className="col-span-2">
              <Field label="Detailed Description">
                <textarea className={`${inputCls} resize-none`} rows={2} value={ecom.detailedDescription} onChange={e => setE("detailedDescription", e.target.value)} placeholder="Full product description" />
              </Field>
            </div>
            <div className="col-span-2">
              <Field label="Description (ERP)">
                <input className={inputCls} value={form.description} onChange={e => set("description", e.target.value)} placeholder="ERP description" />
              </Field>
            </div>
            <div className="col-span-2">
              <Field label="Usage / Application">
                <textarea className={`${inputCls} resize-none`} rows={2} value={ecom.usage} onChange={e => setE("usage", e.target.value)} placeholder="How is this product used?" />
              </Field>
            </div>
            <div className="col-span-2">
              <Field label="Highlights">
                <StringListEditor value={highlights} onChange={setHighlights} placeholder="Add a highlight and press Enter" />
              </Field>
            </div>
            <div className="col-span-2">
              <Field label="Tags">
                <StringListEditor value={tags} onChange={setTags} placeholder="Add a tag and press Enter" />
              </Field>
            </div>
          </div>
        </SectionCard>

        {/* ── Price Details (ERP) ── */}
        <SectionCard title="Price Details (ERP)" icon={<Tag size={13} className="text-green-500" />} accent="border-l-green-500">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Purchase Price">
              <input type="number" step="0.01" className={inputCls} value={form.purchaseprice} onChange={e => set("purchaseprice", e.target.value)} placeholder="0.00" />
            </Field>
            <Field label="Dealer Billing Price">
              <input type="number" step="0.01" className={inputCls} value={form.dealerbprice} onChange={e => set("dealerbprice", e.target.value)} placeholder="0.00" />
            </Field>
            <Field label="Wholesale Price">
              <input type="number" step="0.01" className={inputCls} value={form.wholesaleprice} onChange={e => set("wholesaleprice", e.target.value)} placeholder="0.00" />
            </Field>
            <Field label="MOP">
              <input type="number" step="0.01" className={inputCls} value={form.mop} onChange={e => set("mop", e.target.value)} placeholder="0.00" />
            </Field>
            <div className="col-span-2">
              <label className="flex items-center gap-1.5 cursor-pointer select-none text-xs text-slate-600">
                <input type="checkbox" checked={form.include_gst} onChange={e => set("include_gst", e.target.checked)} className="accent-orange-500" />
                Price Includes GST
              </label>
            </div>
          </div>
        </SectionCard>

        {/* ── Tax Details ── */}
        <SectionCard title="Tax Details" icon={<Percent size={13} className="text-red-500" />} accent="border-l-red-400">
          <div className="grid grid-cols-2 gap-2">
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
        <SectionCard title="Stock Details" icon={<Box size={13} className="text-slate-500" />} accent="border-l-slate-400">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Min Stock (ERP)">
              <input type="number" className={inputCls} value={form.minimumstock} onChange={e => set("minimumstock", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Max Stock (ERP)">
              <input type="number" className={inputCls} value={form.maximumstock} onChange={e => set("maximumstock", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Stock Quantity">
              <input type="number" className={inputCls} value={ecom.stockQuantity} onChange={e => setE("stockQuantity", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Low Stock Warning">
              <input type="number" className={inputCls} value={ecom.lowStockWarning} onChange={e => setE("lowStockWarning", e.target.value)} placeholder="0" />
            </Field>
            <div className="col-span-2">
              <Field label="Stock Status">
                <select className={selectCls} value={ecom.stockStatus} onChange={e => setE("stockStatus", e.target.value as "in_stock" | "out_of_stock")}>
                  <option value="in_stock">In Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </Field>
            </div>
          </div>
        </SectionCard>

        {/* ── Warranty & Status ── */}
        <SectionCard title="Warranty & Status" icon={<Shield size={13} className="text-slate-500" />} accent="border-l-slate-400">
          <div className="grid grid-cols-1 gap-2">
            <Field label="Warranty Terms">
              <textarea className={`${inputCls} resize-none`} rows={2} value={form.warranty_terms} onChange={e => set("warranty_terms", e.target.value)} placeholder="Enter warranty terms" />
            </Field>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
              {([
                ["is_active",    form.is_active,        (v: boolean) => set("is_active", v),         "Active"     ] as const,
                ["isFeatured",   ecom.isFeatured,        (v: boolean) => setE("isFeatured", v),       "Featured"   ] as const,
                ["isBestSeller", ecom.isBestSeller,      (v: boolean) => setE("isBestSeller", v),     "Best Seller"] as const,
                ["isNewArrival", ecom.isNewArrival,      (v: boolean) => setE("isNewArrival", v),     "New Arrival"] as const,
              ] as [string, boolean, (v: boolean) => void, string][]).map(([key, val, setter, label]) => (
                <label key={key} className="flex items-center gap-1.5 cursor-pointer select-none text-xs text-slate-600">
                  <input type="checkbox" checked={val} onChange={e => setter(e.target.checked)} className="accent-orange-500" />
                  {label}
                </label>
              ))}
            </div>
            <p className="text-[10px] text-slate-400">Deactivated products are hidden from entry pages unless filtered.</p>
          </div>
        </SectionCard>

        {/* ── Specifications ── */}
        <SectionCard title="Specifications" icon={<Settings size={13} className="text-indigo-500" />} accent="border-l-indigo-500">
          <div className="space-y-1.5">
            {specs.map((s, i) => (
              <div key={s.id} className="flex gap-1.5 items-center">
                <input className={`${inputCls} flex-1`} value={s.key}   onChange={e => updateSpec(i, "key",   e.target.value)} placeholder="Key" />
                <input className={`${inputCls} flex-1`} value={s.value} onChange={e => updateSpec(i, "value", e.target.value)} placeholder="Value" />
                <button type="button" onClick={() => removeSpec(i)} className="text-red-400 hover:text-red-600 transition-colors"><Trash2 size={13} /></button>
              </div>
            ))}
            <button type="button" onClick={addSpec} className="inline-flex items-center gap-1 text-xs text-orange-500 hover:text-orange-700 font-medium pt-0.5">
              <Plus size={12} />Add Specification
            </button>
          </div>
        </SectionCard>

      </div>{/* end left column */}

      {/* ══ RIGHT COLUMN ══ */}
      <div className="flex flex-col gap-3 flex-1 min-w-0">

        {/* ── Sales Commission ── */}
        <SectionCard title="Sales Commission" icon={<DollarSign size={13} className="text-cyan-500" />} accent="border-l-cyan-400">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Commission Type">
              <select className={selectCls} value={form.sales_commission_type} onChange={e => set("sales_commission_type", e.target.value)}>
                <option value="">Select type</option>
                <option value="1">Percentagewise</option>
                <option value="2">Amount per Unit</option>
              </select>
            </Field>
            <Field label="Commission Value">
              <input type="number" step="0.01" className={inputCls} value={form.sales_commission_value} onChange={e => set("sales_commission_value", e.target.value)} placeholder="0.00" />
            </Field>
          </div>
        </SectionCard>

        {/* ── Categorisation ── */}
        <SectionCard title="Categorisation" icon={<Grid size={13} className="text-yellow-500" />} accent="border-l-yellow-400">
          <div className="grid grid-cols-2 gap-2">
            {isAddMode
              ? <Field label="Category">
                  <SingleSelect options={categories} value={form.category_id} onChange={v => { set("category_id", v); set("group_id", ""); set("model_id", ""); }} placeholder="Select Category" />
                </Field>
              : <Field label="Category"><p className={readonlyCls}>{product?.category_name || "—"}</p></Field>
            }
            <Field label="Sub Category">
              <input className={inputCls} value={ecom.subCategory} onChange={e => setE("subCategory", e.target.value)} placeholder="Sub category" />
            </Field>
            {isAddMode
              ? <Field label="Group">
                  <SingleSelect options={groups} value={form.group_id} onChange={v => { set("group_id", v); set("model_id", ""); }} placeholder={form.category_id ? "Select Group" : "Select category first"} disabled={!form.category_id} />
                </Field>
              : null
            }
            {isAddMode
              ? <Field label="Model">
                  <SingleSelect options={models} value={form.model_id} onChange={v => set("model_id", v)} placeholder={form.group_id ? "Select Model" : "Select group first"} disabled={!form.group_id} />
                </Field>
              : <Field label="Model"><p className={readonlyCls}>{product?.model_name || "—"}</p></Field>
            }
            {isAddMode
              ? <Field label="Brand">
                  <SingleSelect options={brands} value={form.brand_id} onChange={v => set("brand_id", v)} placeholder="Select Brand" />
                </Field>
              : <Field label="Brand"><p className={readonlyCls}>{product?.brand_name || "—"}</p></Field>
            }
            <div className="col-span-2">
              <Field label="Product Collection">
                <TagSelect options={collections} value={form.product_collection} onChange={v => set("product_collection", v)} placeholder="Click to select collections…" />
              </Field>
            </div>
          </div>
        </SectionCard>

        {/* ── Price Details (E-commerce) ── */}
        <SectionCard title="Price Details (E-commerce)" icon={<DollarSign size={13} className="text-emerald-500" />} accent="border-l-emerald-500">
          <div className="grid grid-cols-2 gap-2">
            <Field label="MRP">
              <input type="number" step="0.01" className={inputCls} value={ecom.mrp} onChange={e => setE("mrp", e.target.value)} placeholder="0.00" />
            </Field>
            <Field label="Selling Price" required>
              <input type="number" step="0.01" className={inputCls} value={ecom.sellingPrice} onChange={e => setE("sellingPrice", e.target.value)} placeholder="0.00" />
            </Field>
            <Field label="Discount %">
              <input type="number" step="0.01" min="0" max="100" className={inputCls} value={ecom.discountPercent} onChange={e => setE("discountPercent", e.target.value)} placeholder="0" />
            </Field>
            <Field label="GST %">
              <input type="number" step="0.01" min="0" className={inputCls} value={ecom.gstPercent} onChange={e => setE("gstPercent", e.target.value)} placeholder="0" />
            </Field>
          </div>
        </SectionCard>

        {/* ── Bin / Rack ── */}
        <SectionCard title="Bin / Rack" icon={<Layers size={13} className="text-yellow-500" />} accent="border-l-yellow-400">
          <div className="grid grid-cols-1 gap-2">
            <Field label="Primary Rack">
              <SingleSelect
                options={primaryRacks}
                value={form.primary_rack_number_id}
                onChange={v => {
                  initialised.current = true;
                  set("primary_rack_number_id", v);
                  setForm(f => ({ ...f, sub_rack_number_id: "", bin_number_id: [] }));
                }}
                placeholder="Select Primary Rack"
              />
            </Field>
            <Field label="Sub-Rack">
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
                ? <p className="text-[11px] text-slate-400 italic py-1">Select sub-rack first</p>
                : <TagSelect options={bins} value={form.bin_number_id} onChange={v => set("bin_number_id", v)} placeholder="Select bin numbers…" />
              }
            </Field>
          </div>
        </SectionCard>

        {/* ── Related Products ── */}
        <SectionCard title="Related Products" icon={<Link2 size={13} className="text-teal-500" />} accent="border-l-teal-500">
          <Field label="Related Product IDs">
            <StringListEditor value={relatedProductIds} onChange={setRelatedProductIds} placeholder="Enter product ID and press Enter" />
          </Field>
        </SectionCard>

        {/* ── Shipping ── */}
        <SectionCard title="Shipping" icon={<Truck size={13} className="text-sky-500" />} accent="border-l-sky-500">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Weight">
              <input className={inputCls} value={ecom.shippingWeight} onChange={e => setE("shippingWeight", e.target.value)} placeholder="e.g. 2.5 kg" />
            </Field>
            <Field label="Est. Delivery">
              <input className={inputCls} value={ecom.estimatedDelivery} onChange={e => setE("estimatedDelivery", e.target.value)} placeholder="e.g. 3-5 days" />
            </Field>
            <Field label="Length (cm)">
              <input className={inputCls} value={ecom.shippingLength} onChange={e => setE("shippingLength", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Width (cm)">
              <input className={inputCls} value={ecom.shippingWidth} onChange={e => setE("shippingWidth", e.target.value)} placeholder="0" />
            </Field>
            <div className="col-span-2">
              <Field label="Height (cm)">
                <input className={inputCls} value={ecom.shippingHeight} onChange={e => setE("shippingHeight", e.target.value)} placeholder="0" />
              </Field>
            </div>
          </div>
        </SectionCard>

        {/* ── SEO ── */}
        <SectionCard title="SEO" icon={<Search size={13} className="text-pink-500" />} accent="border-l-pink-500">
          <div className="grid grid-cols-1 gap-2">
            <Field label="SEO Title">
              <input className={inputCls} value={ecom.seoTitle} onChange={e => setE("seoTitle", e.target.value)} placeholder="Page title for search engines" />
            </Field>
            <Field label="SEO Description">
              <textarea className={`${inputCls} resize-none`} rows={2} value={ecom.seoDescription} onChange={e => setE("seoDescription", e.target.value)} placeholder="Meta description" />
            </Field>
            <Field label="SEO Keywords">
              <input className={inputCls} value={ecom.seoKeywords} onChange={e => setE("seoKeywords", e.target.value)} placeholder="keyword1, keyword2, keyword3" />
            </Field>
          </div>
        </SectionCard>

        {/* ── Others ── */}
        <SectionCard title="Others" icon={<Settings size={13} className="text-slate-700" />} accent="border-l-slate-700">
          <div className="grid grid-cols-1 gap-2">
            <Field label="Default Suppliers">
              <TagSelect options={suppliers} value={form.suppliers} onChange={v => set("suppliers", v)} placeholder="Click to select suppliers…" />
            </Field>
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-xs text-slate-600 pt-1">
              <input type="checkbox" checked={form.is_component} onChange={e => set("is_component", e.target.checked)} className="accent-orange-500" />
              Is Component
            </label>
          </div>
        </SectionCard>

      </div>{/* end right column */}

      {/* ══ FULL-WIDTH SECTIONS (rendered as a full-width row below via parent) ══ */}
    </div>
  );
}

/* ── Full-width sections (Variants, Feature Sections, Media) ─────────────── */
/* Exported separately so the page can place them below the two-column grid  */
export function ProductItemFormFullWidth({
  variants, setVariants, featureSections, setFeatureSections, media, setMedia,
}: {
  variants: VariantRow[]; setVariants: React.Dispatch<React.SetStateAction<VariantRow[]>>;
  featureSections: FeatureSectionRow[]; setFeatureSections: React.Dispatch<React.SetStateAction<FeatureSectionRow[]>>;
  media: ProductMedia[]; setMedia: (m: ProductMedia[]) => void;
}) {
  const addVariant    = () => setVariants(v => [...v, { id: crypto.randomUUID(), type: "", name: "", price: "", stock: "", customAttributes: [] }]);
  const updateVariant = (idx: number, field: keyof VariantRow, val: string) =>
    setVariants(v => v.map((row, i) => i === idx ? { ...row, [field]: val } : row));
  const removeVariant = (idx: number) => setVariants(v => v.filter((_, i) => i !== idx));
  const addVariantAttr = (vIdx: number) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: [...row.customAttributes, { id: crypto.randomUUID(), key: "", value: "" }] } : row));
  const updateVariantAttr = (vIdx: number, aIdx: number, field: "key" | "value", val: string) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: row.customAttributes.map((a, j) => j === aIdx ? { ...a, [field]: val } : a) } : row));
  const removeVariantAttr = (vIdx: number, aIdx: number) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: row.customAttributes.filter((_, j) => j !== aIdx) } : row));

  const addFeatureSection = () => setFeatureSections(s => [...s, { id: crypto.randomUUID(), title: "", items: [{ id: crypto.randomUUID(), label: "", value: "" }] }]);
  const updateFsTitle     = (idx: number, title: string) => setFeatureSections(s => s.map((row, i) => i === idx ? { ...row, title } : row));
  const removeFsRow       = (idx: number) => setFeatureSections(s => s.filter((_, i) => i !== idx));
  const addFsItem         = (idx: number) => setFeatureSections(s => s.map((row, i) => i === idx ? { ...row, items: [...row.items, { id: crypto.randomUUID(), label: "", value: "" }] } : row));
  const updateFsItem      = (fIdx: number, iIdx: number, field: "label" | "value", val: string) =>
    setFeatureSections(s => s.map((row, i) => i === fIdx ? { ...row, items: row.items.map((it, j) => j === iIdx ? { ...it, [field]: val } : it) } : row));
  const removeFsItem      = (fIdx: number, iIdx: number) =>
    setFeatureSections(s => s.map((row, i) => i === fIdx ? { ...row, items: row.items.filter((_, j) => j !== iIdx) } : row));

  return (
    <div className="flex flex-col gap-3 mt-3">

      {/* ── Variants ── */}
      <SectionCard title="Variants" icon={<Layers size={13} className="text-violet-500" />} accent="border-l-violet-500">
        <div className="space-y-2">
          {variants.map((v, vi) => (
            <div key={v.id} className="border border-slate-100 rounded-md p-2 space-y-1.5 bg-slate-50/50">
              <div className="flex gap-2 items-end">
                <div className="grid grid-cols-4 gap-2 flex-1">
                  <Field label="Type">  <input className={inputCls} value={v.type}  onChange={e => updateVariant(vi, "type",  e.target.value)} placeholder="e.g. Color" /></Field>
                  <Field label="Name">  <input className={inputCls} value={v.name}  onChange={e => updateVariant(vi, "name",  e.target.value)} placeholder="e.g. Red" /></Field>
                  <Field label="Price"><input type="number" step="0.01" className={inputCls} value={v.price} onChange={e => updateVariant(vi, "price", e.target.value)} placeholder="0.00" /></Field>
                  <Field label="Stock"><input type="number" className={inputCls} value={v.stock} onChange={e => updateVariant(vi, "stock", e.target.value)} placeholder="0" /></Field>
                </div>
                <button type="button" onClick={() => removeVariant(vi)} className="pb-1 text-red-400 hover:text-red-600"><Trash2 size={13} /></button>
              </div>
              {v.customAttributes.length > 0 && (
                <div className="pl-2 space-y-1 border-l-2 border-slate-200">
                  {v.customAttributes.map((a, ai) => (
                    <div key={a.id} className="flex gap-1.5 items-center">
                      <input className={`${inputCls} flex-1`} value={a.key}   onChange={e => updateVariantAttr(vi, ai, "key",   e.target.value)} placeholder="Key" />
                      <input className={`${inputCls} flex-1`} value={a.value} onChange={e => updateVariantAttr(vi, ai, "value", e.target.value)} placeholder="Value" />
                      <button type="button" onClick={() => removeVariantAttr(vi, ai)} className="text-red-400 hover:text-red-600"><Trash2 size={11} /></button>
                    </div>
                  ))}
                </div>
              )}
              <button type="button" onClick={() => addVariantAttr(vi)} className="text-[11px] text-slate-400 hover:text-slate-600 inline-flex items-center gap-1"><Plus size={10} />Add attribute</button>
            </div>
          ))}
          <button type="button" onClick={addVariant} className="inline-flex items-center gap-1 text-xs text-orange-500 hover:text-orange-700 font-medium">
            <Plus size={12} />Add Variant
          </button>
        </div>
      </SectionCard>

      {/* ── Feature Sections ── */}
      <SectionCard title="Feature Sections" icon={<Star size={13} className="text-amber-500" />} accent="border-l-amber-500">
        <div className="space-y-2">
          {featureSections.map((fs, fi) => (
            <div key={fs.id} className="border border-slate-100 rounded-md p-2 space-y-1.5 bg-slate-50/50">
              <div className="flex gap-2 items-center">
                <input className={`${inputCls} flex-1`} value={fs.title} onChange={e => updateFsTitle(fi, e.target.value)} placeholder="Section title" />
                <button type="button" onClick={() => removeFsRow(fi)} className="text-red-400 hover:text-red-600"><Trash2 size={13} /></button>
              </div>
              {fs.items.map((it, ii) => (
                <div key={it.id} className="flex gap-1.5 items-center pl-2">
                  <input className={`${inputCls} flex-1`} value={it.label} onChange={e => updateFsItem(fi, ii, "label", e.target.value)} placeholder="Label" />
                  <input className={`${inputCls} flex-1`} value={it.value} onChange={e => updateFsItem(fi, ii, "value", e.target.value)} placeholder="Value" />
                  <button type="button" onClick={() => removeFsItem(fi, ii)} className="text-red-400 hover:text-red-600"><Trash2 size={11} /></button>
                </div>
              ))}
              <button type="button" onClick={() => addFsItem(fi)} className="text-[11px] text-slate-400 hover:text-slate-600 inline-flex items-center gap-1"><Plus size={10} />Add item</button>
            </div>
          ))}
          <button type="button" onClick={addFeatureSection} className="inline-flex items-center gap-1 text-xs text-orange-500 hover:text-orange-700 font-medium">
            <Plus size={12} />Add Feature Section
          </button>
        </div>
      </SectionCard>

      {/* ── Media ── */}
      <SectionCard title="Media" icon={<Image size={13} className="text-purple-500" />} accent="border-l-purple-500">
        <MediaUploader media={media} onChange={setMedia} />
      </SectionCard>

    </div>
  );
}
