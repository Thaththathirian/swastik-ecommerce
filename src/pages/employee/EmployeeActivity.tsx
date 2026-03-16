import { useState, useEffect, useRef, useCallback } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip,
  Cell, ResponsiveContainer,
} from 'recharts'
import {
  ChevronLeft, ChevronRight, Calendar, BarChart2, Clock,
  CheckCircle2, XCircle, TrendingUp, ArrowLeft, LogIn, LogOut,
  X, Loader2, Activity, User,
} from 'lucide-react'
import './employee.css'

/* ── ERP globals ─────────────────────────────────────────────────────────── */
declare global {
  interface Window {
    ERP_BASE_URL?: string
    ERP_EMPLOYEE_ID?: number
    ERP_EMPLOYEE_NAME?: string
  }
}

const BASE_URL      = window.ERP_BASE_URL      || '/'
const EMPLOYEE_ID   = window.ERP_EMPLOYEE_ID   || 0
const EMPLOYEE_NAME = window.ERP_EMPLOYEE_NAME || 'Employee'

/* ── Types ───────────────────────────────────────────────────────────────── */
interface PunchRecord {
  date: string
  times: string[]
  first_in: string
  last_out: string
  total_minutes: number
  is_present: boolean
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */
function fmtMin(min: number): string {
  if (!min) return '--'
  return `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`
}

function parseISO(date: string, t: string | null): string | null {
  if (!t) return null
  const [h, minute] = t.split(':')
  return `${date}T${h.padStart(2, '0')}:${minute.padStart(2, '0')}:00`
}

function buildEvents(punchData: PunchRecord[], view: string) {
  const evs: object[] = []
  punchData.forEach(p => {
    if (view === 'timeGridDay' || view === 'timeGridWeek') {
      const ts = p.times || []
      for (let i = 0; i < ts.length; i += 2) {
        if (ts[i] && ts[i + 1]) {
          evs.push({ title: `${ts[i]} – ${ts[i + 1]}`, start: parseISO(p.date, ts[i]), end: parseISO(p.date, ts[i + 1]), backgroundColor: '#6366f1', borderColor: '#4f46e5', textColor: '#fff', extendedProps: p })
        } else if (ts[i]) {
          const [hh, mm] = ts[i].split(':').map(Number)
          const e = hh * 60 + mm + 30
          evs.push({ title: ts[i], start: parseISO(p.date, ts[i]), end: `${p.date}T${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}:00`, backgroundColor: '#f59e0b', borderColor: '#d97706', textColor: '#fff', extendedProps: p })
        }
      }
    } else {
      evs.push({
        title: p.first_in ? `${p.first_in} – ${p.last_out || '?'}` : 'Absent',
        start: p.date, allDay: true,
        backgroundColor: p.is_present ? '#22c55e' : '#f87171',
        borderColor: p.is_present ? '#16a34a' : '#ef4444',
        textColor: '#fff',
        extendedProps: p,
      })
    }
  })
  return evs
}

function fmtNavLabel(start: Date, end: Date, view: string): string {
  const s = new Date(start)
  if (view === 'dayGridMonth') return s.toLocaleString('default', { month: 'long', year: 'numeric' })
  if (view === 'timeGridDay')  return s.toLocaleString('default', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })
  const e = new Date(end.getTime() - 1)
  const sStr = s.toLocaleString('default', { month: 'short', day: 'numeric' })
  const eStr = s.getMonth() === e.getMonth()
    ? e.toLocaleString('default', { day: 'numeric' })
    : e.toLocaleString('default', { month: 'short', day: 'numeric' })
  return `${sStr} – ${eStr}, ${s.getFullYear()}`
}

/* ── DayModal ────────────────────────────────────────────────────────────── */
interface DayModalProps { day: PunchRecord | null; onClose: () => void }

function DayModal({ day, onClose }: DayModalProps) {
  if (!day) return null
  const dateObj = new Date(day.date)
  const formatted = dateObj.toLocaleDateString('default', { weekday: 'short', month: 'long', day: 'numeric' })

  return (
    <div className="fixed inset-0 z-[99999] bg-black/30 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-xs shadow-xl border border-slate-200 overflow-hidden" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Punch Records</p>
            <p className="text-base font-bold text-slate-800 mt-0.5">{formatted}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${day.is_present ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
              {day.is_present ? 'Present' : 'Absent'}
            </span>
            <button onClick={onClose} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors border-0 cursor-pointer">
              <X className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Timeline */}
        <div className="px-5 py-3 max-h-64 overflow-y-auto">
          {(day.times || []).length === 0 ? (
            <p className="text-center text-sm text-slate-400 py-6">No punch records</p>
          ) : (
            <div className="space-y-0.5">
              {(day.times || []).map((t, i) => {
                const isIn = i % 2 === 0
                return (
                  <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isIn ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                        {isIn ? <LogIn className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
                      </div>
                      <span className="text-sm font-semibold text-slate-400">{isIn ? 'IN' : 'OUT'}</span>
                    </div>
                    <span className="text-base font-extrabold text-slate-800 tabular-nums">{t}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {day.total_minutes > 0 && (
          <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-t border-slate-100">
            <span className="text-sm text-slate-400">Total worked</span>
            <span className="text-base font-extrabold text-indigo-600">{fmtMin(day.total_minutes)}</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── AttendanceTab ───────────────────────────────────────────────────────── */
interface AttendanceTabProps {
  punchData: PunchRecord[]
  month: string
  onMonthChange: (delta: number) => void
  loading: boolean
}

function AttendanceTab({ punchData, month, onMonthChange, loading }: AttendanceTabProps) {
  const calRef  = useRef<FullCalendar>(null)
  const [view,     setView]     = useState('dayGridMonth')
  const [selDay,   setSelDay]   = useState<PunchRecord | null>(null)
  const [navLabel, setNavLabel] = useState('')

  const totalMin = punchData.reduce((s, p) => s + (p.total_minutes || 0), 0)

  useEffect(() => {
    const api = calRef.current?.getApi()
    if (api) api.gotoDate(month + '-01')
  }, [month])

  const navStep = (delta: number) => {
    const api = calRef.current?.getApi()
    if (!api) return
    delta > 0 ? api.next() : api.prev()
  }

  const switchView = (v: string) => {
    setView(v)
    calRef.current?.getApi()?.changeView(v)
  }

  const VIEWS = [
    { key: 'timeGridDay',  label: 'Day'   },
    { key: 'timeGridWeek', label: 'Week'  },
    { key: 'dayGridMonth', label: 'Month' },
  ]

  return (
    <div className="space-y-3">

      {/* Compact toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        {/* Month nav */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => view === 'dayGridMonth' ? onMonthChange(-1) : navStep(-1)}
            className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-base font-bold text-slate-800 min-w-[180px] text-center">
            {navLabel}
          </span>
          <button
            onClick={() => view === 'dayGridMonth' ? onMonthChange(1) : navStep(1)}
            className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {loading && <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin ml-1" />}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {totalMin > 0 && (
            <span className="flex items-center gap-1 text-sm font-semibold text-slate-500">
              <Clock className="w-4 h-4 text-indigo-500" />
              {fmtMin(totalMin)}
            </span>
          )}
          {/* View toggle */}
          <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white text-sm">
            {VIEWS.map((v, i) => (
              <button
                key={v.key}
                onClick={() => switchView(v.key)}
                className={`px-4 py-1.5 border-0 cursor-pointer font-semibold transition-colors
                  ${i > 0 ? 'border-l border-slate-200' : ''}
                  ${view === v.key ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50 bg-transparent'}`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap">
        {[
          { dot: 'bg-emerald-500', label: 'Present' },
          { dot: 'bg-red-400',    label: 'Absent'  },
          { dot: 'bg-indigo-500', label: 'Partial' },
          { dot: 'bg-blue-200',   label: 'Today'   },
        ].map(item => (
          <span key={item.label} className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <span className={`w-2 h-2 rounded-full ${item.dot}`} />
            {item.label}
          </span>
        ))}
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <FullCalendar
          ref={calRef}
          plugins={[dayGridPlugin, timeGridPlugin]}
          initialView="dayGridMonth"
          initialDate={month + '-01'}
          events={buildEvents(punchData, view)}
          headerToolbar={false}
          height={view === 'timeGridDay' ? 540 : view === 'timeGridWeek' ? 600 : 500}
          eventClick={info => setSelDay(info.event.extendedProps as PunchRecord)}
          datesSet={info => {
            if (info.view.type !== view) setView(info.view.type)
            setNavLabel(fmtNavLabel(info.start, info.end, info.view.type))
          }}
          slotMinTime="06:00:00"
          slotMaxTime="22:00:00"
          allDaySlot={false}
          nowIndicator
          dayHeaderFormat={view === 'timeGridWeek' ? { weekday: 'short', day: 'numeric' } : undefined}
          eventContent={arg => {
            if (view !== 'dayGridMonth') return true
            const p = arg.event.extendedProps as PunchRecord
            return (
              <div className="px-1 py-0.5 text-[11px] leading-snug">
                {p.first_in  && <div className="font-bold text-white">{p.first_in}</div>}
                {p.last_out  && <div className="text-white/80">{p.last_out}</div>}
                {!p.first_in && <div className="text-white/70 italic">Absent</div>}
              </div>
            )
          }}
        />
      </div>

      {/* Empty state */}
      {!loading && punchData.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <Calendar className="w-9 h-9 mx-auto mb-3 opacity-30" />
          <p className="text-sm text-slate-500">No records for {navLabel || month}</p>
          <p className="text-xs text-slate-400 mt-1">Use Sync Attendance on the employee list first.</p>
        </div>
      )}

      <DayModal day={selDay} onClose={() => setSelDay(null)} />
    </div>
  )
}

/* ── AnalysisTab ─────────────────────────────────────────────────────────── */
interface AnalysisTabProps { punchData: PunchRecord[] }

function AnalysisTab({ punchData }: AnalysisTabProps) {
  const present = punchData.filter(p => p.is_present).length
  const absent  = punchData.length - present
  const total   = punchData.reduce((s, p) => s + (p.total_minutes || 0), 0)
  const avg     = present ? Math.round(total / present) : 0
  const maxMin  = Math.max(...punchData.map(p => p.total_minutes || 0), 1)

  const chartData = punchData.map(p => ({
    date:  p.date.slice(5),
    hours: p.total_minutes ? +(p.total_minutes / 60).toFixed(2) : 0,
    color: p.total_minutes >= 480 ? '#22c55e' : p.total_minutes > 0 ? '#6366f1' : '#fca5a5',
  }))

  if (punchData.length === 0) return (
    <div className="text-center py-16 text-slate-400">
      <BarChart2 className="w-9 h-9 mx-auto mb-3 opacity-30" />
      <p className="text-sm">No data for this month.</p>
    </div>
  )

  const pct = punchData.length > 0 ? Math.round(present / punchData.length * 100) : 0

  return (
    <div className="space-y-4">

      {/* Compact stat row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { value: present,       label: 'Present',    sub: `${pct}%`,       icon: <CheckCircle2 className="w-4 h-4" />, accent: 'text-emerald-600', bg: 'bg-emerald-50' },
          { value: absent,        label: 'Absent',     sub: `${100 - pct}%`, icon: <XCircle className="w-4 h-4" />,      accent: 'text-red-500',    bg: 'bg-red-50'     },
          { value: fmtMin(total), label: 'Total Hours',sub: 'this month',    icon: <Clock className="w-4 h-4" />,         accent: 'text-indigo-600', bg: 'bg-indigo-50'  },
          { value: fmtMin(avg),   label: 'Avg / Day',  sub: 'working days',  icon: <TrendingUp className="w-4 h-4" />,    accent: 'text-amber-600',  bg: 'bg-amber-50'   },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-100 px-4 py-3.5 flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${s.bg} ${s.accent}`}>
              {s.icon}
            </div>
            <div className="min-w-0">
              <div className={`text-xl font-extrabold leading-none ${s.accent}`}>{s.value}</div>
              <div className="text-xs text-slate-400 font-medium mt-1">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Attendance bar */}
      <div className="bg-white rounded-xl border border-slate-100 px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-500">Attendance Rate</span>
          <span className="text-sm font-bold text-slate-700">{pct}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: pct >= 90 ? '#22c55e' : pct >= 70 ? '#6366f1' : '#f59e0b',
            }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-[10px] text-slate-300 font-medium">
          <span>0%</span><span>50%</span><span>100%</span>
        </div>
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-xl border border-slate-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate-700">Daily Hours</span>
          <div className="flex gap-3 text-xs text-slate-400">
            {([['#22c55e', '≥8h'], ['#6366f1', '<8h'], ['#fca5a5', 'Absent']] as [string,string][]).map(([bg, lbl]) => (
              <span key={lbl} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm inline-block" style={{ background: bg }} />{lbl}
              </span>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 2, right: 4, left: -16, bottom: 2 }}>
            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <RechartsTooltip
              formatter={(v: number) => [`${v}h`, 'Hours']}
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
              cursor={{ fill: 'rgba(148,163,184,.06)' }}
            />
            <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Heatmap */}
      <div className="bg-white rounded-xl border border-slate-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate-700">Heatmap</span>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Less</span>
            {['rgba(34,197,94,.1)', 'rgba(34,197,94,.35)', 'rgba(34,197,94,.6)', 'rgba(34,197,94,.85)'].map(c => (
              <span key={c} className="w-3 h-3 rounded-sm inline-block" style={{ background: c }} />
            ))}
            <span>More</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {punchData.map(p => {
            const ratio = (p.total_minutes || 0) / maxMin
            const bg    = p.is_present ? `rgba(34,197,94,${(0.1 + ratio * 0.9).toFixed(2)})` : 'rgba(239,68,68,.08)'
            const textC = p.is_present ? (ratio > 0.5 ? '#14532d' : '#166534') : '#b91c1c'
            return (
              <div
                key={p.date}
                title={`${p.date}: ${fmtMin(p.total_minutes)}`}
                className="w-12 h-12 rounded-lg flex flex-col items-center justify-center cursor-default border border-black/[.04] hover:scale-110 hover:shadow-sm transition-all"
                style={{ background: bg }}
              >
                <span className="text-xs font-bold tabular-nums" style={{ color: textC }}>{p.date.slice(8)}</span>
                <span className="text-[10px]" style={{ color: textC, opacity: 0.7 }}>
                  {p.total_minutes ? `${+(p.total_minutes / 60).toFixed(1)}h` : '–'}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Summary table */}
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <span className="text-sm font-bold text-slate-700">Monthly Summary</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                {['Date', 'First IN', 'Last OUT', 'Punches', 'Hours', 'Status'].map(h => (
                  <th key={h} className="bg-slate-50 text-slate-400 font-semibold px-4 py-2.5 text-left border-b border-slate-100 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {punchData.map((p, i) => (
                <tr key={p.date} className={`hover:bg-slate-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/30'}`}>
                  <td className="px-4 py-2.5 border-b border-slate-50 text-slate-600 font-medium whitespace-nowrap">{p.date}</td>
                  <td className="px-4 py-2.5 border-b border-slate-50 whitespace-nowrap">
                    {p.first_in
                      ? <span className="inline-flex items-center gap-1 font-bold text-emerald-600"><LogIn className="w-3 h-3" />{p.first_in}</span>
                      : <span className="text-slate-300">--</span>
                    }
                  </td>
                  <td className="px-4 py-2.5 border-b border-slate-50 whitespace-nowrap">
                    {p.last_out
                      ? <span className="inline-flex items-center gap-1 font-bold text-red-500"><LogOut className="w-3 h-3" />{p.last_out}</span>
                      : <span className="text-slate-300">--</span>
                    }
                  </td>
                  <td className="px-4 py-2.5 border-b border-slate-50 text-slate-400">{p.times.length}</td>
                  <td className="px-4 py-2.5 border-b border-slate-50 font-bold text-slate-700 tabular-nums">{fmtMin(p.total_minutes)}</td>
                  <td className="px-4 py-2.5 border-b border-slate-50">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold ${p.is_present ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                      {p.is_present ? <CheckCircle2 className="w-2.5 h-2.5" /> : <XCircle className="w-2.5 h-2.5" />}
                      {p.is_present ? 'Present' : 'Absent'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ── Root ────────────────────────────────────────────────────────────────── */
export default function EmployeeActivity() {
  const today = new Date()
  const [tab,     setTab]     = useState<'attendance' | 'analysis'>('attendance')
  const [month,   setMonth]   = useState(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`)
  const [data,    setData]    = useState<PunchRecord[]>([])
  const [loading, setLoading] = useState(false)

  const fetchData = useCallback((m: string) => {
    setLoading(true)
    fetch(`${BASE_URL}attendance/data/${EMPLOYEE_ID}?month=${m}`)
      .then(r => r.json())
      .then(d => { setData(d.punches || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { fetchData(month) }, [month, fetchData])

  const changeMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(y, m - 1 + delta, 1)
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  const initials = EMPLOYEE_NAME.trim().split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div id="employee-activity-root" className="max-w-4xl mx-auto px-4 py-5 pb-12">

      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-base font-extrabold flex-shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-800 leading-none">{EMPLOYEE_NAME}</h1>
            <p className="text-sm text-slate-400 font-medium mt-0.5">Attendance Activity</p>
          </div>
        </div>
        <a
          href={`${BASE_URL}master/jobcard_employee_view`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors no-underline border border-slate-200 rounded-lg px-3 py-1.5 hover:border-slate-300 bg-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </a>
      </div>

      {/* ── Tab bar ──────────────────────────────────────────────────── */}
      <div className="flex gap-0 border-b border-slate-200 mb-5">
        {([
          { key: 'attendance', label: 'Attendance', icon: <Calendar className="w-4 h-4" /> },
          { key: 'analysis',   label: 'Analysis',   icon: <BarChart2  className="w-4 h-4" /> },
        ] as { key: 'attendance' | 'analysis'; label: string; icon: React.ReactNode }[]).map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 -mb-px cursor-pointer border-0 bg-transparent transition-all
              ${tab === t.key
                ? 'text-indigo-600 border-indigo-600'
                : 'text-slate-400 border-transparent hover:text-slate-600 hover:border-slate-300'}`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Content ──────────────────────────────────────────────────── */}
      {tab === 'attendance'
        ? <AttendanceTab punchData={data} month={month} onMonthChange={changeMonth} loading={loading} />
        : <AnalysisTab   punchData={data} />
      }
    </div>
  )
}
