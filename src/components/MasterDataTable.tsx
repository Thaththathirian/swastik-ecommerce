import { useState, useEffect, useCallback, useRef } from "react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import $ from "jquery";
import "datatables.net-dt";
import "datatables.net-buttons-dt";
import "datatables.net-buttons/js/buttons.html5";
import "datatables.net-buttons/js/buttons.print";
import "datatables.net-dt/css/dataTables.dataTables.css";
import "datatables.net-buttons-dt/css/buttons.dataTables.css";
import {
  Search,
  X,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Loader2,
  Copy,
  Download,
  FileText,
  Printer,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns,
  Trash2,
  AlertTriangle,
} from "lucide-react";

/* ── Types ───────────────────────────────────────────────────────────────── */
export interface ColDef {
  title: string;
  data: number;
  orderable?: boolean;
  searchable?: boolean;
  isOptions?: boolean; // last column with edit/delete HTML
  width?: string;
  align?: "left" | "center" | "right";
  sticky?: "left" | "right";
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
  hideImageButton?: boolean;
}

/* ── Parse options HTML → buttons ────────────────────────────────────────── */
type BtnType = "edit" | "delete" | "image";

function OptionsCell({
  html,
  onAction,
  onDeleteRequest,
  hideImageButton,
}: {
  html: string;
  onAction?: MasterDataTableProps["onAction"];
  onDeleteRequest: (href: string, label: string) => void;
  hideImageButton?: boolean;
}) {
  if (!html || html === "-" || !html.includes("<a")) {
    return <span className="text-slate-400 text-xs">—</span>;
  }

  const anchors: { href: string; label: string; type: BtnType }[] = [];
  const re = /<a[^>]+href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const href = m[1];
    const inner = m[0];
    const text = m[2]
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();
    let type: BtnType = "delete";
    if (inner.includes("btn-info") || inner.toLowerCase().includes("edit"))
      type = "edit";
    if (inner.includes("btn-facebook") || inner.toLowerCase().includes("image"))
      type = "image";
    const label =
      text ||
      (type === "edit" ? "Edit" : type === "image" ? "Add Image" : "Delete");
    if (type === "image" && hideImageButton) continue;
    anchors.push({ href, label, type });
  }

  const doNavigate = (href: string, type: BtnType) => {
    if (onAction) {
      onAction(href, type);
      return;
    }
    if (window.top && window.top !== window) {
      window.top.location.href = href;
    } else {
      window.location.href = href;
    }
  };

  const styles: Record<BtnType, string> = {
    edit: "bg-cyan-50 text-cyan-700 hover:bg-cyan-100 border border-cyan-200",
    delete: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
    image: "bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200",
  };

  return (
    <div className="flex items-center gap-1">
      {anchors.map((btn, i) => (
        <button
          key={i}
          onClick={() => {
            if (btn.type === "delete") {
              onDeleteRequest(btn.href, btn.label);
            } else {
              doNavigate(btn.href, btn.type);
            }
          }}
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold transition-colors cursor-pointer border ${styles[btn.type]}`}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
}

/* ── Delete Confirm Dialog ───────────────────────────────────────────────── */
function DeleteConfirmDialog({
  label,
  onConfirm,
  onCancel,
}: {
  label: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onCancel}
      />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
          <AlertTriangle size={24} className="text-red-500" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-slate-800 text-sm">Confirm Delete</p>
          <p className="text-xs text-slate-500 mt-1">
            Are you sure you want to delete this record? This action cannot be
            undone.
          </p>
        </div>
        <div className="flex gap-2 w-full">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 font-medium hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 border-0"
          >
            <Trash2 size={13} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── SortIcon ────────────────────────────────────────────────────────────── */
function SortIcon({ dir }: { dir: "asc" | "desc" | null }) {
  if (dir === "asc") return <ChevronUp size={13} className="text-orange-500" />;
  if (dir === "desc")
    return <ChevronDown size={13} className="text-orange-500" />;
  return <ChevronsUpDown size={13} className="text-slate-300" />;
}

/* ── Export helpers ──────────────────────────────────────────────────────── */
function rowsToText(
  headers: string[],
  data: (string | number)[][],
  colIndices: number[],
): string {
  const strip = (s: string | number) =>
    String(s)
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();
  const lines = [
    headers.join("\t"),
    ...data.map((row) => colIndices.map((i) => strip(row[i] ?? "")).join("\t")),
  ];
  return lines.join("\n");
}

function rowsToCSV(
  headers: string[],
  data: (string | number)[][],
  colIndices: number[],
): string {
  const strip = (s: string | number) =>
    String(s)
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/[\r\n]+/g, " ")
      .trim();
  // Prefix formula-triggering chars with a zero-width space (invisible) to prevent Excel formula evaluation
  const escape = (s: string) => {
    const safe = /^[=+\-@|]/.test(s) ? `\u200B${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const lines = [
    headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(","),
    ...data.map((row) =>
      colIndices.map((i) => escape(strip(row[i] ?? ""))).join(","),
    ),
  ];
  return lines.join("\n");
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob(["\uFEFF" + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportToXLSX(
  headers: string[],
  data: (string | number)[][],
  colIndices: number[],
  filename: string,
) {
  const strip = (s: string | number) =>
    String(s).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/[\r\n]+/g, " ").trim();

  const rows = data.map((row) => colIndices.map((i) => strip(row[i] ?? "")));

  const wb = XLSX.utils.book_new();
  // aoa_to_sheet keeps all values as strings when we pass them via the 's' type trick
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);

  // Force every cell to string type so Excel never interprets a leading - or = as a formula
  const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1");
  for (let R = range.s.r; R <= range.e.r; R++) {
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      if (ws[addr] && ws[addr].t !== undefined) {
        ws[addr].t = "s"; // force string type
        ws[addr].v = String(ws[addr].v ?? "");
      }
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, filename);
}

function exportToPDF(
  headers: string[],
  data: (string | number)[][],
  colIndices: number[],
  filename: string,
) {
  const strip = (s: string | number) =>
    String(s).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/[\r\n]+/g, " ").trim();

  const rows = data.map((row) => colIndices.map((i) => strip(row[i] ?? "")));

  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  autoTable(doc, {
    head: [headers],
    body: rows,
    styles: { fontSize: 7, cellPadding: 3 },
    headStyles: { fillColor: [249, 115, 22], textColor: 255, fontStyle: "bold" },
    margin: { top: 20, left: 20, right: 20 },
  });
  doc.save(filename);
}

/* ── MasterDataTable ─────────────────────────────────────────────────────── */
export default function MasterDataTable({
  apiUrl,
  columns,
  extraParams,
  title,
  onAction,
  hideImageButton,
}: MasterDataTableProps) {
  const [data, setData] = useState<(string | number)[][]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [filtered, setFiltered] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize] = useState(25);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortCol, setSortCol] = useState(1);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const drawRef = useRef(0);
  const [copied, setCopied] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    href: string;
    label: string;
  } | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const dtInstance = useRef<DataTables.Api | null>(null);

  // column visibility: keyed by col.data index, all visible by default
  const displayCols = columns.filter((c) => !c.isOptions);
  const optionsCol = columns.find((c) => c.isOptions);
  const [visibleCols, setVisibleCols] = useState<Set<number>>(
    () => new Set(displayCols.map((c) => c.data)),
  );
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const colPickerRef = useRef<HTMLDivElement>(null);

  // close col picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        colPickerRef.current &&
        !colPickerRef.current.contains(e.target as Node)
      ) {
        setColPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  // reset page when extra params change
  useEffect(() => {
    setPage(0);
  }, [extraParams]);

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
      "order[0][column]": "1",
      "order[0][dir]": "asc",
    });

    columns.forEach((col, i) => {
      params.append(`columns[${i}][data]`, String(col.data));
      params.append(`columns[${i}][name]`, "");
      params.append(
        `columns[${i}][searchable]`,
        String(col.searchable !== false),
      );
      params.append(
        `columns[${i}][orderable]`,
        String(col.orderable !== false),
      );
      params.append(`columns[${i}][search][value]`, "");
      params.append(`columns[${i}][search][regex]`, "false");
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
  }, [apiUrl, columns, page, pageSize, debouncedSearch, extraParams]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ── Client-side sort (no re-fetch) ── */
  const toggleSort = (colIdx: number, orderable: boolean | undefined) => {
    if (orderable === false) return;
    if (sortCol === colIdx) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortCol(colIdx);
      setSortDir("asc");
    }
  };

  const stripHtml = (v: string | number) =>
    String(v)
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();

  const sortedData = [...data].sort((a, b) => {
    const av = stripHtml(a[sortCol] ?? "");
    const bv = stripHtml(b[sortCol] ?? "");
    const an = parseFloat(av),
      bn = parseFloat(bv);
    const cmp =
      !isNaN(an) && !isNaN(bn)
        ? an - bn
        : av.localeCompare(bv, undefined, { sensitivity: "base" });
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(filtered / pageSize));
  const shownCols = displayCols.filter((c) => visibleCols.has(c.data));
  const visibleHeaders = shownCols.map((c) => c.title);

  const exportUsingDataTables = (
    type: "copy" | "csv" | "excel" | "pdf" | "print",
  ) => {
    if (!tableRef.current) return;

    const tempTable = $("<table>")
      .appendTo("body")
      .css({ display: "none" }) as JQuery<HTMLElement>;
    const thead = $("<thead>").appendTo(tempTable);
    const headTr = $("<tr>").appendTo(thead);
    shownCols.forEach((col) => {
      headTr.append(`<th>${col.title}</th>`);
    });

    const tbody = $("<tbody>").appendTo(tempTable);
    sortedData.forEach((row) => {
      const tr = $("<tr>");
      shownCols.forEach((col) => {
        const raw = String(row[col.data] ?? "")
          .replace(/<[^>]*>/g, "")
          .replace(/&nbsp;/g, " ")
          .trim();
        // Zero-width space prefix prevents Excel treating the cell as a formula (invisible to the user)
        const cell = /^[=+\-@|]/.test(raw) ? `\u200B${raw}` : raw;
        tr.append(`<td>${cell}</td>`);
      });
      tbody.append(tr);
    });

    const dt = (
      tempTable as unknown as {
        DataTable(settings: DataTables.Settings): DataTables.Api;
      }
    ).DataTable({
      dom: "Bfrtip",
      buttons: [{ extend: type, title: "", message: "" }],
      paging: false,
      searching: false,
      info: false,
      ordering: false,
      language: { emptyTable: "No data available" },
    });

    (dt as unknown as { button: (selector: string) => { trigger: () => void } })
      .button(`.buttons-${type}`)
      .trigger();

    setTimeout(() => {
      dt.destroy(true);
      tempTable.remove();
    }, 500);
  };

  const handleCopy = () => {
    navigator.clipboard
      .writeText(
        rowsToText(
          visibleHeaders,
          sortedData,
          shownCols.map((c) => c.data),
        ),
      )
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col">
      <style>{`@keyframes loadbar{0%{transform:translateX(-100%)}100%{transform:translateX(350%)}}`}</style>
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-3 border-b border-slate-100">
        {/* Export buttons + Column toggle */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            {
              label: copied ? "Copied!" : "Copy",
              icon: copied ? (
                <Check size={13} className="text-green-500" />
              ) : (
                <Copy size={13} />
              ),
              onClick: handleCopy,
            },
            {
              label: "CSV",
              icon: <Download size={13} />,
              onClick: () =>
                downloadBlob(
                  rowsToCSV(
                    visibleHeaders,
                    sortedData,
                    shownCols.map((c) => c.data),
                  ),
                  `${title || "export"}.csv`,
                  "text/csv;charset=utf-8;",
                ),
            },
            {
              label: "Excel",
              icon: <FileText size={13} />,
              onClick: () => exportToXLSX(visibleHeaders, sortedData, shownCols.map((c) => c.data), `${title || "export"}.xlsx`),
            },
            {
              label: "PDF",
              icon: <Printer size={13} />,
              onClick: () => exportToPDF(visibleHeaders, sortedData, shownCols.map((c) => c.data), `${title || "export"}.pdf`),
            },
            {
              label: "Print",
              icon: <Printer size={13} />,
              onClick: () => exportUsingDataTables("print"),
            },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={btn.onClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 transition-colors cursor-pointer border-0"
            >
              {btn.icon}
              {btn.label}
            </button>
          ))}

          {/* Column visibility picker */}
          <div className="relative" ref={colPickerRef}>
            <button
              onClick={() => setColPickerOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Columns size={13} />
              Columns
            </button>
            {colPickerOpen && (
              <div className="absolute left-0 top-full mt-1 z-50 bg-white border border-slate-200 rounded-lg shadow-lg p-3 min-w-[180px]">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">
                  Toggle Columns
                </p>
                <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto">
                  {displayCols.map((col) => (
                    <label
                      key={col.data}
                      className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 hover:text-slate-900"
                    >
                      <input
                        type="checkbox"
                        checked={visibleCols.has(col.data)}
                        onChange={(e) => {
                          setVisibleCols((prev) => {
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
                    onClick={() =>
                      setVisibleCols(new Set(displayCols.map((c) => c.data)))
                    }
                    className="text-[10px] text-orange-500 hover:text-orange-600 cursor-pointer font-semibold"
                  >
                    All
                  </button>
                  <span className="text-slate-200">|</span>
                  <button
                    onClick={() => setVisibleCols(new Set())}
                    className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    None
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search:"
            className="pl-8 pr-8 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 w-48 bg-white"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 border-0 bg-transparent cursor-pointer text-slate-400 hover:text-slate-600 p-0"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Table wrapper with sticky header ── */}
      <div
        className="overflow-auto flex-1 relative"
        style={{ maxHeight: "calc(100vh - 280px)" }}
      >
        {/* Thin loading bar — visible during re-fetches without clearing the table */}
        {loading && (
          <div className="absolute top-0 left-0 right-0 h-0.5 z-20 overflow-hidden bg-orange-100">
            <div
              className="h-full bg-orange-500 animate-[slide_1s_ease-in-out_infinite]"
              style={{
                width: "40%",
                animation: "loadbar 1s ease-in-out infinite",
              }}
            />
          </div>
        )}
        <table
          ref={tableRef}
          className="w-full text-sm border-separate border-spacing-0"
        >
          <thead className="sticky top-0 z-30">
            <tr className="bg-slate-50 border-b border-slate-200">
              {shownCols.map((col, i) => {
                const alignClass =
                  col.align === "center"
                    ? "text-center"
                    : col.align === "right"
                      ? "text-right"
                      : "text-left";
                const flexJustify =
                  col.align === "center"
                    ? "justify-center"
                    : col.align === "right"
                      ? "justify-end"
                      : "justify-start";
                const stickyClass =
                  col.sticky === "left"
                    ? "sticky left-0 z-40 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)]"
                    : "";
                return (
                  <th
                    key={i}
                    onClick={() => toggleSort(col.data, col.orderable)}
                    className={`px-4 py-3 whitespace-nowrap text-xs font-semibold text-slate-600 border-r border-slate-100 bg-slate-50 ${alignClass} ${stickyClass} ${
                      col.orderable !== false
                        ? "cursor-pointer hover:bg-slate-100 select-none"
                        : ""
                    }`}
                    style={
                      col.width
                        ? { minWidth: col.width, width: col.width }
                        : undefined
                    }
                  >
                    <div className={`flex items-center gap-1 ${flexJustify}`}>
                      {col.title}
                      {col.orderable !== false && (
                        <SortIcon dir={sortCol === col.data ? sortDir : null} />
                      )}
                    </div>
                  </th>
                );
              })}
              {optionsCol && (
                <th
                  className={`px-4 py-3 whitespace-nowrap text-xs font-semibold text-slate-600 sticky right-0 z-40 bg-slate-50 border-l border-slate-200 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)] ${optionsCol.align === "center" ? "text-center" : "text-left"}`}
                >
                  Options
                </th>
              )}
            </tr>
          </thead>
          <tbody
            className={
              loading
                ? "opacity-50 pointer-events-none transition-opacity"
                : "transition-opacity"
            }
          >
            {sortedData.length === 0 && loading ? (
              <tr>
                <td
                  colSpan={shownCols.length + (optionsCol ? 1 : 0)}
                  className="text-center py-16 text-slate-400"
                >
                  <Loader2
                    size={24}
                    className="animate-spin mx-auto mb-2 opacity-40"
                  />
                  <p className="text-xs">Loading…</p>
                </td>
              </tr>
            ) : sortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={shownCols.length + (optionsCol ? 1 : 0)}
                  className="text-center py-12 text-slate-400 text-sm"
                >
                  No data available in table
                </td>
              </tr>
            ) : (
              sortedData.map((row, ri) => {
                const isOdd = ri % 2 === 1;
                const rowBase = isOdd ? "bg-slate-50/40" : "bg-white";
                const stickyBase = isOdd ? "bg-slate-50" : "bg-white";
                return (
                  <tr
                    key={ri}
                    className={`group border-b border-slate-100 transition-colors ${rowBase}`}
                  >
                    {shownCols.map((col, ci) => {
                      const cell = row[col.data] ?? "";
                      const alignClass =
                        col.align === "center"
                          ? "text-center"
                          : col.align === "right"
                            ? "text-right"
                            : "text-left";
                      const stickyClass =
                        col.sticky === "left"
                          ? `sticky left-0 z-20 ${stickyBase} group-hover:bg-orange-50 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)]`
                          : "group-hover:bg-orange-50/40";
                      return (
                        <td
                          key={ci}
                          className={`px-4 py-2.5 text-slate-700 border-r border-slate-50 text-sm transition-colors ${alignClass} ${stickyClass}`}
                          style={
                            col.width ? { minWidth: col.width } : undefined
                          }
                        >
                          {String(cell)}
                        </td>
                      );
                    })}
                    {optionsCol && (
                      <td
                        className={`px-4 py-2.5 sticky right-0 border-l border-slate-100 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.04)] transition-colors ${stickyBase} group-hover:bg-orange-50 ${optionsCol.align === "center" ? "text-center" : ""}`}
                      >
                        <OptionsCell
                          html={String(row[optionsCol.data] ?? "")}
                          onAction={onAction}
                          onDeleteRequest={(href, label) =>
                            setPendingDelete({ href, label })
                          }
                          hideImageButton={hideImageButton}
                        />
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Delete Confirmation ── */}
      {pendingDelete && (
        <DeleteConfirmDialog
          label={pendingDelete.label}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            const { href } = pendingDelete;
            setPendingDelete(null);
            if (onAction) {
              onAction(href, "delete");
              return;
            }
            if (window.top && window.top !== window) {
              window.top.location.href = href;
            } else {
              window.location.href = href;
            }
          }}
        />
      )}

      {/* ── Pagination ── */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-slate-50/50">
        <p className="text-xs text-slate-500">
          {loading ? (
            "Loading…"
          ) : (
            <>
              Showing <strong>{page * pageSize + 1}</strong>–
              <strong>{Math.min((page + 1) * pageSize, filtered)}</strong> of{" "}
              <strong>{filtered}</strong> entries
              {filtered < total && (
                <>
                  {" "}
                  (filtered from <strong>{total}</strong> total)
                </>
              )}
            </>
          )}
        </p>
        <div className="flex items-center gap-1">
          {/* Prev */}
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-white transition-colors"
          >
            <ChevronLeft size={14} />
          </button>

          {/* Smart page numbers */}
          {(() => {
            const btnClass = (active: boolean) =>
              `min-w-[28px] h-7 px-1.5 rounded border text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
              }`;
            const dotClass = "px-1 text-slate-400 text-xs select-none";

            const pages: (number | "…")[] = [];
            if (totalPages <= 9) {
              for (let i = 0; i < totalPages; i++) pages.push(i);
            } else {
              const left = Math.max(1, page - 1);
              const right = Math.min(totalPages - 2, page + 1);
              // always show first 2
              pages.push(0, 1);
              if (left > 2) pages.push("…");
              for (let i = left; i <= right; i++) {
                if (i > 1 && i < totalPages - 1) pages.push(i);
              }
              if (right < totalPages - 3) pages.push("…");
              // always show last 2
              pages.push(totalPages - 2, totalPages - 1);
              // deduplicate
              const seen = new Set<number | string>();
              const deduped: (number | "…")[] = [];
              for (const p of pages) {
                const key = p === "…" ? `…${deduped.length}` : p;
                if (!seen.has(key)) {
                  seen.add(key);
                  deduped.push(p);
                }
              }
              pages.splice(0, pages.length, ...deduped);
            }

            return pages.map((p, i) =>
              p === "…" ? (
                <span key={`dot-${i}`} className={dotClass}>
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p as number)}
                  className={btnClass(p === page)}
                >
                  {(p as number) + 1}
                </button>
              ),
            );
          })()}

          {/* Next */}
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-white transition-colors"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
