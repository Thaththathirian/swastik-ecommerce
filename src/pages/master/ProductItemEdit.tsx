import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ERPLayout } from "@/components/ERPLayout";
import { ERP_BASE as BASE, erpNavigate } from "@/lib/erpBase";
import { Loader2, Save, ArrowLeft, Home } from "lucide-react";
import ProductItemForm, { ProductItemFormFullWidth } from "@/components/ProductItemForm";
import type {
  FormState, EcomState, VariantRow, FeatureSectionRow, SpecRow, Opt, ProductData,
} from "@/components/ProductItemForm";
import type { ProductMedia } from "@/components/MediaUploader";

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
  const [form, setForm] = useState<FormState>({
    icode: "", name: "", description: "",
    purchaseprice: "", dealerbprice: "", wholesaleprice: "", mop: "",
    include_gst: false,
    sales_commission_type: "", sales_commission_value: "",
    code: "", tax: "",
    minimumstock: "", maximumstock: "",
    primary_rack_number_id: "", sub_rack_number_id: "",
    is_component: false, is_active: true,
    warranty_terms: "",
    product_collection: [],
    bin_number_id: [],
    suppliers: [],
    category_id: "", group_id: "", model_id: "", brand_id: "",
  });

  /* E-commerce fields */
  const [ecom, setEcom] = useState<EcomState>({
    sku: "", slug: "", subCategory: "",
    shortDescription: "", detailedDescription: "", usage: "",
    mrp: "", sellingPrice: "", discountPercent: "", gstPercent: "",
    stockQuantity: "", stockStatus: "in_stock", lowStockWarning: "",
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

  /* Ref used by ProductItemForm to guard cascade effects from resetting on load */
  const initialised = useRef(false);

  /* Dropdown options */
  const [taxes, setTaxes] = useState<Opt[]>([]);
  const [collections, setCollections] = useState<Opt[]>([]);
  const [suppliers, setSuppliers] = useState<Opt[]>([]);
  const [primaryRacks, setPrimaryRacks] = useState<Opt[]>([]);
  const [subRacks, setSubRacks] = useState<Opt[]>([]);
  const [bins, setBins] = useState<Opt[]>([]);
  const [categories, setCategories] = useState<Opt[]>([]);
  const [brands, setBrands] = useState<Opt[]>([]);
  const [groups, setGroups] = useState<Opt[]>([]);
  const [models, setModels] = useState<Opt[]>([]);

  /* ── sessionStorage draft ── */
  const draftKey = `product_edit_draft_${id}`;

  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveDraft = useCallback(() => {
    if (!initialised.current) return;
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify({
          form, ecom, tags, highlights, relatedProductIds, variants, featureSections, specs,
          media: media.filter(m => !m.url.startsWith("blob:")),
          savedAt: Date.now(),
        }));
      } catch { /* quota exceeded */ }
    }, 600);
  }, [draftKey, form, ecom, tags, highlights, relatedProductIds, variants, featureSections, specs, media]);

  useEffect(() => { saveDraft(); }, [saveDraft]);

  /* ── Helpers ── */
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
    setCategories(toOpt(opts.categories as { id: string; name: string }[]));
    setBrands(toOpt(opts.brands as { id: string; name: string }[]));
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

  /* ── Load data ── */
  useEffect(() => {
    const toBool = (v: unknown) => v === "1" || v === 1 || v === true;

    if (!id) {
      /* ADD MODE: only load form options */
      fetch(`${BASE}master/get_form_options`).then(r => r.json()).then(opts => {
        applyOpts(opts);
        initialised.current = true;
        restoreDraft(draftKey);
      }).catch(() => setError("Failed to load options."))
        .finally(() => setLoading(false));
      return;
    }

    /* EDIT MODE: load product + options */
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

  /* Cascade: category → groups */
  useEffect(() => {
    if (form.category_id) {
      loadJson(`${BASE}master/get_groups_by_category?category_id=${form.category_id}`)
        .then((d: { id: string; name: string }[] | null) => {
          setGroups((d || []).map(x => ({ value: String(x.id), label: x.name })));
        });
    } else {
      setGroups([]);
      setForm(f => ({ ...f, group_id: "", model_id: "" }));
    }
  }, [form.category_id, loadJson]);

  /* Cascade: group → models */
  useEffect(() => {
    if (form.group_id) {
      loadJson(`${BASE}master/get_models_by_group?group_id=${form.group_id}`)
        .then((d: { id: string; name: string }[] | null) => {
          setModels((d || []).map(x => ({ value: String(x.id), label: x.name })));
        });
    } else {
      setModels([]);
      setForm(f => ({ ...f, model_id: "" }));
    }
  }, [form.group_id, loadJson]);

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

  const isAddMode = !id;

  /* ── Submit ── */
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
        {/* ── Two-column form sections ── */}
        <ProductItemForm
          form={form} setForm={setForm}
          ecom={ecom} setEcom={setEcom}
          media={media} setMedia={setMedia}
          tags={tags} setTags={setTags}
          highlights={highlights} setHighlights={setHighlights}
          relatedProductIds={relatedProductIds} setRelatedProductIds={setRelatedProductIds}
          variants={variants} setVariants={setVariants}
          featureSections={featureSections} setFeatureSections={setFeatureSections}
          specs={specs} setSpecs={setSpecs}
          taxes={taxes} collections={collections} suppliers={suppliers}
          primaryRacks={primaryRacks} subRacks={subRacks} bins={bins}
          categories={categories} brands={brands} groups={groups} models={models}
          isAddMode={isAddMode}
          product={product}
          initialised={initialised}
        />

        {/* ── Full-width sections (Variants, Feature Sections, Media) ── */}
        <ProductItemFormFullWidth
          variants={variants} setVariants={setVariants}
          featureSections={featureSections} setFeatureSections={setFeatureSections}
          media={media} setMedia={setMedia}
        />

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
