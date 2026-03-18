import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ERPLayout } from "@/components/ERPLayout";
import { ERP_BASE as BASE, erpNavigate } from "@/lib/erpBase";
import MediaUploader, { ProductMedia } from "@/components/MediaUploader";
import {
  Home, Package, Layers, Grid, Tag, DollarSign,
  Percent, Box, Settings, Shield, Loader2, Save, ArrowLeft, ChevronDown, X,
  Image, Truck, Search, Star, Plus, Trash2, Link2,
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

/* ── StringListEditor ─────────────────────────────────────────────────────── */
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

/* ── Types ───────────────────────────────────────────────────────────────── */
type Opt = { value: string; label: string };

interface ProductData {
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

interface VariantRow {
  id: string; type: string; name: string; price: string; stock: string;
  customAttributes: { id: string; key: string; value: string }[];
}

interface FeatureSectionRow {
  id: string; title: string;
  items: { id: string; label: string; value: string }[];
}

interface SpecRow { id: string; key: string; value: string; }

/* ── Section Card ────────────────────────────────────────────────────────── */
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

const inputCls = "w-full border border-slate-200 rounded px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-orange-300 focus:border-orange-400";
const selectCls = inputCls;
const readonlyCls = "w-full border border-slate-100 rounded px-3 py-2 text-sm text-slate-500 bg-slate-50";

/* ── MultiSelect ────────────────────────────────────────────────────────── */
function MultiSelect({ options, value, onChange, placeholder }: { options: Opt[]; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter(x => x !== v) : [...value, v]);
  return (
    <div className="border border-slate-200 rounded-md overflow-hidden">
      <div className="max-h-36 overflow-y-auto divide-y divide-slate-50">
        {options.length === 0 && <p className="px-3 py-2 text-xs text-slate-400 italic">{placeholder || "No options"}</p>}
        {options.map(o => (
          <label key={o.value} className="flex items-center gap-2 px-3 py-1.5 hover:bg-orange-50 cursor-pointer select-none">
            <input type="checkbox" checked={value.includes(o.value)} onChange={() => toggle(o.value)} className="accent-orange-500" />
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ERP form state */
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

  /* E-commerce fields */
  const [ecom, setEcom] = useState({
    sku: "", slug: "", subCategory: "",
    shortDescription: "", detailedDescription: "", usage: "",
    mrp: "", sellingPrice: "", discountPercent: "", gstPercent: "",
    stockQuantity: "", stockStatus: "in_stock" as "in_stock" | "out_of_stock", lowStockWarning: "",
    isFeatured: false, isBestSeller: false, isNewArrival: false,
    seoTitle: "", seoDescription: "", seoKeywords: "",
    shippingWeight: "", shippingLength: "", shippingWidth: "", shippingHeight: "", estimatedDelivery: "",
  });

  /* Complex arrays */
  const [media, setMedia] = useState<ProductMedia[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [relatedProductIds, setRelatedProductIds] = useState<string[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [featureSections, setFeatureSections] = useState<FeatureSectionRow[]>([]);
  const [specs, setSpecs] = useState<SpecRow[]>([]);
  const [draftRestored, setDraftRestored] = useState(false);

  /* ── sessionStorage key ── */
  const draftKey = `product_edit_draft_${id}`;

  /* ── Save draft to sessionStorage (debounced 600ms) ── */
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveDraft = useCallback(() => {
    if (!initialised.current) return;
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify({
          form, ecom, tags, highlights, relatedProductIds, variants, featureSections, specs,
          // only persist non-blob media (blob: URLs expire on reload)
          media: media.filter(m => !m.url.startsWith("blob:")),
          savedAt: Date.now(),
        }));
      } catch { /* quota exceeded — ignore */ }
    }, 600);
  }, [draftKey, form, ecom, tags, highlights, relatedProductIds, variants, featureSections, specs, media]);

  useEffect(() => { saveDraft(); }, [saveDraft]);

  /* dropdown options */
  const [taxes, setTaxes] = useState<Opt[]>([]);
  const [collections, setCollections] = useState<Opt[]>([]);
  const [suppliers, setSuppliers] = useState<Opt[]>([]);
  const [primaryRacks, setPrimaryRacks] = useState<Opt[]>([]);
  const [subRacks, setSubRacks] = useState<Opt[]>([]);
  const [bins, setBins] = useState<Opt[]>([]);

  const loadJson = useCallback(async (url: string) => {
    try { const r = await fetch(url); return await r.json(); } catch { return null; }
  }, []);

  const applyOpts = useCallback((opts: Record<string, unknown[]>) => {
    const toOpt = (arr?: { id: string; name: string }[]) =>
      (arr || []).map(x => ({ value: String(x.id), label: x.name }));
    setTaxes((opts.taxes as { id: string; value: string; name?: string }[] || []).map(t => ({
      value: String(t.id), label: t.name ? `${t.value}% - ${t.name}` : `${t.value}%`,
    })));
    setCollections(toOpt(opts.collections as { id: string; name: string }[]));
    setPrimaryRacks(toOpt(opts.primary_racks as { id: string; name: string }[]));
    setSuppliers((opts.suppliers as { id: string; name: string; contact_no: string }[] || []).map(s => ({
      value: String(s.id), label: `${s.name}${s.contact_no ? " | " + s.contact_no : ""}`,
    })));
  }, []);

  const restoreDraft = useCallback((key: string) => {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (Date.now() - (draft.savedAt || 0) >= 86_400_000) return;
      if (draft.form)              setForm(draft.form);
      if (draft.ecom)              setEcom(draft.ecom);
      if (draft.tags)              setTags(draft.tags);
      if (draft.highlights)        setHighlights(draft.highlights);
      if (draft.relatedProductIds) setRelatedProductIds(draft.relatedProductIds);
      if (draft.variants)          setVariants(draft.variants);
      if (draft.featureSections)   setFeatureSections(draft.featureSections);
      if (draft.specs)             setSpecs(draft.specs);
      if (draft.media)             setMedia(draft.media);
      setDraftRestored(true);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const toBool = (v: unknown) => v === "1" || v === 1 || v === true;

    if (!id) {
      /* ── ADD MODE: only load form options ── */
      fetch(`${BASE}master/get_form_options`).then(r => r.json()).then(opts => {
        applyOpts(opts);
        initialised.current = true;
        restoreDraft(draftKey);
      }).catch(() => setError("Failed to load options."))
        .finally(() => setLoading(false));
      return;
    }

    /* ── EDIT MODE: load product + options ── */
    Promise.all([
      fetch(`${BASE}master/product_item_edit_json/${id}`).then(r => r.json()),
      fetch(`${BASE}master/get_form_options`).then(r => r.json()),
    ]).then(([resp, opts]) => {
      const p = resp.product || resp;
      const selCollections = (resp.selected_collections || []).map(String);
      const selBins        = (resp.selected_bins        || []).map(String);
      const selSuppliers   = (resp.selected_suppliers   || []).map(
        (s: { id: string } | string) => typeof s === "object" ? String(s.id) : String(s)
      );

      setProduct({ ...p, selected_suppliers: selSuppliers, selected_collections: selCollections, selected_bins: selBins });
      applyOpts(opts);

      if (resp.sub_racks?.length > 0) {
        setSubRacks(resp.sub_racks.map((r: { id: string; name: string }) => ({ value: String(r.id), label: r.name })));
      }

      setForm(f => ({
        ...f,
        icode: p.code || "", name: p.name || "", description: p.description || "",
        purchaseprice: p.purchase_price || "", dealerbprice: p.dealer_billing_price || "",
        wholesaleprice: p.wholesale_price || "", mop: p.mpo || "",
        include_gst: toBool(p.include_gst),
        sales_commission_type: p.sales_commission_type || "",
        sales_commission_value: p.sales_commission_value || "",
        code: p.hsn_sac_code || "",
        tax: p.tax_master_id ? String(p.tax_master_id) : "",
        minimumstock: p.min_stock || "", maximumstock: p.max_stock || "",
        primary_rack_number_id: p.primary_rack_number_id ? String(p.primary_rack_number_id) : "",
        sub_rack_number_id: p.sub_rack_number_id ? String(p.sub_rack_number_id) : "",
        is_component: toBool(p.is_component),
        is_active: p.is_active !== "0" && p.is_active !== 0 && p.is_active !== false,
        warranty_terms: p.warranty_terms || "",
        product_collection: selCollections, bin_number_id: selBins, suppliers: selSuppliers,
      }));

      setEcom(prev => ({
        ...prev,
        sku: p.sku || "", slug: p.slug || "", subCategory: p.sub_category || "",
        shortDescription: p.short_description || "",
        detailedDescription: p.detailed_description || p.description || "",
        usage: p.usage || "",
        mrp: p.mrp || "", sellingPrice: p.selling_price || "",
        discountPercent: p.discount_percent || "", gstPercent: p.gst_percent || "",
        stockQuantity: p.stock_quantity || "",
        stockStatus: p.stock_status === "out_of_stock" ? "out_of_stock" : "in_stock",
        lowStockWarning: p.low_stock_warning || "",
        isFeatured: toBool(p.is_featured), isBestSeller: toBool(p.is_best_seller), isNewArrival: toBool(p.is_new_arrival),
        seoTitle: p.seo_title || p.name || "", seoDescription: p.seo_description || "",
        seoKeywords: p.seo_keywords || "",
        shippingWeight: p.shipping_weight || "", shippingLength: p.shipping_length || "",
        shippingWidth: p.shipping_width || "", shippingHeight: p.shipping_height || "",
        estimatedDelivery: p.estimated_delivery || "",
      }));

      if (p.tags)              setTags(Array.isArray(p.tags) ? p.tags : []);
      if (p.highlights)        setHighlights(Array.isArray(p.highlights) ? p.highlights : []);
      if (p.related_product_ids) setRelatedProductIds(Array.isArray(p.related_product_ids) ? p.related_product_ids : []);
      if (p.media)             setMedia(Array.isArray(p.media) ? p.media : []);
      if (p.variants)          setVariants(Array.isArray(p.variants) ? p.variants.map((v: VariantRow) => ({ id: v.id || crypto.randomUUID(), type: v.type || "", name: v.name || "", price: String(v.price || ""), stock: String(v.stock || ""), customAttributes: v.customAttributes || [] })) : []);
      if (p.specifications)    setSpecs(Array.isArray(p.specifications) ? p.specifications.map((s: SpecRow) => ({ id: s.id || crypto.randomUUID(), key: s.key || "", value: s.value || "" })) : []);
      if (p.feature_sections)  setFeatureSections(Array.isArray(p.feature_sections) ? p.feature_sections : []);

      initialised.current = true;
      restoreDraft(draftKey);
    }).catch(() => setError("Failed to load product."))
      .finally(() => setLoading(false));
  }, [id, applyOpts, restoreDraft, draftKey]);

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

  const setE = <K extends keyof typeof ecom>(key: K, val: (typeof ecom)[K]) =>
    setEcom(e => ({ ...e, [key]: val }));

  /* ── Variant helpers ── */
  const addVariant = () => setVariants(v => [...v, { id: crypto.randomUUID(), type: "", name: "", price: "", stock: "", customAttributes: [] }]);
  const updateVariant = (idx: number, field: keyof VariantRow, val: string) =>
    setVariants(v => v.map((row, i) => i === idx ? { ...row, [field]: val } : row));
  const removeVariant = (idx: number) => setVariants(v => v.filter((_, i) => i !== idx));
  const addVariantAttr = (vIdx: number) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: [...row.customAttributes, { id: crypto.randomUUID(), key: "", value: "" }] } : row));
  const updateVariantAttr = (vIdx: number, aIdx: number, field: "key" | "value", val: string) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: row.customAttributes.map((a, j) => j === aIdx ? { ...a, [field]: val } : a) } : row));
  const removeVariantAttr = (vIdx: number, aIdx: number) =>
    setVariants(v => v.map((row, i) => i === vIdx ? { ...row, customAttributes: row.customAttributes.filter((_, j) => j !== aIdx) } : row));

  /* ── Feature Section helpers ── */
  const addFeatureSection = () => setFeatureSections(s => [...s, { id: crypto.randomUUID(), title: "", items: [{ id: crypto.randomUUID(), label: "", value: "" }] }]);
  const updateFsTitle = (idx: number, title: string) => setFeatureSections(s => s.map((row, i) => i === idx ? { ...row, title } : row));
  const removeFsRow = (idx: number) => setFeatureSections(s => s.filter((_, i) => i !== idx));
  const addFsItem = (idx: number) => setFeatureSections(s => s.map((row, i) => i === idx ? { ...row, items: [...row.items, { id: crypto.randomUUID(), label: "", value: "" }] } : row));
  const updateFsItem = (fIdx: number, iIdx: number, field: "label" | "value", val: string) =>
    setFeatureSections(s => s.map((row, i) => i === fIdx ? { ...row, items: row.items.map((it, j) => j === iIdx ? { ...it, [field]: val } : it) } : row));
  const removeFsItem = (fIdx: number, iIdx: number) =>
    setFeatureSections(s => s.map((row, i) => i === fIdx ? { ...row, items: row.items.filter((_, j) => j !== iIdx) } : row));

  /* ── Spec helpers ── */
  const addSpec = () => setSpecs(s => [...s, { id: crypto.randomUUID(), key: "", value: "" }]);
  const updateSpec = (idx: number, field: "key" | "value", val: string) =>
    setSpecs(s => s.map((row, i) => i === idx ? { ...row, [field]: val } : row));
  const removeSpec = (idx: number) => setSpecs(s => s.filter((_, i) => i !== idx));

  const isAddMode = !id;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(""); setSuccess("");
    try {
      const payload = {
        ...form,
        ...ecom,
        tags, highlights, relatedProductIds,
        media: media.map(m => ({ id: m.id, url: m.url, originalUrl: m.originalUrl, type: m.type, isMain: m.isMain, isThumbnail: m.isThumbnail, alt: m.alt })),
        variants: variants.map(v => ({ ...v, price: v.price ? parseFloat(v.price) : null, stock: v.stock ? parseInt(v.stock) : null })),
        featureSections, specifications: specs,
        shipping: { weight: ecom.shippingWeight, length: ecom.shippingLength, width: ecom.shippingWidth, height: ecom.shippingHeight, estimatedDelivery: ecom.estimatedDelivery },
        seo: { title: ecom.seoTitle, description: ecom.seoDescription, keywords: ecom.seoKeywords },
      };
      const endpoint = isAddMode
        ? `${BASE}master/product_item_add_json`
        : `${BASE}master/product_item_update_json/${id}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success || json.type === "success") {
        try { sessionStorage.removeItem(draftKey); } catch { /* ignore */ }
        setSuccess(isAddMode ? "Product created successfully." : "Product updated successfully.");
        setTimeout(() => erpNavigate("/master/product_item_view", navigate), 1200);
      } else {
        setError(json.message || (isAddMode ? "Create failed." : "Update failed."));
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
      <h4 className="text-xl font-bold text-slate-800 mb-0">{isAddMode ? "Add Product" : "Edit Product"}</h4>
      <nav className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 mb-5">
        <button type="button" onClick={() => erpNavigate("/master/product_item_view", navigate)} className="hover:text-orange-500 transition-colors bg-transparent border-0 p-0 cursor-pointer"><Home size={12} /></button>
        <span>/</span>
        <button type="button" onClick={() => erpNavigate("/master/product_item_view", navigate)} className="hover:text-orange-500 transition-colors bg-transparent border-0 p-0 cursor-pointer">Product Master</button>
        <span>/</span>
        <span className="text-slate-500">{isAddMode ? "Add" : "Edit"}</span>
      </nav>

      {error   && <div className="mb-3 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}
      {success && <div className="mb-3 px-4 py-2.5 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs">{success}</div>}

      {draftRestored && (
        <div className="mb-3 px-4 py-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between">
          <p className="text-xs text-amber-700 font-medium">
            ↩ Unsaved draft restored. Your previous edits have been recovered.
          </p>
          <button
            type="button"
            onClick={() => {
              try { sessionStorage.removeItem(draftKey); } catch { /* ignore */ }
              window.location.reload();
            }}
            className="text-xs text-amber-600 hover:text-amber-800 font-semibold underline ml-4 shrink-0"
          >
            Discard draft
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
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
                  ["is_active", form.is_active, (v: boolean) => set("is_active", v), "Active"] as const,
                  ["isFeatured", ecom.isFeatured, (v: boolean) => setE("isFeatured", v), "Featured"] as const,
                  ["isBestSeller", ecom.isBestSeller, (v: boolean) => setE("isBestSeller", v), "Best Seller"] as const,
                  ["isNewArrival", ecom.isNewArrival, (v: boolean) => setE("isNewArrival", v), "New Arrival"] as const,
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
                  <input className={`${inputCls} flex-1`} value={s.key} onChange={e => updateSpec(i, "key", e.target.value)} placeholder="Key" />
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
              {!isAddMode && <Field label="Category"><p className={readonlyCls}>{product?.category_name || "—"}</p></Field>}
              <Field label="Sub Category">
                <input className={inputCls} value={ecom.subCategory} onChange={e => setE("subCategory", e.target.value)} placeholder="Sub category" />
              </Field>
              {!isAddMode && <Field label="Model"><p className={readonlyCls}>{product?.model_name || "—"}</p></Field>}
              {!isAddMode && <Field label="Brand"><p className={readonlyCls}>{product?.brand_name || "—"}</p></Field>}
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
                <select className={selectCls} value={form.primary_rack_number_id} onChange={e => { initialised.current = true; set("primary_rack_number_id", e.target.value); setForm(f => ({ ...f, sub_rack_number_id: "", bin_number_id: [] })); }}>
                  <option value="">Select Primary Rack</option>
                  {primaryRacks.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </Field>
              <Field label="Sub-Rack">
                <select className={selectCls} value={form.sub_rack_number_id} onChange={e => { initialised.current = true; set("sub_rack_number_id", e.target.value); setForm(f => ({ ...f, bin_number_id: [] })); }} disabled={!form.primary_rack_number_id}>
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

          {/* ── Others (Suppliers + is_component) ── */}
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

        </div>{/* end two-column row */}

        {/* ══ FULL-WIDTH SECTIONS ══ */}
        <div className="flex flex-col gap-3 mt-3">

          {/* ── Variants ── */}
          <div>
            <SectionCard title="Variants" icon={<Layers size={13} className="text-violet-500" />} accent="border-l-violet-500">
              <div className="space-y-2">
                {variants.map((v, vi) => (
                  <div key={v.id} className="border border-slate-100 rounded-md p-2 space-y-1.5 bg-slate-50/50">
                    <div className="flex gap-2 items-end">
                      <div className="grid grid-cols-4 gap-2 flex-1">
                        <Field label="Type"><input className={inputCls} value={v.type} onChange={e => updateVariant(vi, "type", e.target.value)} placeholder="e.g. Color" /></Field>
                        <Field label="Name"><input className={inputCls} value={v.name} onChange={e => updateVariant(vi, "name", e.target.value)} placeholder="e.g. Red" /></Field>
                        <Field label="Price"><input type="number" step="0.01" className={inputCls} value={v.price} onChange={e => updateVariant(vi, "price", e.target.value)} placeholder="0.00" /></Field>
                        <Field label="Stock"><input type="number" className={inputCls} value={v.stock} onChange={e => updateVariant(vi, "stock", e.target.value)} placeholder="0" /></Field>
                      </div>
                      <button type="button" onClick={() => removeVariant(vi)} className="pb-1 text-red-400 hover:text-red-600"><Trash2 size={13} /></button>
                    </div>
                    {v.customAttributes.length > 0 && (
                      <div className="pl-2 space-y-1 border-l-2 border-slate-200">
                        {v.customAttributes.map((a, ai) => (
                          <div key={a.id} className="flex gap-1.5 items-center">
                            <input className={`${inputCls} flex-1`} value={a.key} onChange={e => updateVariantAttr(vi, ai, "key", e.target.value)} placeholder="Key" />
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
          </div>

          {/* ── Feature Sections ── */}
          <div>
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
          </div>

          {/* ── Media ── */}
          <SectionCard title="Media" icon={<Image size={13} className="text-purple-500" />} accent="border-l-purple-500">
            <MediaUploader media={media} onChange={setMedia} />
          </SectionCard>

        </div>{/* end full-width sections */}

        {/* ── Submit bar ── */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer border-0">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? "Saving…" : isAddMode ? "Save Product" : "Update Product"}
          </button>
          <button type="button" onClick={() => erpNavigate("/master/product_item_view", navigate)} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-white border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer">
            <ArrowLeft size={14} />Back
          </button>
        </div>
      </form>
    </ERPLayout>
  );
}
