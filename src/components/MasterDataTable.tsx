import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search, X, ChevronUp, ChevronDown, ChevronsUpDown,
  Loader2, Copy, Download, FileText, Printer, Check,
  ChevronLeft, ChevronRight, Columns,
} from "lucide-react";

/* ── Types ───────────────────────────────────────────────────────────────── */
export interface ColDef {
  title: string;
  data: number;
  orderable?: boolean;
  searchable?: boolean;
  isOptions?: boolean;  // last column with edit/delete HTML
  width?: string;
}

interface DtResponse {
  draw: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: (string | number)[][];
}

interface MasterDataTableProps {
  apiUrl: string;
  columns: ColDef[];
  extraParams?: Record<string, string>;
  title?: string;
  onAction?: (href: string, type: "edit" | "delete" | "image") => void;
}

/* ── Parse options HTML → buttons ────────────────────────────────────────── */
type BtnType = "edit" | "delete" | "image";

function OptionsCell({ html, onAction }: { html: string; onAction?: MasterDataTableProps["onAction"] }) {
  if (!html || html === "-" || !html.includes("<a")) {
    return <span className="text-slate-400 text-xs">—</span>;
  }

  const anchors: { href: string; label: string; type: BtnType }[] = [];
  const re = /<a[^>]+href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const href  = m[1];
    const inner = m[0];
    const text  = m[2].replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
    let type: BtnType = "delete";
    if (inner.includes("btn-info")    || inner.toLowerCase().includes("edit"))  type = "edit";
    if (inner.includes("btn-facebook")|| inner.toLowerCase().includes("image")) type = "image";
    const label = text || (type === "edit" ? "Edit" : type === "image" ? "Add Image" : "Delete");
    anchors.push({ href, label, type });
  }

  const navigate = (href: string, type: BtnType) => {
    if (onAction) { onAction(href, type); return; }
    if (window.top && window.top !== window) {
      window.top.location.href = href;
    } else {
      window.location.href = href;
    }
  };

  const styles: Record<BtnType, string> = {
    edit:   "bg-cyan-50 text-cyan-700 hover:bg-cyan-100 border border-cyan-200",
    delete: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
    image:  "bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200",
  };

  return (
    <div className="flex items-center gap-1">
      {anchors.map((btn, i) => (
        <button
          key={i}
          onClick={() => navigate(btn.href, btn.type)}
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold transition-colors cursor-pointer border ${styles[btn.type]}`}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
}

/* ── SortIcon ────────────────────────────────────────────────────────────── */
function SortIcon({ dir }: { dir: "asc" | "desc" | null }) {
  if (dir === "asc")  return <ChevronUp   size={13} className="text-orange-500" />;
  if (dir === "desc") return <ChevronDown size={13} className="text-orange-500" />;
  return <ChevronsUpDown size={13} className="text-slate-300" />;
}

/* ── Export helpers ──────────────────────────────────────────────────────── */
function rowsToText(headers: string[], data: (string | number)[][]): string {
  const strip = (s: string | number) => String(s).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  const lines = [headers.join("\t"), ...data.map(row => row.map(strip).join("\t"))];
  return lines.join("\n");
}

function rowsToCSV(headers: string[], data: (string | number)[][]): string {
  const strip = (s: string | number) => String(s).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const lines = [headers.map(escape).join(","), ...data.map(row => row.map(c => escape(strip(c))).join(","))];
  return lines.join("\n");
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob(["\uFEFF" + content], { type: mime });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/* ── MasterDataTable ─────────────────────────────────────────────────────── */
export default function MasterDataTable({ apiUrl, columns, extraParams, title, onAction }: MasterDataTableProps) {
  const [data, setData]               = useState<(string | number)[][]>([]);
  const [loading, setLoading]         = useState(false);
  const [total, setTotal]             = useState(0);
  const [filtered, setFiltered]       = useState(0);
  const [page, setPage]               = useState(0);
  const [pageSize]                    = useState(25);
  const [search, setSearch]           = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortCol, setSortCol]         = useState(1);
  const [sortDir, setSortDir]         = useState<"asc" | "desc">("asc");
  const drawRef                       = useRef(0);
  const [copied, setCopied]           = useState(false);

  // column visibility: keyed by col.data index, all visible by default
  const displayCols = columns.filter(c => !c.isOptions);
  const optionsCol  = columns.find(c => c.isOptions);
  const [visibleCols, setVisibleCols] = useState<Set<number>>(
    () => new Set(displayCols.map(c => c.data))
  );
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const colPickerRef = useRef<HTMLDivElement>(null);

  // close col picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (colPickerRef.current && !colPickerRef.current.contains(e.target as Node)) {
        setColPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(0); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  // reset page when extra params change
  useEffect(() => { setPage(0); }, [extraParams]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    drawRef.current += 1;
    const draw = drawRef.current;

    const params = new URLSearchParams({
      draw: String(draw),
      start: String(page * pageSize),
      length: String(pageSize),
      "search[value]": debouncedSearch,
      "search[regex]": "false",
      "order[0][column]": String(sortCol),
      "order[0][dir]": sortDir,
    });

    columns.forEach((col, i) => {
      params.append(`columns[${i}][data]`,             String(col.data));
      params.append(`columns[${i}][name]`,             "");
      params.append(`columns[${i}][searchable]`,       String(col.searchable !== false));
      params.append(`columns[${i}][orderable]`,        String(col.orderable !== false));
      params.append(`columns[${i}][search][value]`,    "");
      params.append(`columns[${i}][search][regex]`,    "false");
    });

    if (extraParams) {
      Object.entries(extraParams).forEach(([k, v]) => params.append(k, v));
    }

    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
      });
      const json: DtResponse = await res.json();
      if (draw >= drawRef.current - 1) {
        setData(json.data || []);
        setTotal(json.recordsTotal || 0);
        setFiltered(json.recordsFiltered || 0);
      }
    } catch {
      // silently ignore – user will see empty table
    } finally {
      setLoading(false);
    }
  }, [apiUrl, columns, page, pageSize, debouncedSearch, sortCol, sortDir, extraParams]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleSort = (colIdx: number, orderable: boolean | undefined) => {
    if (orderable === false) return;
    if (sortCol === colIdx) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(colIdx); setSortDir("asc"); }
    setPage(0);
  };

  const totalPages    = Math.max(1, Math.ceil(filtered / pageSize));
  const shownCols     = displayCols.filter(c => visibleCols.has(c.data));
  const visibleHeaders = shownCols.map(c => c.title);

  const handleCopy = () => {
    navigator.clipboard.writeText(rowsToText(visibleHeaders, data)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col">
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-3 border-b border-slate-100">
        {/* Export buttons + Column toggle */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { label: copied ? "Copied!" : "Copy",  icon: copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />, onClick: handleCopy },
            { label: "CSV",   icon: <Download size={13} />, onClick: () => downloadBlob(rowsToCSV(visibleHeaders, data),  `${title||"export"}.csv`,  "text/csv") },
            { label: "Excel", icon: <FileText size={13} />, onClick: () => downloadBlob(rowsToCSV(visibleHeaders, data),  `${title||"export"}.xlsx`, "application/vnd.ms-excel") },
            { label: "PDF",   icon: <Printer size={13} />,  onClick: () => window.print() },
            { label: "Print", icon: <Printer size={13} />,  onClick: () => window.print() },
          ].map(btn => (
            <button
              key={btn.label}
              onClick={btn.onClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 transition-colors cursor-pointer border-0"
            >
              {btn.icon}{btn.label}
            </button>
          ))}

          {/* Column visibility picker */}
          <div className="relative" ref={colPickerRef}>
            <button
              onClick={() => setColPickerOpen(o => !o)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Columns size={13} />Columns
            </button>
            {colPickerOpen && (
              <div className="absolute left-0 top-full mt-1 z-50 bg-white border border-slate-200 rounded-lg shadow-lg p-3 min-w-[180px]">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">Toggle Columns</p>
                <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto">
                  {displayCols.map(col => (
                    <label key={col.data} className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 hover:text-slate-900">
                      <input
                        type="checkbox"
                        checked={visibleCols.has(col.data)}
                        onChange={e => {
                          setVisibleCols(prev => {
                            const next = new Set(prev);
                            if (e.target.checked) next.add(col.data);
                            else next.delete(col.data);
                            return next;
                          });
                        }}
                        className="accent-orange-500"
                      />
                      {col.title}
                    </label>
                  ))}
                </div>
                <div className="flex gap-1.5 mt-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => setVisibleCols(new Set(displayCols.map(c => c.data)))}
                    className="text-[10px] text-orange-500 hover:text-orange-600 cursor-pointer font-semibold"
                  >All</button>
                  <span className="text-slate-200">|</span>
                  <button
                    onClick={() => setVisibleCols(new Set())}
                    className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer"
                  >None</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search:"
            className="pl-8 pr-8 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 w-48 bg-white"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 border-0 bg-transparent cursor-pointer text-slate-400 hover:text-slate-600 p-0">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Table wrapper with sticky header ── */}
      <div className="overflow-auto flex-1" style={{ maxHeight: "calc(100vh - 280px)" }}>
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-50 border-b border-slate-200">
              {shownCols.map((col, i) => (
                <th
                  key={i}
                  onClick={() => toggleSort(col.data, col.orderable)}
                  className={`px-4 py-3 text-left whitespace-nowrap text-xs font-semibold text-slate-600 border-r border-slate-100 bg-slate-50 ${
                    col.orderable !== false ? "cursor-pointer hover:bg-slate-100 select-none" : ""
                  }`}
                  style={col.width ? { width: col.width } : undefined}
                >
                  <div className="flex items-center gap-1">
                    {col.title}
                    {col.orderable !== false && <SortIcon dir={sortCol === col.data ? sortDir : null} />}
                  </div>
                </th>
              ))}
              {optionsCol && (
                <th className="px-4 py-3 text-left whitespace-nowrap text-xs font-semibold text-slate-600 sticky right-0 bg-slate-50 border-l border-slate-200 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)]">
                  Options
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={shownCols.length + (optionsCol ? 1 : 0)} className="text-center py-16 text-slate-400">
                  <Loader2 size={24} className="animate-spin mx-auto mb-2 opacity-40" />
                  <p className="text-xs">Loading…</p>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={shownCols.length + (optionsCol ? 1 : 0)} className="text-center py-12 text-slate-400 text-sm">
                  No data available in table
                </td>
              </tr>
            ) : (
              data.map((row, ri) => (
                <tr
                  key={ri}
                  className={`border-b border-slate-100 hover:bg-orange-50/30 transition-colors ${ri % 2 === 1 ? "bg-slate-50/40" : "bg-white"}`}
                >
                  {shownCols.map((col, ci) => {
                    const cell = row[col.data] ?? "";
                    return (
                      <td key={ci} className="px-4 py-2.5 text-slate-700 border-r border-slate-50 text-sm">
                        {String(cell)}
                      </td>
                    );
                  })}
                  {optionsCol && (
                    <td className={`px-4 py-2.5 sticky right-0 border-l border-slate-100 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.04)] ${ri % 2 === 1 ? "bg-slate-50" : "bg-white"}`}>
                      <OptionsCell html={String(row[optionsCol.data] ?? "")} onAction={onAction} />
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-slate-50/50">
        <p className="text-xs text-slate-500">
          {loading ? "Loading…" : (
            <>
              Showing <strong>{page * pageSize + 1}</strong>–
              <strong>{Math.min((page + 1) * pageSize, filtered)}</strong> of{" "}
              <strong>{filtered}</strong> entries
              {filtered < total && <> (filtered from <strong>{total}</strong> total)</>}
            </>
          )}
        </p>
        <div className="flex items-center gap-1">
          <button
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)}
            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-white transition-colors"
          >
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const start = Math.max(0, Math.min(page - 2, totalPages - 5));
            const pg    = start + i;
            return (
              <button
                key={pg}
                onClick={() => setPage(pg)}
                className={`w-7 h-7 rounded border text-xs font-semibold cursor-pointer transition-colors ${
                  pg === page
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {pg + 1}
              </button>
            );
          })}
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(p => p + 1)}
            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-white transition-colors"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
