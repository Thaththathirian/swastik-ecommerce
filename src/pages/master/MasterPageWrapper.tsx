import { useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import { ERPLayout } from "@/components/ERPLayout";
import { erpNavigate } from "@/lib/erpBase";

interface Crumb { label: string; href?: string }

interface MasterPageWrapperProps {
  title: string;
  crumbs: Crumb[];
  addButton?: { label: string; href: string };
  children: React.ReactNode;
}

export default function MasterPageWrapper({ title, crumbs, addButton, children }: MasterPageWrapperProps) {
  const navigate = useNavigate();
  return (
    <ERPLayout>
      {/* Title */}
      <h4 className="text-xl font-bold text-slate-800 mb-0">{title}</h4>

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 mb-5">
        <button type="button" onClick={() => erpNavigate("/", navigate)} className="hover:text-orange-500 transition-colors bg-transparent border-0 p-0 cursor-pointer">
          <Home size={12} />
        </button>
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <span>/</span>
            {c.href ? (
              <button type="button" onClick={() => erpNavigate(c.href!, navigate)} className="hover:text-orange-500 transition-colors text-slate-500 bg-transparent border-0 p-0 cursor-pointer">{c.label}</button>
            ) : (
              <span className="text-slate-400">{c.label}</span>
            )}
          </span>
        ))}
      </nav>

      {/* Card */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {/* Card header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h6 className="font-semibold text-slate-700">{title}</h6>
          {addButton && (
            <a
              href={addButton.href}
              className="inline-flex items-center px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors no-underline"
            >
              {addButton.label}
            </a>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {children}
        </div>
      </div>
    </ERPLayout>
  );
}
