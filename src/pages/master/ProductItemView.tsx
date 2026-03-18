import { useState, useCallback, useEffect, useRef } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import { ERPLayout } from "@/components/ERPLayout";
import { useNavigate } from "react-router-dom";
import { ERP_BASE as BASE } from "@/lib/erpBase";

/* ── Column definitions ─────────────────────────────────────────────────── */
const COLS: ColDef[] = [
  { title: "S.NO",                  data: 0,  orderable: false, sticky: "left" },
  { title: "Product Name",          data: 1,  width: "340px" },
  { title: "Product Category",      data: 2,  align: "center" },
  { title: "Product Group",         data: 3,  width: "320px" },
  { title: "Product Model",         data: 4,  width: "320px" },
  { title: "Product Brand",         data: 5 },
  { title: "Product Collection",    data: 6,  orderable: false },
  { title: "Primary Rack",          data: 7 },
  { title: "Sub Rack",              data: 8 },
  { title: "Bin Number",            data: 9 },
  { title: "Tax %",                 data: 10 },
  { title: "HSN / SAC Code",        data: 11 },
  { title: "Min. Stock",            data: 12 },
  { title: "Max Stock",             data: 13 },
  { title: "Cost (Purchase Price)", data: 14 },
  { title: "Value (Selling Price)", data: 15, orderable: false },
  { title: "Options",               data: 16, orderable: false, searchable: false, isOptions: true, align: "center" },
];

/* ── Types ──────────────────────────────────────────────────────────────── */
type Opt = { value: string; label: string };

type Filters = {
  category: string; group: string; model: string; brand: string;
  supplier: string; collection: string; primary_rack: string;
  sub_rack: string; bin_number: string;
  show_deactivated: string; multiple_product_bins: string;
  products_in_multiple_bins: string; show_empty_bins: string;
};

const EMPTY_FILTERS: Filters = {
  category: "", group: "", model: "", brand: "",
  supplier: "", collection: "", primary_rack: "",
  sub_rack: "", bin_number: "",
  show_deactivated: "", multiple_product_bins: "",
  products_in_multiple_bins: "", show_empty_bins: "",
};

/* ── ProductItemView ────────────────────────────────────────────────────── */
export default function ProductItemView() {
  const navigate = useNavigate();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft]             = useState<Filters>(EMPTY_FILTERS);
  const [applied, setApplied]         = useState<Filters>(EMPTY_FILTERS);

  /* ── Static options loaded once from API ── */
  const [categories,   setCategories]   = useState<Opt[]>([]);
  const [brands,       setBrands]       = useState<Opt[]>([]);
  const [suppliers,    setSuppliers]    = useState<Opt[]>([]);
  const [collections,  setCollections]  = useState<Opt[]>([]);
  const [primaryRacks, setPrimaryRacks] = useState<Opt[]>([]);

  /* ── Cascading options ── */
  const [groups,   setGroups]   = useState<Opt[]>([]);
  const [models,   setModels]   = useState<Opt[]>([]);
  const [subRacks, setSubRacks] = useState<Opt[]>([]);
  const [bins,     setBins]     = useState<Opt[]>([]);

  const loadJson = useCallback(async (url: string) => {
    try { const r = await fetch(url); return await r.json(); } catch { return []; }
  }, []);

  /* Load all static dropdown options once */
  useEffect(() => {
    fetch(`${BASE}master/get_form_options`)
      .then(r => r.json())
      .then((d: {
        categories?: { id: string; name: string }[];
        brands?:     { id: string; name: string }[];
        suppliers?:  { id: string; name: string }[];
        collections?:{ id: string; name: string }[];
        primary_racks?:{ id: string; name: string }[];
      }) => {
        const toOpt = (arr?: { id: string; name: string }[]) =>
          (arr || []).map(x => ({ value: x.id, label: x.name }));
        setCategories(toOpt(d.categories));
        setBrands(toOpt(d.brands));
        setSuppliers(toOpt(d.suppliers));
        setCollections(toOpt(d.collections));
        setPrimaryRacks(toOpt(d.primary_racks));
      })
      .catch(() => {});
  }, [BASE]);

  /* Cascading: category → groups */
  useEffect(() => {
    if (draft.category) {
      loadJson(`${BASE}master/get_groups_by_category?category_id=${draft.category}`)
        .then((d: { id: string; name: string }[]) => setGroups(d.map(x => ({ value: x.id, label: x.name }))));
    } else {
      setGroups([]);
      setDraft(f => ({ ...f, group: "", model: "" }));
    }
  }, [draft.category, loadJson]);

  /* Cascading: group → models */
  useEffect(() => {
    if (draft.group) {
      loadJson(`${BASE}master/get_models_by_group?group_id=${draft.group}`)
        .then((d: { id: string; name: string }[]) => setModels(d.map(x => ({ value: x.id, label: x.name }))));
    } else {
      setModels([]);
      setDraft(f => ({ ...f, model: "" }));
    }
  }, [draft.group, loadJson]);

  /* Cascading: rack → subracks */
  useEffect(() => {
    if (draft.primary_rack) {
      loadJson(`${BASE}master/get_subracks_by_rack?rack_id=${draft.primary_rack}`)
        .then((d: { id: string; name: string }[]) => setSubRacks(d.map(x => ({ value: x.id, label: x.name }))));
    } else {
      setSubRacks([]);
      setDraft(f => ({ ...f, sub_rack: "", bin_number: "" }));
    }
  }, [draft.primary_rack, loadJson]);

  /* Cascading: subrack → bins */
  useEffect(() => {
    if (draft.sub_rack) {
      loadJson(`${BASE}master/get_bins_by_subrack?subrack_id=${draft.sub_rack}`)
        .then((d: { id: string; name: string }[]) => setBins(d.map(x => ({ value: x.id, label: x.name }))));
    } else {
      setBins([]);
      setDraft(f => ({ ...f, bin_number: "" }));
    }
  }, [draft.sub_rack, loadJson]);

  const applyFilters = () => { setApplied({ ...draft }); setFiltersOpen(false); };
  const clearFilters = () => { setDraft(EMPTY_FILTERS); setApplied(EMPTY_FILTERS); };

  const activeCount = Object.values(applied).filter(Boolean).length;

  /* Build extra params for DataTable */
  const extraParams: Record<string, string> = {};
  Object.entries(applied).forEach(([k, v]) => { if (v) extraParams[k] = v; });

  /* Handle Edit action → navigate parent frame so PHP URL updates (for refresh persistence) */
  const handleAction = (href: string, type: "edit" | "delete" | "image") => {
    if (type === "edit") {
      // Navigate parent frame so the PHP page URL updates (iframe refresh will reload correct page)
      if (window.top && window.top !== window) {
        window.top.location.href = href;
      } else {
        const match = href.match(/(?:editProductitem|product_item_edit)\/(\d+)/i);
        if (match) navigate(`/master/product_item_edit/${match[1]}`);
        else window.location.href = href;
      }
      return;
    }
    // delete / image: navigate parent frame or current
    if (window.top && window.top !== window) {
      window.top.location.href = href;
    } else {
      window.location.href = href;
    }
  };

  /* ── Filter row definitions ── */
  const filterDefs = [
    { label: "Category",     key: "category",     opts: categories,   clear: ["group", "model"] },
    { label: "Group",        key: "group",        opts: groups,       clear: ["model"] },
    { label: "Model",        key: "model",        opts: models,       clear: [] },
    { label: "Brand",        key: "brand",        opts: brands,       clear: [] },
    { label: "Supplier",     key: "supplier",     opts: suppliers,    clear: [] },
    { label: "Collection",   key: "collection",   opts: collections,  clear: [] },
    { label: "Primary Rack", key: "primary_rack", opts: primaryRacks, clear: ["sub_rack", "bin_number"] },
    { label: "Sub Rack",     key: "sub_rack",     opts: subRacks,     clear: ["bin_number"] },
    { label: "Bin No.",      key: "bin_number",   opts: bins,         clear: [] },
  ] as const;

  const checkboxDefs = [
    { key: "show_deactivated",          label: "Deactivated" },
    { key: "multiple_product_bins",     label: "Multi-product bins" },
    { key: "products_in_multiple_bins", label: "Multi-bin products" },
    { key: "show_empty_bins",           label: "Show empty bins" },
  ] as const;

  /* ref for closing filter panel on outside click */
  const filterPanelRef = useRef<HTMLDivElement>(null);

  return (
    <ERPLayout>
      {/* Title */}
      <h4 className="text-xl font-bold text-slate-800 mb-5">Product</h4>

      {/* ── Filter bar ── */}
      <div className="mb-4" ref={filterPanelRef}>
        <button
          onClick={() => setFiltersOpen(o => !o)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Filter Options
          {activeCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold">{activeCount}</span>
          )}
          {filtersOpen ? <ChevronUp size={12} className="text-slate-400" /> : <ChevronDown size={12} className="text-slate-400" />}
        </button>

        {filtersOpen && (
          <div className="mt-2 bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm">
            {/* Dropdowns */}
            <div className="flex flex-wrap gap-2 items-end">
              {filterDefs.map(f => (
                <div key={f.key} className="flex flex-col gap-0.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{f.label}</label>
                  <select
                    value={draft[f.key]}
                    onChange={e => {
                      const cleared = Object.fromEntries(f.clear.map(k => [k, ""]));
                      setDraft(d => ({ ...d, [f.key]: e.target.value, ...cleared }));
                    }}
                    className="border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-orange-300 min-w-[120px]"
                  >
                    <option value="">All</option>
                    {f.opts.map((o: Opt) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              ))}

              {/* Checkboxes inline */}
              <div className="flex items-center gap-3 pb-0.5 ml-1">
                {checkboxDefs.map(cb => (
                  <label key={cb.key} className="flex items-center gap-1 cursor-pointer select-none text-xs text-slate-600 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={draft[cb.key] === "1"}
                      onChange={e => setDraft(f => ({ ...f, [cb.key]: e.target.checked ? "1" : "" }))}
                      className="accent-orange-500"
                    />
                    {cb.label}
                  </label>
                ))}
              </div>

              {/* Buttons */}
              <div className="flex gap-1.5 pb-0.5 ml-auto">
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer bg-white"
                >
                  <X size={11} />Clear
                </button>
                <button
                  onClick={applyFilters}
                  className="inline-flex items-center px-3 py-1 rounded bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer border-0"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Product table card ── */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h6 className="font-semibold text-slate-700">Product View</h6>
          <button
            type="button"
            onClick={() => {
              const addUrl = `${BASE}master/product_item_add`;
              if (window.top && window.top !== window) {
                window.top.location.href = addUrl;
              } else {
                navigate("/master/product_item_add");
              }
            }}
            className="inline-flex items-center px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors border-0 cursor-pointer"
          >
            Add Product
          </button>
        </div>
        <div className="p-4">
          <MasterDataTable
            apiUrl={`${BASE}master/product_item_view_datatable`}
            columns={COLS}
            extraParams={extraParams}
            title="products"
            onAction={handleAction}
            hideImageButton
          />
        </div>
      </div>
    </ERPLayout>
  );
}
