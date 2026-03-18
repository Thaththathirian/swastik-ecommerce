import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, ShieldCheck, BookOpen, Package, ChevronDown,
  ChevronRight, Menu, X, HelpCircle, ChevronDown as UserChevron,
  Tag, Layers, Cpu, Award, FolderOpen, LayoutGrid, Grid3X3,
  Hash, Percent, Ruler, User,
} from "lucide-react";

/* ── Globals ────────────────────────────────────────────────────────────── */
declare global { interface Window { ERP_BASE_URL?: string } }

/* ── Nav config ─────────────────────────────────────────────────────────── */
const NAV = [
  {
    label: "Dashboard",
    icon: <LayoutDashboard size={16} />,
    href: "/master/dashboard",
  },
  {
    label: "Access Control",
    icon: <ShieldCheck size={16} />,
    href: "/master/access_control_view",
  },
  {
    label: "Ledger Master",
    icon: <BookOpen size={16} />,
    children: [
      { label: "Ledger Group", href: "/master/ledger_group_master_view" },
      { label: "Ledger", href: "/master/ledger_master_view" },
    ],
  },
  {
    label: "Product Master",
    icon: <Package size={16} />,
    children: [
      { label: "Product",            href: "/master/product_item_view",       icon: <Package size={13} /> },
      { label: "Product Category",   href: "/master/product_category_view",   icon: <Tag size={13} /> },
      { label: "Product Group",      href: "/master/product_group_view",      icon: <Layers size={13} /> },
      { label: "Product Model",      href: "/master/product_model_view",      icon: <Cpu size={13} /> },
      { label: "Product Brand",      href: "/master/product_brand_view",      icon: <Award size={13} /> },
      { label: "Product Collection", href: "/master/product_collection_view", icon: <FolderOpen size={13} /> },
      { label: "Primary Rack",       href: "/master/primary_rack_view",       icon: <LayoutGrid size={13} /> },
      { label: "Sub-Rack",           href: "/master/sub_rack_view",           icon: <Grid3X3 size={13} /> },
      { label: "Bin Number",         href: "/master/bin_number_view",         icon: <Hash size={13} /> },
      { label: "Tax Slabs",          href: "/master/tax_view",                icon: <Percent size={13} /> },
      { label: "Unit Of Materials",  href: "/master/unit_view",               icon: <Ruler size={13} /> },
    ],
  },
];

/* ── Sidebar NavItem ────────────────────────────────────────────────────── */
function SideNavItem({
  item,
  onClose,
}: {
  item: (typeof NAV)[0];
  onClose: () => void;
}) {
  const location = useLocation();
  const isActive = item.href ? location.pathname === item.href : false;
  const hasChildren = item.children && item.children.length > 0;
  const anyChildActive = item.children?.some(c => location.pathname === c.href) ?? false;
  const [open, setOpen] = useState(anyChildActive);

  if (!hasChildren) {
    return (
      <Link
        to={item.href!}
        onClick={onClose}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? "bg-orange-50 text-orange-600 font-semibold"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <span className={isActive ? "text-orange-500" : "text-slate-400"}>
          {item.icon}
        </span>
        {item.label}
      </Link>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer border-0 bg-transparent ${
          anyChildActive
            ? "text-orange-600 font-semibold"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <span className="flex items-center gap-3">
          <span className={anyChildActive ? "text-orange-500" : "text-slate-400"}>
            {item.icon}
          </span>
          {item.label}
        </span>
        {open ? (
          <ChevronDown size={14} className="text-slate-400" />
        ) : (
          <ChevronRight size={14} className="text-slate-400" />
        )}
      </button>
      {open && (
        <div className="ml-7 mt-0.5 space-y-0.5 border-l-2 border-slate-100 pl-3">
          {item.children!.map(child => {
            const childActive = location.pathname === child.href;
            return (
              <Link
                key={child.href}
                to={child.href}
                onClick={onClose}
                className={`flex items-center gap-2 px-2 py-2 rounded-md text-sm transition-colors ${
                  childActive
                    ? "text-orange-600 font-semibold bg-orange-50"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {child.icon && (
                  <span className={childActive ? "text-orange-500" : "text-slate-400"}>
                    {child.icon}
                  </span>
                )}
                {child.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── ERPLayout ──────────────────────────────────────────────────────────── */
export function ERPLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-gray-50 min-h-screen">
      <main className="p-5">
        {children}
      </main>
    </div>
  );
}
