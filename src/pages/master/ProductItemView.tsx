import { useState, useCallback, useEffect } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import { ERPLayout } from "@/components/ERPLayout";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";


import { ERP_BASE as BASE } from "@/lib/erpBase";

/* ── Column definitions ─────────────────────────────────────────────────── */
const COLS: ColDef[] = [
  { title: "S.NO",                  data: 0,  orderable: false },
  { title: "Product Name",          data: 1 },
  { title: "Product Category",      data: 2 },
  { title: "Product Group",         data: 3 },
  { title: "Product Model",         data: 4 },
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
  { title: "Options",               data: 16, orderable: false, searchable: false, isOptions: true },
];

/* ── Filter select ──────────────────────────────────────────────────────── */
function FilterSelect({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400"
      >
        <option value="">{placeholder}</option>
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

/* ── Active filter badge ────────────────────────────────────────────────── */
type Filters = {
  category: string; group: string; model: string; brand: string;
  supplier: string; collection: string; primary_rack: string;
  sub_rack: string; bin_number: string;
  show_deactivated: string; multiple_product_bins: string; products_in_multiple_bins: string;
};

const EMPTY_FILTERS: Filters = {
  category: "", group: "", model: "", brand: "",
  supplier: "", collection: "", primary_rack: "",
  sub_rack: "", bin_number: "",
  show_deactivated: "", multiple_product_bins: "", products_in_multiple_bins: "",
};

/* ── ProductItemView ────────────────────────────────────────────────────── */
export default function ProductItemView() {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft]             = useState<Filters>(EMPTY_FILTERS);
  const [applied, setApplied]         = useState<Filters>(EMPTY_FILTERS);

  /* cascade: groups by category */
  const [groups, setGroups]     = useState<{ value: string; label: string }[]>([]);
  const [models, setModels]     = useState<{ value: string; label: string }[]>([]);
  const [subRacks, setSubRacks] = useState<{ value: string; label: string }[]>([]);
  const [bins, setBins]         = useState<{ value: string; label: string }[]>([]);

  const loadJson = useCallback(async (url: string) => {
    try { const r = await fetch(url); return await r.json(); } catch { return []; }
  }, []);

  useEffect(() => {
    if (draft.category) {
      loadJson(`${BASE}master/get_groups_by_category?category_id=${draft.category}`)
        .then((d: { id: string; name: string }[]) => setGroups(d.map(x => ({ value: x.id, label: x.name }))));
    } else {
      setGroups([]);
      setDraft(f => ({ ...f, group: "", model: "" }));
    }
  }, [draft.category, loadJson]);

  useEffect(() => {
    if (draft.group) {
      loadJson(`${BASE}master/get_models_by_group?group_id=${draft.group}`)
        .then((d: { id: string; name: string }[]) => setModels(d.map(x => ({ value: x.id, label: x.name }))));
    } else {
      setModels([]);
      setDraft(f => ({ ...f, model: "" }));
    }
  }, [draft.group, loadJson]);

  useEffect(() => {
    if (draft.primary_rack) {
      loadJson(`${BASE}master/get_subracks_by_rack?rack_id=${draft.primary_rack}`)
        .then((d: { id: string; name: string }[]) => setSubRacks(d.map(x => ({ value: x.id, label: x.name }))));
    } else {
      setSubRacks([]);
      setDraft(f => ({ ...f, sub_rack: "", bin_number: "" }));
    }
  }, [draft.primary_rack, loadJson]);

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

  return (
    <ERPLayout>
      {/* Title + breadcrumb */}
      <h4 className="text-xl font-bold text-slate-800 mb-0">Product</h4>
      <nav className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 mb-5">
        <Link to="/" className="hover:text-orange-500 transition-colors"><Home size={12} /></Link>
        <span>/</span><span className="text-slate-500">Product Master</span>
        <span>/</span><span className="text-slate-400">Product</span>
        <span>/</span><span className="text-slate-400">View</span>
      </nav>

      {/* ── Filter bar ── */}
      <div className="mb-4">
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
          <div className="mt-2 bg-white border border-slate-200 rounded-lg px-4 py-3">
            {/* Row 1: main selects */}
            <div className="flex flex-wrap gap-2 items-end">
              {[
                { label: "Category",      key: "category",     opts: groups,   clear: ["group","model"] },
                { label: "Group",         key: "group",        opts: groups,   clear: ["model"] },
                { label: "Model",         key: "model",        opts: models,   clear: [] },
                { label: "Brand",         key: "brand",        opts: [],       clear: [] },
                { label: "Primary Rack",  key: "primary_rack", opts: [],       clear: ["sub_rack","bin_number"] },
                { label: "Sub Rack",      key: "sub_rack",     opts: subRacks, clear: ["bin_number"] },
                { label: "Bin No.",       key: "bin_number",   opts: bins,     clear: [] },
              ].map(f => (
                <div key={f.key} className="flex flex-col gap-0.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{f.label}</label>
                  <select
                    value={draft[f.key as keyof Filters]}
                    onChange={e => {
                      const cleared = Object.fromEntries(f.clear.map(k => [k, ""]));
                      setDraft(d => ({ ...d, [f.key]: e.target.value, ...cleared }));
                    }}
                    className="border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-orange-300 min-w-[120px]"
                  >
                    <option value="">All</option>
                    {f.opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              ))}

              {/* Checkboxes inline */}
              <div className="flex items-center gap-3 pb-0.5 ml-1">
                {[
                  { key: "show_deactivated",          label: "Deactivated" },
                  { key: "multiple_product_bins",     label: "Multi-product bins" },
                  { key: "products_in_multiple_bins", label: "Multi-bin products" },
                ].map(cb => (
                  <label key={cb.key} className="flex items-center gap-1 cursor-pointer select-none text-xs text-slate-600 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={draft[cb.key as keyof Filters] === "1"}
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
          <a
            href={`${BASE}master/product_item_add`}
            className="inline-flex items-center px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors no-underline"
          >
            Add Product
          </a>
        </div>
        <div className="p-4">
          <MasterDataTable
            apiUrl={`${BASE}master/product_item_view_datatable`}
            columns={COLS}
            extraParams={extraParams}
            title="products"
          />
        </div>
      </div>
    </ERPLayout>
  );
}
