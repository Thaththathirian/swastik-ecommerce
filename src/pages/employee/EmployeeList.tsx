import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Search, RefreshCw, UserPlus, Eye, Phone, MapPin,
  Briefcase, Hash, Download, Printer, Copy, FileText,
  ChevronUp, ChevronDown, ChevronsUpDown, Loader2, X,
  Check, AlertCircle, Users,
} from 'lucide-react'

/* ── ERP globals ─────────────────────────────────────────────────────────── */
declare global {
  interface Window {
    ERP_BASE_URL?: string
  }
}

const BASE_URL = window.ERP_BASE_URL || '/'

/* ── Types ───────────────────────────────────────────────────────────────── */
interface Employee {
  id: number
  name: string
  designation: string
  contact: string
  address: string
}

type SortKey = 'id' | 'name' | 'designation' | 'contact' | 'address'
type SortDir = 'asc' | 'desc' | null

/* ── AddEmployeeModal ────────────────────────────────────────────────────── */
interface AddModalProps { onClose: () => void; onSaved: () => void }

function AddEmployeeModal({ onClose, onSaved }: AddModalProps) {
  const [form, setForm] = useState({ name: '', designation: '', contact: '', address: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Employee name is required.'); return }
    setSaving(true); setError('')
    try {
      const res = await fetch(`${BASE_URL}master/employee/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Failed to save')
      onSaved()
    } catch {
      setError('Could not save employee. Please try again.')
      setSaving(false)
    }
  }

  const field = (key: keyof typeof form, label: string, placeholder: string, icon: React.ReactNode) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>
        <input
          type="text"
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
          className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-colors bg-white"
        />
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 z-[99999] bg-black/30 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-md shadow-xl border border-slate-200" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
              <UserPlus className="w-4 h-4 text-indigo-600" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Add Employee</h3>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center border-0 cursor-pointer transition-colors">
            <X className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {field('name',        'Employee Name *', 'Full name',          <Users className="w-4 h-4" />)}
          {field('designation', 'Designation',     'e.g. Technician',    <Briefcase className="w-4 h-4" />)}
          {field('contact',     'Contact Number',  '10-digit number',    <Phone className="w-4 h-4" />)}
          {field('address',     'Address',         'City / area',        <MapPin className="w-4 h-4" />)}

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-2.5 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors cursor-pointer border-0 flex items-center justify-center gap-2 disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {saving ? 'Saving…' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ── Export helpers ──────────────────────────────────────────────────────── */
function toCSV(rows: Employee[]): string {
  const header = 'S.NO,Name,Designation,Contact,Address'
  const lines = rows.map((e, i) => `${i + 1},"${e.name}","${e.designation}","${e.contact}","${e.address}"`)
  return [header, ...lines].join('\n')
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

function copyToClipboard(rows: Employee[]) {
  const text = ['S.NO\tName\tDesignation\tContact\tAddress',
    ...rows.map((e, i) => `${i + 1}\t${e.name}\t${e.designation}\t${e.contact}\t${e.address}`)
  ].join('\n')
  navigator.clipboard.writeText(text)
}

/* ── SortIcon ────────────────────────────────────────────────────────────── */
function SortIcon({ dir }: { dir: SortDir }) {
  if (dir === 'asc')  return <ChevronUp   className="w-3.5 h-3.5 text-indigo-500" />
  if (dir === 'desc') return <ChevronDown className="w-3.5 h-3.5 text-indigo-500" />
  return <ChevronsUpDown className="w-3.5 h-3.5 text-slate-300" />
}

/* ── Root ────────────────────────────────────────────────────────────────── */
export default function EmployeeList() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading,   setLoading]   = useState(false)
  const [syncing,   setSyncing]   = useState(false)
  const [syncDone,  setSyncDone]  = useState(false)
  const [search,    setSearch]    = useState('')
  const [sortKey,   setSortKey]   = useState<SortKey>('id')
  const [sortDir,   setSortDir]   = useState<SortDir>('asc')
  const [showAdd,   setShowAdd]   = useState(false)
  const [copied,    setCopied]    = useState(false)

  const fetchEmployees = useCallback(() => {
    setLoading(true)
    fetch(`${BASE_URL}master/employee/data`)
      .then(r => r.json())
      .then(d => { setEmployees(d.employees || d || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { fetchEmployees() }, [fetchEmployees])

  const handleSync = async () => {
    setSyncing(true); setSyncDone(false)
    try {
      await fetch(`${BASE_URL}attendance/sync`, { method: 'POST' })
      setSyncDone(true)
      setTimeout(() => setSyncDone(false), 3000)
    } catch { /* silent */ }
    setSyncing(false)
  }

  const handleCopy = () => {
    copyToClipboard(filtered)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  /* ── Sorting ── */
  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : d === 'desc' ? null : 'asc')
    } else {
      setSortKey(key); setSortDir('asc')
    }
  }

  /* ── Filtered + sorted rows ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    let rows = employees.filter(e =>
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.designation.toLowerCase().includes(q) ||
      e.contact.includes(q) ||
      e.address.toLowerCase().includes(q)
    )
    if (sortDir) {
      rows = [...rows].sort((a, b) => {
        const av = sortKey === 'id' ? a.id : String(a[sortKey]).toLowerCase()
        const bv = sortKey === 'id' ? b.id : String(b[sortKey]).toLowerCase()
        if (av < bv) return sortDir === 'asc' ? -1 : 1
        if (av > bv) return sortDir === 'asc' ? 1  : -1
        return 0
      })
    }
    return rows
  }, [employees, search, sortKey, sortDir])

  const COLUMNS: { key: SortKey; label: string; icon: React.ReactNode }[] = [
    { key: 'id',          label: 'S.NO',        icon: <Hash      className="w-3.5 h-3.5" /> },
    { key: 'name',        label: 'Employee Name',icon: <Users     className="w-3.5 h-3.5" /> },
    { key: 'designation', label: 'Designation',  icon: <Briefcase className="w-3.5 h-3.5" /> },
    { key: 'contact',     label: 'Contact',       icon: <Phone     className="w-3.5 h-3.5" /> },
    { key: 'address',     label: 'Address',       icon: <MapPin    className="w-3.5 h-3.5" /> },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-5 pb-12 space-y-4">

      {/* ── Top bar ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 leading-none">Employee View</h2>
          <p className="text-sm text-slate-400 mt-1">{employees.length} employees total</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSync}
            disabled={syncing}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-all cursor-pointer
              ${syncDone
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
              } disabled:opacity-60`}
          >
            {syncing  ? <Loader2  className="w-4 h-4 animate-spin" /> :
             syncDone ? <Check    className="w-4 h-4" /> :
                        <RefreshCw className="w-4 h-4" />}
            {syncing ? 'Syncing…' : syncDone ? 'Synced!' : 'Sync Attendance'}
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors cursor-pointer border-0"
          >
            <UserPlus className="w-4 h-4" />
            Add Employee
          </button>
        </div>
      </div>

      {/* ── Table card ───────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

        {/* Toolbar */}
        <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-3.5 border-b border-slate-100">
          {/* Export buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={() => downloadFile(toCSV(filtered), 'employees.csv', 'text/csv')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white"
            >
              <Download className="w-3.5 h-3.5" />CSV
            </button>
            <button
              onClick={() => downloadFile(toCSV(filtered), 'employees.xlsx', 'application/vnd.ms-excel')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white"
            >
              <FileText className="w-3.5 h-3.5" />Excel
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white"
            >
              <Printer className="w-3.5 h-3.5" />Print
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search employees…"
              className="pl-9 pr-9 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-colors w-52 bg-white"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 border-0 bg-transparent cursor-pointer p-0">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {COLUMNS.map(col => (
                  <th
                    key={col.key}
                    onClick={() => toggleSort(col.key)}
                    className="px-4 py-3 text-left cursor-pointer select-none group whitespace-nowrap"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-slate-700 transition-colors">
                      <span className="text-slate-400">{col.icon}</span>
                      {col.label}
                      <SortIcon dir={sortKey === col.key ? sortDir : null} />
                    </div>
                  </th>
                ))}
                <th className="px-4 py-3 text-left">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Loading employees…</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">{search ? `No results for "${search}"` : 'No employees found.'}</p>
                  </td>
                </tr>
              ) : filtered.map((emp, i) => (
                <tr
                  key={emp.id}
                  className={`group transition-colors hover:bg-indigo-50/40 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}
                >
                  {/* S.NO */}
                  <td className="px-4 py-3 border-b border-slate-50 whitespace-nowrap">
                    <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                  </td>
                  {/* Name */}
                  <td className="px-4 py-3 border-b border-slate-50 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-extrabold flex-shrink-0">
                        {emp.name.trim()[0]?.toUpperCase()}
                      </div>
                      <span className="font-semibold text-slate-800">{emp.name}</span>
                    </div>
                  </td>
                  {/* Designation */}
                  <td className="px-4 py-3 border-b border-slate-50 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
                      {emp.designation || '—'}
                    </span>
                  </td>
                  {/* Contact */}
                  <td className="px-4 py-3 border-b border-slate-50 whitespace-nowrap">
                    <span className="text-slate-600 tabular-nums">{emp.contact || '—'}</span>
                  </td>
                  {/* Address */}
                  <td className="px-4 py-3 border-b border-slate-50">
                    <span className="text-slate-500">{emp.address || '—'}</span>
                  </td>
                  {/* Action */}
                  <td className="px-4 py-3 border-b border-slate-50 whitespace-nowrap">
                    <a
                      href={`${BASE_URL}master/employee/${emp.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-100 transition-colors no-underline"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Attendance
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50">
            <span className="text-xs text-slate-400">
              Showing <strong className="text-slate-600">{filtered.length}</strong> of <strong className="text-slate-600">{employees.length}</strong> employees
              {search && <> matching <em>"{search}"</em></>}
            </span>
          </div>
        )}
      </div>

      {showAdd && (
        <AddEmployeeModal
          onClose={() => setShowAdd(false)}
          onSaved={() => { setShowAdd(false); fetchEmployees() }}
        />
      )}
    </div>
  )
}
