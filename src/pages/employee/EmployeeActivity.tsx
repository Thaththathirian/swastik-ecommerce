import { useState, useEffect, useRef, useCallback } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts'
import './employee.css'

/* ── ERP globals (injected by the host page) ────────────────────────────────── */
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

/* ── Types ──────────────────────────────────────────────────────────────────── */
interface PunchRecord {
  date: string
  times: string[]
  first_in: string
  last_out: string
  total_minutes: number
  is_present: boolean
}

/* ── Helpers ────────────────────────────────────────────────────────────────── */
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
          evs.push({ title: `▲ ${ts[i]}  ▼ ${ts[i + 1]}`, start: parseISO(p.date, ts[i]), end: parseISO(p.date, ts[i + 1]), backgroundColor: '#3b82f6', borderColor: '#2563eb', textColor: '#fff', extendedProps: p })
        } else if (ts[i]) {
          const [hh, mm] = ts[i].split(':').map(Number)
          const e = hh * 60 + mm + 30
          evs.push({ title: `▲ ${ts[i]}`, start: parseISO(p.date, ts[i]), end: `${p.date}T${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}:00`, backgroundColor: '#f59e0b', borderColor: '#d97706', textColor: '#fff', extendedProps: p })
        }
      }
    } else {
      evs.push({ title: p.first_in ? `▲ ${p.first_in}  ▼ ${p.last_out || '?'}` : 'Absent', start: p.date, allDay: true, backgroundColor: p.is_present ? '#22c55e' : '#ef4444', borderColor: p.is_present ? '#16a34a' : '#dc2626', textColor: '#fff', extendedProps: p })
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

/* ── StatCard ───────────────────────────────────────────────────────────────── */
interface StatCardProps { value: string | number; label: string; color: 'green' | 'blue' | 'red' | 'amber'; icon: string }

function StatCard({ value, label, color, icon }: StatCardProps) {
  const borderMap = { green: 'border-t-green-500', blue: 'border-t-blue-500', red: 'border-t-red-500', amber: 'border-t-amber-500' }
  const bgMap     = { green: 'bg-green-50 text-green-600', blue: 'bg-blue-50 text-blue-600', red: 'bg-red-50 text-red-600', amber: 'bg-amber-50 text-amber-600' }
  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex items-center gap-4 border-t-4 ${borderMap[color]}`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${bgMap[color]}`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-extrabold text-slate-900 leading-tight">{value}</div>
        <div className="text-xs text-slate-500 mt-0.5">{label}</div>
      </div>
    </div>
  )
}

/* ── DayModal ───────────────────────────────────────────────────────────────── */
interface DayModalProps { day: PunchRecord | null; onClose: () => void }

function DayModal({ day, onClose }: DayModalProps) {
  if (!day) return null
  return (
    <div className="fixed inset-0 z-[99999] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-lg">🕐</div>
            <div className="font-bold text-slate-900">{day.date}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-lg border-0 cursor-pointer text-slate-500 text-sm transition-colors">✕</button>
        </div>
        <div className="px-6 py-3 max-h-72 overflow-y-auto">
          {(day.times || []).map((t, i) => (
            <div key={i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${i % 2 === 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {i % 2 === 0 ? '▲ IN' : '▼ OUT'}
              </span>
              <span className="font-bold text-lg text-slate-800">{t}</span>
            </div>
          ))}
        </div>
        {day.total_minutes > 0 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-slate-100 bg-slate-50">
            <span className="text-xs text-slate-500">Total worked</span>
            <span className="font-extrabold text-blue-600 text-base">{fmtMin(day.total_minutes)}</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── AttendanceTab ──────────────────────────────────────────────────────────── */
interface AttendanceTabProps { punchData: PunchRecord[]; month: string; onMonthChange: (delta: number) => void; loading: boolean }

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
    { key: 'timeGridDay',  label: 'Daily'   },
    { key: 'timeGridWeek', label: 'Weekly'  },
    { key: 'dayGridMonth', label: 'Monthly' },
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => view === 'dayGridMonth' ? onMonthChange(-1) : navStep(-1)}
            className="w-9 h-9 border border-slate-200 rounded-xl bg-white cursor-pointer text-slate-500 shadow-sm flex items-center justify-center text-lg hover:bg-slate-50 transition-colors font-bold"
          >‹</button>
          <span className="font-bold text-lg text-slate-900 min-w-[200px] text-center">{navLabel}</span>
          <button
            onClick={() => view === 'dayGridMonth' ? onMonthChange(1) : navStep(1)}
            className="w-9 h-9 border border-slate-200 rounded-xl bg-white cursor-pointer text-slate-500 shadow-sm flex items-center justify-center text-lg hover:bg-slate-50 transition-colors font-bold"
          >›</button>
          {loading && <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Loading…</span>}
        </div>
        <div className="flex items-center gap-2.5">
          {totalMin > 0 && (
            <span className="text-sm font-bold text-slate-600 bg-slate-100 px-4 py-1.5 rounded-full">{fmtMin(totalMin)} total</span>
          )}
          <div className="flex border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
            {VIEWS.map((v, i) => (
              <button
                key={v.key}
                onClick={() => switchView(v.key)}
                className={`px-4 py-2 border-0 cursor-pointer text-sm font-semibold transition-colors
                  ${i > 0 ? 'border-l border-slate-200' : ''}
                  ${view === v.key ? 'bg-blue-600 text-white' : 'bg-transparent text-slate-500 hover:bg-slate-50'}`}
              >{v.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <FullCalendar
          ref={calRef}
          plugins={[dayGridPlugin, timeGridPlugin]}
          initialView="dayGridMonth"
          initialDate={month + '-01'}
          events={buildEvents(punchData, view)}
          headerToolbar={false}
          height={view === 'timeGridDay' ? 580 : view === 'timeGridWeek' ? 650 : 530}
          eventClick={info => setSelDay(info.event.extendedProps as PunchRecord)}
          datesSet={info => {
            if (info.view.type !== view) setView(info.view.type)
            setNavLabel(fmtNavLabel(info.start, info.end, info.view.type))
          }}
          slotMinTime="06:00:00"
          slotMaxTime="22:00:00"
          allDaySlot={false}
          nowIndicator={true}
          dayHeaderFormat={view === 'timeGridWeek' ? { weekday: 'short', day: 'numeric' } : undefined}
          eventContent={arg => {
            if (view !== 'dayGridMonth') return true
            const p = arg.event.extendedProps as PunchRecord
            return (
              <div className="flex flex-col gap-0.5 px-1 py-0.5 text-[11px] leading-snug">
                {p.first_in  && <span className="font-bold text-white">▲ {p.first_in}</span>}
                {p.last_out  && <span className="text-white/85">▼ {p.last_out}</span>}
                {!p.first_in && <span className="text-white/75 italic">Absent</span>}
              </div>
            )
          }}
        />
      </div>

      {/* Empty state */}
      {!loading && punchData.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-4">📅</div>
          <p className="text-base text-slate-500 mb-1">No attendance data for {navLabel || month}</p>
          <p className="text-sm">Use <strong className="text-slate-600">Sync Attendance</strong> on the employee list first.</p>
        </div>
      )}

      <DayModal day={selDay} onClose={() => setSelDay(null)} />
    </div>
  )
}

/* ── AnalysisTab ────────────────────────────────────────────────────────────── */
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
    color: p.total_minutes >= 480 ? 'rgba(34,197,94,.85)'
         : p.total_minutes  > 0   ? 'rgba(59,130,246,.85)'
         :                          'rgba(239,68,68,.3)',
  }))

  if (punchData.length === 0) return (
    <div className="text-center py-16 text-slate-400">
      <div className="text-5xl mb-4">📊</div>
      <p className="text-base text-slate-500">No data available for this month.</p>
    </div>
  )

  return (
    <div className="flex flex-col gap-5">

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard value={present}       label="Days Present"    color="green" icon="✅" />
        <StatCard value={absent}        label="Days Absent"     color="red"   icon="❌" />
        <StatCard value={fmtMin(total)} label="Total Hours"     color="blue"  icon="⏱️" />
        <StatCard value={fmtMin(avg)}   label="Avg Hours / Day" color="amber" icon="📈" />
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <h3 className="text-sm font-bold text-slate-900 m-0">Daily Hours Worked</h3>
          <div className="flex gap-4 text-xs text-slate-500">
            {([['rgba(34,197,94,.85)', '≥8h full'], ['rgba(59,130,246,.85)', '<8h partial'], ['rgba(239,68,68,.3)', 'absent']] as [string, string][]).map(([bg, lbl]) => (
              <span key={lbl} className="flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: bg }} />{lbl}
              </span>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} label={{ value: 'Hours', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#94a3b8' } }} />
            <RechartsTooltip
              formatter={(v: number) => [`${v}h`, 'Hours']}
              contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }}
            />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Heatmap */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-5 m-0">Attendance Heatmap</h3>
        <div className="flex flex-wrap gap-2">
          {punchData.map(p => {
            const ratio = (p.total_minutes || 0) / maxMin
            const bg    = p.is_present ? `rgba(34,197,94,${(0.15 + ratio * 0.85).toFixed(2)})` : 'rgba(239,68,68,.1)'
            const textC = p.is_present ? (ratio > 0.5 ? '#14532d' : '#166534') : '#991b1b'
            return (
              <div
                key={p.date}
                title={`${p.date}: ${fmtMin(p.total_minutes)}`}
                className="w-14 h-14 rounded-xl flex flex-col items-center justify-center cursor-default border border-black/5 transition-transform hover:scale-110"
                style={{ background: bg }}
              >
                <span className="text-sm font-bold" style={{ color: textC }}>{p.date.slice(8)}</span>
                <span className="text-[10px]" style={{ color: textC, opacity: 0.8 }}>
                  {p.total_minutes ? `${+(p.total_minutes / 60).toFixed(1)}h` : '–'}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Summary table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-x-auto">
        <h3 className="text-sm font-bold text-slate-900 mb-5 m-0">Monthly Summary</h3>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {['Date', 'First IN', 'Last OUT', 'Punches', 'Hours', 'Status'].map(h => (
                <th key={h} className="bg-slate-50 text-slate-500 font-semibold px-4 py-2.5 text-left border-b border-slate-200 text-[11px] uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {punchData.map((p, i) => (
              <tr key={p.date} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                <td className="px-4 py-2.5 border-b border-slate-100 text-slate-700">{p.date}</td>
                <td className="px-4 py-2.5 border-b border-slate-100 font-bold text-green-700">{p.first_in || '--'}</td>
                <td className="px-4 py-2.5 border-b border-slate-100 font-bold text-red-600">{p.last_out || '--'}</td>
                <td className="px-4 py-2.5 border-b border-slate-100 text-slate-500">{p.times.length}</td>
                <td className="px-4 py-2.5 border-b border-slate-100 font-semibold text-slate-800">{fmtMin(p.total_minutes)}</td>
                <td className="px-4 py-2.5 border-b border-slate-100">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${p.is_present ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.is_present ? 'Present' : 'Absent'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ── Root ───────────────────────────────────────────────────────────────────── */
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
    <div id="employee-activity-root" className="max-w-5xl mx-auto px-4 py-6 pb-12">

      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-extrabold flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', boxShadow: '0 4px 14px rgba(102,126,234,.4)' }}
          >
            {initials}
          </div>
          <div>
            <div className="text-xl font-extrabold text-slate-900">{EMPLOYEE_NAME}</div>
            <div className="text-xs text-slate-500 mt-0.5">Attendance Activity</div>
          </div>
        </div>
        <a
          href={`${BASE_URL}master/jobcard_employee_view`}
          className="text-sm font-semibold text-blue-600 no-underline border border-blue-200 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors flex items-center gap-1.5"
        >
          ← Back to Employees
        </a>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b-2 border-slate-200 mb-6">
        {([
          { key: 'attendance', label: 'Attendance', icon: '📅' },
          { key: 'analysis',   label: 'Analysis',   icon: '📊' },
        ] as { key: 'attendance' | 'analysis'; label: string; icon: string }[]).map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-2.5 border-0 border-b-2 cursor-pointer text-sm transition-all -mb-0.5 bg-transparent
              ${tab === t.key
                ? 'text-blue-600 border-blue-600 font-bold'
                : 'text-slate-500 border-transparent font-medium hover:text-slate-700'}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'attendance'
        ? <AttendanceTab punchData={data} month={month} onMonthChange={changeMonth} loading={loading} />
        : <AnalysisTab   punchData={data} />
      }
    </div>
  )
}
