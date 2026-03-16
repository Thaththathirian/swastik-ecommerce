import { useState, useEffect, useRef, useCallback } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip,
  Cell,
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

/* ── Theme ───────────────────────────────────────────────────────────────── */
const THEME = {
  primary:   '#ff4a00',
  primaryDk: '#cc3b00',
  primaryMd: '#ff6a30',
  primaryBg: '#fff4f0',
  primarySm: '#fff0eb',
}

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
          evs.push({ title: `${ts[i]} – ${ts[i + 1]}`, start: parseISO(p.date, ts[i]), end: parseISO(p.date, ts[i + 1]), backgroundColor: THEME.primaryMd, borderColor: THEME.primary, textColor: '#fff', extendedProps: p })
        } else if (ts[i]) {
          const [hh, mm] = ts[i].split(':').map(Number)
          const e = hh * 60 + mm + 30
          evs.push({ title: ts[i], start: parseISO(p.date, ts[i]), end: `${p.date}T${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}:00`, backgroundColor: '#f59e0b', borderColor: '#d97706', textColor: '#fff', extendedProps: p })
        }
      }
    } else {
      const isPartial = p.is_present && (!p.last_out || p.times.length % 2 !== 0)
      const statusClass = !p.is_present ? 'erp-absent' : isPartial ? 'erp-partial' : 'erp-present'
      evs.push({
        title: p.first_in ? `${p.first_in}${p.last_out ? ` – ${p.last_out}` : ''}` : 'Absent',
        start: p.date, allDay: true,
        textColor: '#fff',
        classNames: [statusClass],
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
            <span className="text-base font-extrabold tabular-nums" style={{ color: THEME.primary }}>{fmtMin(day.total_minutes)}</span>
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
  const [view,        setView]       = useState('dayGridMonth')
  const [selDay,      setSelDay]     = useState<PunchRecord | null>(null)
  const [navLabel,    setNavLabel]   = useState('')
  const [showPicker,  setShowPicker] = useState(false)
  const [pickerYear,  setPickerYear] = useState(parseInt(month.split('-')[0]))

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  useEffect(() => {
    const handler = () => setShowPicker(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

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
          <div className="relative">
            <button
              onClick={e => { e.stopPropagation(); setPickerYear(parseInt(month.split('-')[0])); setShowPicker(v => !v) }}
              className="text-base font-bold text-slate-800 min-w-[180px] text-center bg-transparent border-0 cursor-pointer hover:underline decoration-dotted underline-offset-2"
              style={{ color: showPicker ? THEME.primary : undefined }}
            >
              {navLabel}
            </button>

            {showPicker && (
              <div onClick={e => e.stopPropagation()} className="absolute left-1/2 z-50 bg-white border border-slate-200 rounded-xl shadow-xl p-3 w-52" style={{ transform: 'translateX(-50%)', top: '2rem' }}>
                <div className="flex items-center justify-between mb-2 px-1">
                  <button onClick={() => setPickerYear(y => y - 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                  <span className="text-sm font-bold text-slate-700">{pickerYear}</span>
                  <button onClick={() => setPickerYear(y => y + 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {MONTH_NAMES.map((mn, i) => {
                    const isActive = pickerYear === parseInt(month.split('-')[0]) && i === parseInt(month.split('-')[1]) - 1
                    return (
                      <button
                        key={mn}
                        onClick={() => {
                          const [cy, cm] = month.split('-').map(Number)
                          onMonthChange((pickerYear - cy) * 12 + (i + 1 - cm))
                          setShowPicker(false)
                        }}
                        className="text-xs font-semibold py-1.5 rounded-lg border-0 cursor-pointer transition-colors"
                        style={isActive ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                        onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                        onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                      >{mn}</button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => view === 'dayGridMonth' ? onMonthChange(1) : navStep(1)}
            className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" style={{ color: THEME.primary }} />}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {totalMin > 0 && (
            <span className="flex items-center gap-1 text-sm font-semibold text-slate-500">
              <Clock className="w-4 h-4" style={{ color: THEME.primary }} />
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
                  ${i > 0 ? 'border-l border-slate-200' : ''}`}
                style={view === v.key
                  ? { backgroundColor: THEME.primary, color: '#fff' }
                  : { backgroundColor: 'transparent', color: '#64748b' }}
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
          { color: '#22c55e', label: 'Present' },
          { color: '#ef4444', label: 'Absent'  },
          { color: '#f59e0b', label: 'Partial' },
        ].map(item => (
          <span key={item.label} className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: item.color }} />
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
          fixedWeekCount={false}
          height={view === 'timeGridDay' ? 540 : view === 'timeGridWeek' ? 600 : 'auto'}
          dayCellContent={arg => (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', padding: '2px 4px' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: arg.isToday ? THEME.primary : undefined }}>{arg.dayNumberText}</span>
              {arg.isToday && (
                <span style={{ fontSize: 9, fontWeight: 700, color: '#fff', background: THEME.primary, borderRadius: 3, padding: '1px 4px', marginTop: 2, letterSpacing: '0.04em' }}>TODAY</span>
              )}
            </div>
          )}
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
              <div style={{ padding: '2px 4px', fontSize: 11, lineHeight: 1.4 }}>
                {p.first_in  && <div style={{ color: '#fff', fontWeight: 700 }}>{p.first_in}</div>}
                {p.last_out  && <div style={{ color: 'rgba(255,255,255,0.9)' }}>{p.last_out}</div>}
                {p.first_in && !p.last_out && <div style={{ color: 'rgba(255,255,255,0.75)', fontStyle: 'italic' }}>no out</div>}
                {!p.first_in && <div style={{ color: 'rgba(255,255,255,0.85)', fontStyle: 'italic' }}>Absent</div>}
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
interface AnalysisTabProps {
  punchData: PunchRecord[]
  month: string
  onMonthChange: (delta: number) => void
  loading: boolean
}

function AnalysisTab({ punchData, month, onMonthChange, loading }: AnalysisTabProps) {
  const [showPicker,   setShowPicker]   = useState(false)
  const [pickerYear,   setPickerYear]   = useState(parseInt(month.split('-')[0]))
  const [chartView,    setChartView]    = useState<'month' | 'week' | 'day'>('month')
  const [navDate,      setNavDate]      = useState(month + '-01')   // week / day
  const [chartYear,    setChartYear]    = useState(parseInt(month.split('-')[0]))  // month (yearly) view
  const [yearlyData,   setYearlyData]   = useState<{ date: string; hours: number; color: string }[]>([])
  const [yearLoading,  setYearLoading]  = useState(false)

  useEffect(() => { setNavDate(month + '-01') }, [month])

  // fetch all 12 months when month-view (year overview) is active
  useEffect(() => {
    if (chartView !== 'month') return
    setYearLoading(true)
    const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const m = `${chartYear}-${String(i + 1).padStart(2, '0')}`
        return fetch(`${BASE_URL}attendance/data/${EMPLOYEE_ID}?month=${m}`)
          .then(r => r.json())
          .then((d: { punches?: PunchRecord[] }) => {
            const punches = d.punches || []
            const totalMin = punches.reduce((s, p) => s + (p.total_minutes || 0), 0)
            const workDays = punches.filter(p => p.is_present).length
            return {
              date:  MONTH_SHORT[i],
              hours: +(totalMin / 60).toFixed(1),
              color: workDays === 0 ? '#fca5a5'
                   : totalMin >= workDays * 480 ? '#22c55e'
                   : THEME.primaryMd,
            }
          })
          .catch(() => ({ date: MONTH_SHORT[i], hours: 0, color: '#e2e8f0' }))
      })
    ).then(rows => { setYearlyData(rows); setYearLoading(false) })
  }, [chartView, chartYear])

  useEffect(() => {
    const handler = () => setShowPicker(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  const present = punchData.filter(p => p.is_present).length
  const absent  = punchData.length - present
  const total   = punchData.reduce((s, p) => s + (p.total_minutes || 0), 0)
  const avg     = present ? Math.round(total / present) : 0
  const maxMin  = Math.max(...punchData.map(p => p.total_minutes || 0), 1)

  const todayDate = new Date()
  const punchMap  = Object.fromEntries(punchData.map(p => [p.date, p]))

  // ── helpers ────────────────────────────────────────────────────────────────
  const barColor = (p: PunchRecord | undefined, future = false) => {
    if (future) return '#e2e8f0'
    if (!p) return '#fca5a5'
    return p.total_minutes >= 480 ? '#22c55e' : p.total_minutes > 0 ? THEME.primaryMd : '#fca5a5'
  }

  const addDays = (dateStr: string, n: number) => {
    const d = new Date(dateStr); d.setDate(d.getDate() + n)
    return d.toISOString().slice(0, 10)
  }

  const mondayOf = (dateStr: string) => {
    const d = new Date(dateStr), dow = d.getDay()
    d.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1))
    return d.toISOString().slice(0, 10)
  }

  // ── chart data per view ────────────────────────────────────────────────────
  let chartData: { date: string; hours: number; color: string }[] = []
  let chartBarWidth = 50

  if (chartView === 'month') {
    chartData    = yearlyData
    chartBarWidth = 52

  } else if (chartView === 'week') {
    const mon = mondayOf(navDate)
    chartData = Array.from({ length: 7 }, (_, i) => {
      const dateStr = addDays(mon, i)
      const p       = punchMap[dateStr]
      const future  = new Date(dateStr) > todayDate
      const label   = new Date(dateStr).toLocaleDateString('en', { weekday: 'short' }) + ' ' + dateStr.slice(8)
      return { date: label, hours: future ? 0 : (p ? +(p.total_minutes / 60).toFixed(2) : 0), color: barColor(p, future) }
    })
    chartBarWidth = 70

  } else {
    // day view — each punch session as one bar
    const p = punchMap[navDate]
    if (p) {
      const times = p.times || []
      for (let i = 0; i < times.length; i += 2) {
        const t1 = times[i], t2 = times[i + 1]
        if (t1 && t2) {
          const [h1, m1] = t1.split(':').map(Number)
          const [h2, m2] = t2.split(':').map(Number)
          chartData.push({ date: `${t1}–${t2}`, hours: +((h2 * 60 + m2 - h1 * 60 - m1) / 60).toFixed(2), color: '#22c55e' })
        } else if (t1) {
          chartData.push({ date: `${t1}–?`, hours: 0, color: '#fca5a5' })
        }
      }
    }
    if (chartData.length === 0) chartData = [{ date: 'No records', hours: 0, color: '#e2e8f0' }]
    chartBarWidth = 90
  }

  const chartMinWidth = Math.max(chartData.length * chartBarWidth + 60, 300)

  // ── unified top nav label ──────────────────────────────────────────────────
  const topNavLabel = chartView === 'month'
    ? String(chartYear)
    : chartView === 'week'
      ? (() => {
          const mon = mondayOf(navDate), sun = addDays(mon, 6)
          return `${new Date(mon).toLocaleDateString('default',{month:'short',day:'numeric'})} – ${new Date(sun).toLocaleDateString('default',{month:'short',day:'numeric',year:'numeric'})}`
        })()
      : new Date(navDate).toLocaleDateString('default', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

  const stepNav = (dir: 1 | -1) => {
    if (chartView === 'month') {
      setChartYear(y => y + dir)
    } else if (chartView === 'week') {
      const newMon = addDays(mondayOf(navDate), dir * 7)
      setNavDate(newMon)
      // if new week is in a different month, update the loaded data
      const newMonth = newMon.slice(0, 7)
      if (newMonth !== month) {
        const [cy, cm] = month.split('-').map(Number)
        const [ny, nm] = newMonth.split('-').map(Number)
        onMonthChange((ny - cy) * 12 + (nm - cm))
      }
    } else {
      const newDay = addDays(navDate, dir)
      setNavDate(newDay)
      const newMonth = newDay.slice(0, 7)
      if (newMonth !== month) {
        const [cy, cm] = month.split('-').map(Number)
        const [ny, nm] = newMonth.split('-').map(Number)
        onMonthChange((ny - cy) * 12 + (nm - cm))
      }
    }
  }

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const curMonthIdx = parseInt(month.split('-')[1]) - 1

  const jumpTo = (y: number, m: number) => {
    const [cy, cm] = month.split('-').map(Number)
    onMonthChange((y - cy) * 12 + (m + 1 - cm))
    setShowPicker(false)
  }

  const TopNav = () => (
    <div className="flex items-center gap-1.5 mb-4">
      <button onClick={() => stepNav(-1)} className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer">
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="relative">
        <button
          onClick={e => {
            e.stopPropagation()
            if (chartView === 'month') return   // year nav has no picker
            setPickerYear(parseInt(month.split('-')[0]))
            setShowPicker(v => !v)
          }}
          className="text-base font-bold text-slate-800 min-w-[200px] text-center bg-transparent border-0 cursor-pointer hover:underline decoration-dotted underline-offset-2"
          style={{ color: showPicker ? THEME.primary : undefined }}
        >
          {topNavLabel}
        </button>

        {showPicker && chartView !== 'month' && (
          <div onClick={e => e.stopPropagation()} className="absolute left-1/2 z-50 bg-white border border-slate-200 rounded-xl shadow-xl p-3 w-52" style={{ transform: 'translateX(-50%)', top: '2rem' }}>
            <div className="flex items-center justify-between mb-2 px-1">
              <button onClick={() => setPickerYear(y => y - 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
              <span className="text-sm font-bold text-slate-700">{pickerYear}</span>
              <button onClick={() => setPickerYear(y => y + 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {MONTH_NAMES.map((mn, i) => {
                const isActive = pickerYear === parseInt(month.split('-')[0]) && i === curMonthIdx
                return (
                  <button key={mn} onClick={() => jumpTo(pickerYear, i)}
                    className="text-xs font-semibold py-1.5 rounded-lg border-0 cursor-pointer transition-colors"
                    style={isActive ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                  >{mn}</button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <button onClick={() => stepNav(1)} className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer">
        <ChevronRight className="w-4 h-4" />
      </button>
      {(loading || yearLoading) && <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" style={{ color: THEME.primary }} />}
    </div>
  )

  if (punchData.length === 0) return (
    <div>
      <TopNav />
      <div className="text-center py-16 text-slate-400">
        <BarChart2 className="w-9 h-9 mx-auto mb-3 opacity-30" />
        <p className="text-sm">No data for {topNavLabel}.</p>
      </div>
    </div>
  )

  const pct = punchData.length > 0 ? Math.round(present / punchData.length * 100) : 0

  return (
    <div className="space-y-4">
      <TopNav />

      {/* Compact stat row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { value: present,       label: 'Present',    sub: `${pct}%`,       icon: <CheckCircle2 className="w-4 h-4" />, accent: 'text-emerald-600', bg: 'bg-emerald-50', style: undefined },
          { value: absent,        label: 'Absent',     sub: `${100 - pct}%`, icon: <XCircle className="w-4 h-4" />,      accent: 'text-red-500',    bg: 'bg-red-50',     style: undefined },
          { value: fmtMin(total), label: 'Total Hours',sub: 'this month',    icon: <Clock className="w-4 h-4" />,         accent: '',                bg: '',              style: { color: THEME.primary, bgColor: THEME.primaryBg } },
          { value: fmtMin(avg),   label: 'Avg / Day',  sub: 'working days',  icon: <TrendingUp className="w-4 h-4" />,    accent: 'text-amber-600',  bg: 'bg-amber-50',   style: undefined },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-100 px-4 py-3.5 flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${s.style ? '' : `${s.bg} ${s.accent}`}`}
              style={s.style ? { backgroundColor: s.style.bgColor, color: s.style.color } : undefined}
            >
              {s.icon}
            </div>
            <div className="min-w-0">
              <div
                className={`text-xl font-extrabold leading-none ${s.style ? '' : s.accent}`}
                style={s.style ? { color: s.style.color } : undefined}
              >{s.value}</div>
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
              background: pct >= 90 ? '#22c55e' : pct >= 70 ? THEME.primaryMd : '#f59e0b',
            }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-[10px] text-slate-300 font-medium">
          <span>0%</span><span>50%</span><span>100%</span>
        </div>
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-xl border border-slate-100 p-5">

        {/* Header row: title + view toggle */}
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <span className="text-sm font-bold text-slate-700">Hours</span>
          <div className="flex items-center gap-2">
            {/* Legend */}
            <div className="flex gap-2 text-xs text-slate-400 mr-2">
              {([['#22c55e', '≥8h'], [THEME.primaryMd, '<8h'], ['#fca5a5', 'Absent']] as [string,string][]).map(([bg, lbl]) => (
                <span key={lbl} className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm inline-block" style={{ background: bg }} />{lbl}
                </span>
              ))}
            </div>
            {/* Day / Week / Month toggle */}
            <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs">
              {(['day','week','month'] as const).map((v, i) => (
                <button
                  key={v}
                  onClick={() => setChartView(v)}
                  className={`px-3 py-1 border-0 cursor-pointer font-semibold capitalize transition-colors ${i > 0 ? 'border-l border-slate-200' : ''}`}
                  style={chartView === v ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#64748b' }}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>


        {/* Scrollable chart */}
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: chartMinWidth }}>
            <BarChart width={chartMinWidth} height={220} data={chartData} margin={{ top: 2, right: 8, left: -16, bottom: chartView === 'week' ? 10 : 2 }}>
              <XAxis
                dataKey="date"
                tick={{ fontSize: chartView === 'week' ? 10 : 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
                interval={0}
              />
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
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="bg-white rounded-xl border border-slate-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate-700">Heatmap</span>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Less</span>
            {['rgba(255,74,0,.1)', 'rgba(255,74,0,.35)', 'rgba(255,74,0,.6)', 'rgba(255,74,0,.85)'].map(c => (
              <span key={c} className="w-3 h-3 rounded-sm inline-block" style={{ background: c }} />
            ))}
            <span>More</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {punchData.map(p => {
            const ratio = (p.total_minutes || 0) / maxMin
            const bg    = p.is_present ? `rgba(255,74,0,${(0.1 + ratio * 0.9).toFixed(2)})` : 'rgba(239,68,68,.08)'
            const textC = p.is_present ? (ratio > 0.5 ? '#7a1e00' : '#b33300') : '#b91c1c'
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
    <div id="employee-activity-root" className="max-w-4xl mx-auto px-4 py-2 pb-8">

      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center text-base font-extrabold flex-shrink-0"
            style={{ backgroundColor: THEME.primaryBg, color: THEME.primary }}
          >
            {initials}
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-800 leading-none">{EMPLOYEE_NAME}</h1>
            <p className="text-sm text-slate-400 font-medium mt-0.5">Attendance Activity</p>
          </div>
        </div>
        <a
          href={`${BASE_URL}master/jobcard_employee_view`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors no-underline rounded-lg px-3 py-1.5 bg-white"
          style={{ border: `1px solid #e2e8f0` }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = THEME.primary)}
          onMouseLeave={e => (e.currentTarget.style.borderColor = '#e2e8f0')}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </a>
      </div>

      {/* ── Tab bar ──────────────────────────────────────────────────── */}
      <div className="flex gap-0 border-b border-slate-200 mb-3">
        {([
          { key: 'attendance', label: 'Attendance', icon: <Calendar className="w-4 h-4" /> },
          { key: 'analysis',   label: 'Analysis',   icon: <BarChart2  className="w-4 h-4" /> },
        ] as { key: 'attendance' | 'analysis'; label: string; icon: React.ReactNode }[]).map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 -mb-px cursor-pointer border-0 bg-transparent transition-all"
            style={tab === t.key
              ? { color: THEME.primary, borderBottomColor: THEME.primary }
              : { color: '#94a3b8', borderBottomColor: 'transparent' }}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Content ──────────────────────────────────────────────────── */}
      {tab === 'attendance'
        ? <AttendanceTab punchData={data} month={month} onMonthChange={changeMonth} loading={loading} />
        : <AnalysisTab   punchData={data} month={month} onMonthChange={changeMonth} loading={loading} />
      }
    </div>
  )
}
