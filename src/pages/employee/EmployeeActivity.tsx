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

/* ── localStorage helpers ────────────────────────────────────────────────── */
const lsKey = (k: string) => `erp_emp_${EMPLOYEE_ID}_${k}`
const lsGet = (k: string, fallback: string) => { try { return localStorage.getItem(lsKey(k)) || fallback } catch (_) { return fallback } }
const lsSet = (k: string, v: string)        => { try { localStorage.setItem(lsKey(k), v) } catch (_) { /* ignore */ } }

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

// Date format converters (internal = YYYY-MM-DD, API = DD-MM-YYYY / MM-YYYY)
const toMMYYYY    = (yyyymm: string)    => yyyymm.split('-').reverse().join('-')         // YYYY-MM  → MM-YYYY
const toDDMMYYYY  = (yyyymmdd: string)  => yyyymmdd.split('-').reverse().join('-')       // YYYY-MM-DD → DD-MM-YYYY
const fromDDMMYYYY = (s: string): string => { const [d, m, y] = s.split('-'); return y ? `${y}-${m}-${d}` : s }

// Timezone-safe helpers: always work in LOCAL date, never call toISOString()
const localISO  = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parseDate = (s: string): Date => new Date(s + 'T00:00:00')  // force local time parse

// Shared week helpers
function weeksInMonth(year: number, mIdx: number): { start: Date; end: Date }[] {
  const weeks: { start: Date; end: Date }[] = []
  const lastDay = new Date(year, mIdx + 1, 0)
  const cur = new Date(year, mIdx, 1)
  const dow = cur.getDay(); cur.setDate(cur.getDate() - (dow === 0 ? 6 : dow - 1))
  while (cur <= lastDay) {
    const s = new Date(cur), e = new Date(cur); e.setDate(e.getDate() + 6)
    weeks.push({ start: s, end: e }); cur.setDate(cur.getDate() + 7)
  }
  return weeks
}

function weekInfoFromMonday(mondayISO: string): { monthStr: string; weekNum: number } {
  const d = parseDate(mondayISO)
  for (let offset = 0; offset <= 1; offset++) {
    const mo = (d.getMonth() - offset + 12) % 12
    const y  = offset > 0 && d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear()
    const idx = weeksInMonth(y, mo).findIndex(w => localISO(w.start) === mondayISO)
    if (idx >= 0) return { monthStr: `${String(mo + 1).padStart(2, '0')}-${y}`, weekNum: idx + 1 }
  }
  return { monthStr: `${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`, weekNum: 1 }
}

function normalizeRecord(p: PunchRecord): PunchRecord {
  return { ...p, date: fromDDMMYYYY(p.date) }
}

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
  const [view,        setView]       = useState(() => lsGet('att_view', 'dayGridMonth'))
  const [selDay,      setSelDay]     = useState<PunchRecord | null>(null)
  const [navLabel,    setNavLabel]   = useState('')
  const [weekStart,   setWeekStart]  = useState(() => lsGet('att_weekstart', ''))
  const [dayDate,     setDayDate]    = useState(() => lsGet('att_daydate', localISO(new Date())))
  const [showPicker,  setShowPicker] = useState(false)
  const [pickerYear,  setPickerYear] = useState(parseInt(month.split('-')[0]))
  const [pickerStep,  setPickerStep] = useState<'year-sel' | 'month' | 'week' | 'day'>('month')
  const [pickerMon,   setPickerMon]  = useState(0)   // 0-indexed, used in step 2

  // Range view states
  const [rangeFrom,    setRangeFrom]    = useState(() => lsGet('att_range_from', ''))
  const [rangeTo,      setRangeTo]      = useState(() => lsGet('att_range_to', ''))
  const [rangeData,    setRangeData]    = useState<PunchRecord[]>([])
  const [rangeLoading, setRangeLoading] = useState(false)
  const rangeFetchId = useRef(0)

  // Day view states
  const [dayPunch,   setDayPunch]   = useState<PunchRecord | null>(null)
  const [dayLoading, setDayLoading] = useState(false)
  const dayFetchId = useRef(0)

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  useEffect(() => {
    const handler = () => { setShowPicker(false); setPickerStep('month') }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  const totalMin = (() => {
    if (view === 'timeGridWeek' && weekStart) {
      const weekDates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart + 'T00:00:00'); d.setDate(d.getDate() + i); return localISO(d)
      })
      return punchData.filter(p => weekDates.includes(p.date)).reduce((s, p) => s + (p.total_minutes || 0), 0)
    }
    return punchData.reduce((s, p) => s + (p.total_minutes || 0), 0)
  })()

  // Only jump to month-01 if the calendar isn't already showing that month
  useEffect(() => {
    const api = calRef.current?.getApi()
    if (!api) return
    const cur = api.getDate()
    const curMonth = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}`
    if (curMonth !== month) api.gotoDate(month + '-01')
  }, [month])

  // ── helpers ──────────────────────────────────────────────────────────────
  const toISO = localISO

  const getDaysInMonth    = (y: number, m: number) => new Date(y, m + 1, 0).getDate()
  const getFirstDayOffset = (y: number, m: number) => { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1 }

  const navigateTo = (iso: string, calView: string) => {
    const api = calRef.current?.getApi()
    if (!api) return
    api.changeView(calView)
    api.gotoDate(iso)
    setView(calView)
    if (calView === 'timeGridDay') { setDayDate(iso); lsSet('att_daydate', iso) }
    const newMonth = iso.slice(0, 7)
    if (newMonth !== month) {
      const [cy, cm] = month.split('-').map(Number)
      const [ny, nm] = newMonth.split('-').map(Number)
      onMonthChange((ny - cy) * 12 + (nm - cm))
    }
    setShowPicker(false)
    setPickerStep('month')
  }

  const fetchRange = (from = rangeFrom, to = rangeTo) => {
    if (!from || !to || from > to) return
    setRangeLoading(true)
    const id = ++rangeFetchId.current
    fetch(`${BASE_URL}attendance/data/${EMPLOYEE_ID}?from=${toDDMMYYYY(from)}&to=${toDDMMYYYY(to)}`)
      .then(r => r.json())
      .then((d: { punches?: PunchRecord[] }) => {
        if (id !== rangeFetchId.current) return
        const all = (d.punches || []).map(normalizeRecord).sort((a, b) => a.date.localeCompare(b.date))
        setRangeData(all)
        setRangeLoading(false)
      })
      .catch(() => { if (id === rangeFetchId.current) setRangeLoading(false) })
  }

  // Auto-restore range data on mount if dates were persisted
  useEffect(() => {
    const from = lsGet('att_range_from', '')
    const to   = lsGet('att_range_to', '')
    if (from && to && from <= to) fetchRange(from, to)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchDay = (date: string) => {
    if (!date) return
    setDayLoading(true)
    const id = ++dayFetchId.current
    fetch(`${BASE_URL}attendance/data/${EMPLOYEE_ID}?date=${toDDMMYYYY(date)}`)
      .then(r => r.json())
      .then((d: { punches?: PunchRecord[] }) => {
        if (id !== dayFetchId.current) return
        const rec = (d.punches || []).map(normalizeRecord)[0] || null
        setDayPunch(rec)
        setDayLoading(false)
      })
      .catch(() => { if (id === dayFetchId.current) setDayLoading(false) })
  }

  useEffect(() => {
    if (view === 'timeGridDay' && dayDate) fetchDay(dayDate)
  }, [view, dayDate])

  // Auto-refresh day data every hour when in Day view
  useEffect(() => {
    if (view !== 'timeGridDay' || !dayDate) return
    const id = setInterval(() => fetchDay(dayDate), 60 * 60 * 1000)
    return () => clearInterval(id)
  }, [view, dayDate])

  const navStep = (delta: number) => {
    if (view === 'range') return
    const api = calRef.current?.getApi()
    if (!api) return
    if (delta > 0) api.next(); else api.prev()

    if (view === 'timeGridWeek') {
      const cur = api.getDate()
      const dow = cur.getDay()
      const sunday = new Date(cur)
      sunday.setDate(sunday.getDate() - dow + delta * 7)
      const ws = localISO(sunday)
      setWeekStart(ws)
      lsSet('att_weekstart', ws)
      // Sync month if week crossed a month boundary
      const newMonth = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}`
      if (newMonth !== month) {
        const [cy, cm] = month.split('-').map(Number)
        const [ny, nm] = newMonth.split('-').map(Number)
        onMonthChange((ny - cy) * 12 + (nm - cm))
      }
    }

    if (view === 'timeGridDay') {
      const cur = api.getDate()
      const dd = localISO(cur)
      setDayDate(dd)
      lsSet('att_daydate', dd)
      const newMonth = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}`
      if (newMonth !== month) {
        const [cy, cm] = month.split('-').map(Number)
        const [ny, nm] = newMonth.split('-').map(Number)
        onMonthChange((ny - cy) * 12 + (nm - cm))
      }
    }
  }

  const switchView = (v: string) => {
    setView(v)
    lsSet('att_view', v)
    if (v !== 'range') {
      const api = calRef.current?.getApi()
      if (api) {
        api.changeView(v)
        if (v === 'timeGridWeek') {
          const cur = api.getDate()
          const dow = cur.getDay()
          const sunday = new Date(cur)
          sunday.setDate(sunday.getDate() - dow)
          const ws = localISO(sunday)
          setWeekStart(ws)
          lsSet('att_weekstart', ws)
          const newMonth = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}`
          if (newMonth !== month) {
            const [cy, cm] = month.split('-').map(Number)
            const [ny, nm] = newMonth.split('-').map(Number)
            onMonthChange((ny - cy) * 12 + (nm - cm))
          }
        }
        if (v === 'timeGridDay') {
          const cur = api.getDate()
          const dd = localISO(cur)
          setDayDate(dd)
          lsSet('att_daydate', dd)
        }
      }
    }
  }

  const VIEWS = [
    { key: 'timeGridDay',  label: 'Day'   },
    { key: 'timeGridWeek', label: 'Week'  },
    { key: 'dayGridMonth', label: 'Month' },
    { key: 'range',        label: 'Range' },
  ]

  // ── picker open ───────────────────────────────────────────────────────────
  const openPicker = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPickerYear(parseInt(month.split('-')[0]))
    setPickerStep('month')
    setShowPicker(v => !v)
  }

  // ── picker: month selected ────────────────────────────────────────────────
  const handleMonthSelect = (y: number, mIdx: number) => {
    if (view === 'dayGridMonth') {
      const targetISO = `${y}-${String(mIdx + 1).padStart(2, '0')}-01`
      const api = calRef.current?.getApi()
      if (api) api.gotoDate(targetISO)
      const [cy, cm] = month.split('-').map(Number)
      onMonthChange((y - cy) * 12 + (mIdx + 1 - cm))
      setShowPicker(false)
    } else if (view === 'timeGridWeek') {
      setPickerYear(y); setPickerMon(mIdx); setPickerStep('week')
    } else if (view === 'timeGridDay') {
      setPickerYear(y); setPickerMon(mIdx); setPickerStep('day')
    } else {
      setShowPicker(false)
    }
  }

  const todayISO = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-3">

      {/* Compact toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        {/* Nav */}
        <div className="flex items-center gap-1.5">
          {view !== 'range' && (
            <button
              onClick={() => view === 'dayGridMonth' ? onMonthChange(-1) : navStep(-1)}
              className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div className="relative">
            <button
              onClick={openPicker}
              className="text-base font-bold text-slate-800 min-w-[180px] text-center bg-transparent border-0 cursor-pointer rounded-lg px-2 py-1 transition-colors hover:bg-slate-100"
              style={{ color: showPicker ? THEME.primary : undefined }}
            >
              {view === 'range' ? 'Custom Range' : navLabel}
            </button>

            {showPicker && view !== 'range' && (
              <div onClick={e => e.stopPropagation()} className="absolute left-1/2 z-50 bg-white border border-slate-200 rounded-xl shadow-xl p-3" style={{ transform: 'translateX(-50%)', top: '2rem', width: pickerStep === 'day' ? '15rem' : '13rem' }}>

                {/* ── Year selector ── */}
                {pickerStep === 'year-sel' && (() => {
                  const base = Math.floor(pickerYear / 10) * 10
                  return (<>
                    <div className="flex items-center justify-between mb-2 px-1">
                      <button onClick={() => setPickerYear(y => y - 10)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                      <span className="text-sm font-bold text-slate-700">{base} – {base + 9}</span>
                      <button onClick={() => setPickerYear(y => y + 10)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {Array.from({ length: 10 }, (_, i) => base + i).map(y => {
                        const isActive = y === parseInt(month.split('-')[0])
                        return (
                          <button key={y}
                            onClick={() => { setPickerYear(y); setPickerStep('month') }}
                            className="text-xs font-semibold py-1.5 rounded-lg border-0 cursor-pointer transition-colors"
                            style={isActive ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                            onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                            onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                          >{y}</button>
                        )
                      })}
                    </div>
                  </>)
                })()}

                {/* ── Step 1: Month grid ── */}
                {pickerStep === 'month' && (<>
                  <div className="flex items-center justify-between mb-2 px-1">
                    <button onClick={() => setPickerYear(y => y - 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setPickerStep('year-sel')} className="text-sm font-bold text-slate-700 border-0 bg-transparent cursor-pointer hover:underline decoration-dotted" style={{ color: THEME.primary }}>{pickerYear}</button>
                    <button onClick={() => setPickerYear(y => y + 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {MONTH_NAMES.map((mn, i) => {
                      const isActive = pickerYear === parseInt(month.split('-')[0]) && i === parseInt(month.split('-')[1]) - 1
                      return (
                        <button
                          key={mn}
                          onClick={() => handleMonthSelect(pickerYear, i)}
                          className="text-xs font-semibold py-1.5 rounded-lg border-0 cursor-pointer transition-colors"
                          style={isActive ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                          onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                          onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                        >{mn}</button>
                      )
                    })}
                  </div>
                </>)}

                {/* ── Step 2a: Week list ── */}
                {pickerStep === 'week' && (<>
                  <div className="flex items-center gap-1 mb-2">
                    <button onClick={() => setPickerStep('month')} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                    <span className="text-sm font-bold text-slate-700 flex-1 text-center">{MONTH_NAMES[pickerMon]} {pickerYear}</span>
                  </div>
                  <div className="space-y-0.5">
                    {weeksInMonth(pickerYear, pickerMon).map((wk, idx) => {
                      const label = `${MONTH_NAMES[wk.start.getMonth()]} ${wk.start.getDate()} – ${MONTH_NAMES[wk.end.getMonth()]} ${wk.end.getDate()}`
                      return (
                        <button
                          key={idx}
                          onClick={() => navigateTo(toISO(wk.start), 'timeGridWeek')}
                          className="w-full text-left text-xs font-semibold px-2.5 py-2 rounded-lg hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-600 flex items-center gap-2"
                        >
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: THEME.primaryBg, color: THEME.primary }}>W{idx + 1}</span>
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </>)}

                {/* ── Step 2b: Day calendar ── */}
                {pickerStep === 'day' && (<>
                  <div className="flex items-center gap-1 mb-2">
                    <button onClick={() => setPickerStep('month')} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                    <span className="text-sm font-bold text-slate-700 flex-1 text-center">{MONTH_NAMES[pickerMon]} {pickerYear}</span>
                  </div>
                  <div className="grid grid-cols-7 gap-0.5 text-center">
                    {['M','T','W','T','F','S','S'].map((d, i) => (
                      <div key={i} className="text-[10px] text-slate-400 font-bold py-0.5">{d}</div>
                    ))}
                    {Array.from({ length: getFirstDayOffset(pickerYear, pickerMon) }).map((_, i) => <div key={`e${i}`} />)}
                    {Array.from({ length: getDaysInMonth(pickerYear, pickerMon) }, (_, i) => i + 1).map(day => {
                      const dateStr = `${pickerYear}-${String(pickerMon + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                      const isToday = dateStr === todayISO
                      return (
                        <button
                          key={day}
                          onClick={() => navigateTo(dateStr, 'timeGridDay')}
                          className="text-xs font-semibold py-1 rounded border-0 cursor-pointer transition-colors"
                          style={isToday ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                          onMouseEnter={e => { if (!isToday) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                          onMouseLeave={e => { if (!isToday) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                        >{day}</button>
                      )
                    })}
                  </div>
                </>)}
              </div>
            )}
          </div>
          {view !== 'range' && (
            <button
              onClick={() => view === 'dayGridMonth' ? onMonthChange(1) : navStep(1)}
              className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" style={{ color: THEME.primary }} />}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {view === 'timeGridDay'
            ? (dayPunch && dayPunch.total_minutes > 0) && (
                <span className="flex items-center gap-1 text-sm font-semibold text-slate-500">
                  <Clock className="w-4 h-4" style={{ color: THEME.primary }} />
                  {fmtMin(dayPunch.total_minutes)}
                </span>
              )
            : (totalMin > 0 && view !== 'range') && (
                <span className="flex items-center gap-1 text-sm font-semibold text-slate-500">
                  <Clock className="w-4 h-4" style={{ color: THEME.primary }} />
                  {fmtMin(totalMin)}
                </span>
              )
          }
          <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white text-sm">
            {VIEWS.map((v, i) => (
              <button
                key={v.key}
                onClick={() => switchView(v.key)}
                className={`px-4 py-1.5 border-0 outline-none cursor-pointer font-semibold transition-colors ${i > 0 ? 'border-l border-slate-200' : ''}`}
                style={view === v.key ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#64748b' }}
                onMouseEnter={e => { if (view !== v.key) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                onMouseLeave={e => { if (view !== v.key) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Range view ──────────────────────────────────────────────────────── */}
      {view === 'range' ? (
        <div className="space-y-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-slate-500 whitespace-nowrap">From</label>
                <input
                  type="date"
                  value={rangeFrom}
                  onChange={e => { setRangeFrom(e.target.value); lsSet('att_range_from', e.target.value) }}
                  className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 focus:outline-none"
                  style={{ borderColor: rangeFrom ? THEME.primary : undefined }}
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-slate-500 whitespace-nowrap">To</label>
                <input
                  type="date"
                  value={rangeTo}
                  min={rangeFrom || undefined}
                  onChange={e => { setRangeTo(e.target.value); lsSet('att_range_to', e.target.value) }}
                  className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 focus:outline-none"
                  style={{ borderColor: rangeTo ? THEME.primary : undefined }}
                />
              </div>
              <button
                onClick={() => fetchRange()}
                disabled={!rangeFrom || !rangeTo || rangeLoading}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold text-white border-0 outline-none cursor-pointer transition-all"
                style={{ backgroundColor: (!rangeFrom || !rangeTo) ? '#94a3b8' : THEME.primary, opacity: rangeLoading ? 0.7 : 1 }}
                onMouseEnter={e => { if (rangeFrom && rangeTo && !rangeLoading) (e.currentTarget as HTMLElement).style.backgroundColor = THEME.primaryDk }}
                onMouseLeave={e => { if (rangeFrom && rangeTo && !rangeLoading) (e.currentTarget as HTMLElement).style.backgroundColor = THEME.primary }}
              >
                {rangeLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Calendar className="w-3.5 h-3.5" />}
                Show
              </button>
              {rangeData.length > 0 && (
                <div className="flex items-center gap-3 flex-wrap ml-2">
                  {[
                    { label: 'Days',    value: String(rangeData.length),                                           color: '#475569' },
                    { label: 'Total',   value: fmtMin(rangeData.reduce((s, p) => s + p.total_minutes, 0)),         color: THEME.primary },
                    { label: 'Present', value: String(rangeData.filter(p => p.is_present).length),                 color: '#22c55e' },
                    { label: 'Absent',  value: String(rangeData.filter(p => !p.is_present).length),                color: '#ef4444' },
                  ].map(s => (
                    <div key={s.label} className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-base font-extrabold" style={{ color: s.color }}>{s.value}</span>
                      <span className="text-xs font-semibold text-slate-400">{s.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {rangeData.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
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
                    {rangeData.map((p, i) => (
                      <tr key={p.date} className={`hover:bg-slate-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/30'}`}>
                        <td className="px-4 py-2.5 border-b border-slate-50 text-slate-600 font-medium whitespace-nowrap">{toDDMMYYYY(p.date)}</td>
                        <td className="px-4 py-2.5 border-b border-slate-50 whitespace-nowrap">
                          {p.first_in ? <span className="inline-flex items-center gap-1 font-bold text-emerald-600"><LogIn className="w-3 h-3" />{p.first_in}</span> : <span className="text-slate-300">--</span>}
                        </td>
                        <td className="px-4 py-2.5 border-b border-slate-50 whitespace-nowrap">
                          {p.last_out ? <span className="inline-flex items-center gap-1 font-bold text-red-500"><LogOut className="w-3 h-3" />{p.last_out}</span> : <span className="text-slate-300">--</span>}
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
          )}

          {!rangeLoading && rangeFrom && rangeTo && rangeData.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <Calendar className="w-9 h-9 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No records for the selected range.</p>
            </div>
          )}
        </div>
      ) : (<>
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

        {/* Custom Week Gantt (days on Y, hours on X) */}
        {view === 'timeGridWeek' && weekStart && (() => {
          const MIN_H = 6, MAX_H = 22, TOTAL_MIN = (MAX_H - MIN_H) * 60
          const timeToMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
          const punchMap = Object.fromEntries(punchData.map(p => [p.date, p]))
          const hours = Array.from({ length: MAX_H - MIN_H + 1 }, (_, i) => MIN_H + i)
          const todayISO = localISO(new Date())
          const days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(weekStart); d.setDate(d.getDate() + i)
            const iso = localISO(d)
            return { iso, label: d.toLocaleDateString('en', { weekday: 'short' }), num: d.getDate(), punch: punchMap[iso] }
          })
          return (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {/* Hour header */}
              <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ width: 90, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', position: 'relative', height: 28 }}>
                  {hours.map(h => (
                    <div key={h} style={{ flex: 1, borderLeft: '1px solid #f1f5f9', fontSize: 10, color: '#94a3b8', fontWeight: 600, paddingLeft: 3, lineHeight: '28px' }}>
                      {h === 12 ? '12pm' : h > 12 ? `${h-12}pm` : `${h}am`}
                    </div>
                  ))}
                </div>
              </div>
              {/* Day rows */}
              {days.map(({ iso, label, num, punch }) => {
                const isToday = iso === todayISO
                const hasIn  = punch?.first_in
                const hasOut = punch?.last_out
                const inMin  = hasIn  ? timeToMin(punch!.first_in)  : 0
                const outMin = hasOut ? timeToMin(punch!.last_out)   : 0
                const clampIn  = Math.max(inMin, MIN_H * 60)
                const clampOut = Math.min(hasOut ? outMin : inMin + 30, MAX_H * 60)
                const left  = ((clampIn  - MIN_H * 60) / TOTAL_MIN) * 100
                const width = hasIn ? Math.max(((clampOut - clampIn) / TOTAL_MIN) * 100, 0.5) : 0
                const color = !punch || !punch.is_present ? '#fca5a5'
                  : punch.total_minutes >= 480 ? '#22c55e' : THEME.primaryMd
                return (
                  <div key={iso} style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #f8fafc', background: isToday ? '#fff8f5' : undefined, minHeight: 52 }}
                    onClick={() => punch && setSelDay(punch)} className={punch ? 'cursor-pointer hover:bg-slate-50' : ''}>
                    {/* Y-axis label */}
                    <div style={{ width: 90, flexShrink: 0, padding: '0 12px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: isToday ? THEME.primary : '#475569' }}>{label}</span>
                      <span style={{ fontSize: 11, color: isToday ? THEME.primaryMd : '#94a3b8', fontWeight: 600 }}>{num}</span>
                    </div>
                    {/* Timeline */}
                    <div style={{ flex: 1, position: 'relative', height: 36, display: 'flex', alignItems: 'center' }}>
                      {/* Grid lines */}
                      {hours.map(h => (
                        <div key={h} style={{ position: 'absolute', left: `${((h - MIN_H) / (MAX_H - MIN_H)) * 100}%`, top: 0, bottom: 0, width: 1, background: '#f1f5f9' }} />
                      ))}
                      {/* Track */}
                      <div style={{ position: 'absolute', left: 0, right: 0, height: 8, background: '#f1f5f9', borderRadius: 4 }} />
                      {/* Bar */}
                      {hasIn && (
                        <div style={{ position: 'absolute', left: `${left}%`, width: `${width}%`, height: 22, background: color, borderRadius: 4, display: 'flex', alignItems: 'center', paddingLeft: 6, overflow: 'hidden', minWidth: 2 }}>
                          {width > 8 && (
                            <span style={{ fontSize: 10, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>
                              {punch!.first_in}{hasOut ? ` – ${punch!.last_out}` : ''}
                            </span>
                          )}
                        </div>
                      )}
                      {/* No data */}
                      {!hasIn && punch && !punch.is_present && (
                        <span style={{ position: 'absolute', left: 4, fontSize: 10, color: '#fca5a5', fontWeight: 600 }}>Absent</span>
                      )}
                      {/* Hours label */}
                      {punch && punch.total_minutes > 0 && (
                        <span style={{ position: 'absolute', right: 6, fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>⏱ {fmtMin(punch.total_minutes)}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })()}

        {/* Custom Day Gantt (punch sessions on X-axis timeline) */}
        {view === 'timeGridDay' && dayDate && (() => {
          const MIN_H = 6, MAX_H = 22, TOTAL_MIN = (MAX_H - MIN_H) * 60
          const timeToMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
          const hours = Array.from({ length: MAX_H - MIN_H + 1 }, (_, i) => MIN_H + i)
          const punch = dayPunch
          const sessions: { inT: string; outT: string | null }[] = []
          if (punch?.times) {
            for (let i = 0; i < punch.times.length; i += 2) {
              sessions.push({ inT: punch.times[i], outT: punch.times[i + 1] || null })
            }
          }
          const dateObj = new Date(dayDate + 'T00:00:00')
          return (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {/* Hour header */}
              <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ width: 90, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', position: 'relative', height: 28 }}>
                  {hours.map(h => (
                    <div key={h} style={{ flex: 1, borderLeft: '1px solid #f1f5f9', fontSize: 10, color: '#94a3b8', fontWeight: 600, paddingLeft: 3, lineHeight: '28px' }}>
                      {h === 12 ? '12pm' : h > 12 ? `${h - 12}pm` : `${h}am`}
                    </div>
                  ))}
                </div>
              </div>
              {/* Single day timeline row */}
              <div style={{ display: 'flex', alignItems: 'center', minHeight: 64, background: '#fff8f5' }}
                onClick={() => punch && setSelDay(punch)} className={punch ? 'cursor-pointer hover:bg-orange-50' : ''}>
                {/* Y-axis label */}
                <div style={{ width: 90, flexShrink: 0, padding: '0 12px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: THEME.primary }}>{dateObj.toLocaleDateString('en', { weekday: 'short' })}</span>
                  <span style={{ fontSize: 11, color: THEME.primaryMd, fontWeight: 600 }}>{dateObj.getDate()} {dateObj.toLocaleDateString('en', { month: 'short' })}</span>
                  {dayLoading
                    ? <Loader2 style={{ width: 10, height: 10, color: THEME.primary }} className="animate-spin" />
                    : punch && <span style={{ fontSize: 9, fontWeight: 700, color: punch.is_present ? '#22c55e' : '#ef4444' }}>{punch.is_present ? 'Present' : 'Absent'}</span>
                  }
                </div>
                {/* Timeline */}
                <div style={{ flex: 1, position: 'relative', height: 40, display: 'flex', alignItems: 'center' }}>
                  {hours.map(h => (
                    <div key={h} style={{ position: 'absolute', left: `${((h - MIN_H) / (MAX_H - MIN_H)) * 100}%`, top: 0, bottom: 0, width: 1, background: '#f1f5f9' }} />
                  ))}
                  <div style={{ position: 'absolute', left: 0, right: 0, height: 8, background: '#f1f5f9', borderRadius: 4 }} />
                  {sessions.map((s, idx) => {
                    const inMin = timeToMin(s.inT)
                    const outMin = s.outT ? timeToMin(s.outT) : inMin + 30
                    const clampIn = Math.max(inMin, MIN_H * 60)
                    const clampOut = Math.min(outMin, MAX_H * 60)
                    const left = ((clampIn - MIN_H * 60) / TOTAL_MIN) * 100
                    const width = Math.max(((clampOut - clampIn) / TOTAL_MIN) * 100, 0.5)
                    const color = s.outT ? '#22c55e' : '#f59e0b'
                    return (
                      <div key={idx} style={{ position: 'absolute', left: `${left}%`, width: `${width}%`, height: 24, background: color, borderRadius: 4, display: 'flex', alignItems: 'center', paddingLeft: 6, overflow: 'hidden', minWidth: 2 }}>
                        {width > 8 && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>
                            {s.inT}{s.outT ? ` – ${s.outT}` : ''}
                          </span>
                        )}
                      </div>
                    )
                  })}
                  {!punch && <span style={{ position: 'absolute', left: 4, fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>No data</span>}
                  {punch && !punch.is_present && sessions.length === 0 && <span style={{ position: 'absolute', left: 4, fontSize: 10, color: '#fca5a5', fontWeight: 600 }}>Absent</span>}
                  {punch && punch.total_minutes > 0 && (
                    <span style={{ position: 'absolute', right: 6, fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>⏱ {fmtMin(punch.total_minutes)}</span>
                  )}
                </div>
              </div>
              {/* Punch session breakdown */}
              {sessions.length > 0 && (
                <div style={{ borderTop: '1px solid #f1f5f9', padding: '10px 12px 10px 102px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {sessions.map((s, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: 8, padding: '5px 12px' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8' }}>#{idx + 1}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#22c55e' }}>{s.inT}</span>
                      {s.outT
                        ? <><span style={{ fontSize: 10, color: '#cbd5e1' }}>→</span><span style={{ fontSize: 12, fontWeight: 700, color: '#ef4444' }}>{s.outT}</span></>
                        : <span style={{ fontSize: 10, color: '#f59e0b', fontStyle: 'italic' }}>no out</span>
                      }
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })()}

        {/* FullCalendar — hidden in week/day view but kept for navigation */}
        <div style={{ display: (view === 'timeGridWeek' || view === 'timeGridDay') ? 'none' : 'block' }}>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <FullCalendar
            ref={calRef}
            plugins={[dayGridPlugin, timeGridPlugin]}
            initialView={view === 'range' ? 'dayGridMonth' : view}
            initialDate={month + '-01'}
            events={buildEvents(punchData, view)}
            headerToolbar={false}
            fixedWeekCount={false}
            height={view === 'timeGridDay' ? 540 : 'auto'}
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
              const labelStart = info.view.type === 'dayGridMonth' ? info.view.currentStart : info.start
              setNavLabel(fmtNavLabel(labelStart, info.end, info.view.type))
              if (info.view.type === 'timeGridWeek') { const ws = localISO(info.start); setWeekStart(ws); lsSet('att_weekstart', ws) }
              if (info.view.type === 'timeGridDay') { const dd = localISO(info.start); setDayDate(dd); lsSet('att_daydate', dd) }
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
                  {p.total_minutes > 0 && (
                    <div style={{ color: 'rgba(255,255,255,0.95)', fontWeight: 800, fontSize: 10, marginTop: 1, letterSpacing: '0.02em' }}>
                      ⏱ {fmtMin(p.total_minutes)}
                    </div>
                  )}
                </div>
              )
            }}
          />
        </div>
        </div>

        {/* Empty state */}
        {!loading && punchData.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Calendar className="w-9 h-9 mx-auto mb-3 opacity-30" />
            <p className="text-sm text-slate-500">No records for {navLabel || month}</p>
            <p className="text-xs text-slate-400 mt-1">Use Sync Attendance on the employee list first.</p>
          </div>
        )}
      </>)}

      <DayModal day={selDay} onClose={() => setSelDay(null)} />
    </div>
  )
}

/* ── AnalysisTab ─────────────────────────────────────────────────────────── */
interface AnalysisTabProps {
  month: string
  onMonthChange: (delta: number) => void
  loading: boolean
}

function AnalysisTab({ month, onMonthChange, loading }: AnalysisTabProps) {
  const [showPicker,   setShowPicker]   = useState(false)
  const [pickerYear,   setPickerYear]   = useState(parseInt(month.split('-')[0]))
  const [pickerStep,   setPickerStep]   = useState<'year' | 'year-sel' | 'month' | 'week' | 'day'>('month')
  const [pickerMon,    setPickerMon]    = useState(0)
  const [chartView,    setChartView]    = useState<'month' | 'week'>(() => lsGet('ana_chartview', 'month') as 'month' | 'week')
  const [navDate,      setNavDate]      = useState(() => lsGet('ana_navdate', month + '-01'))
  const [chartYear,    setChartYear]    = useState(() => parseInt(lsGet('ana_chartyear', String(parseInt(month.split('-')[0])))))
  const [yearlyData,   setYearlyData]   = useState<{ date: string; hours: number; color: string }[]>([])
  const [yearLoading,  setYearLoading]  = useState(false)
  const [yearPunches,  setYearPunches]  = useState<PunchRecord[]>([])
  const [weekData,     setWeekData]     = useState<PunchRecord[]>([])
  const [weekLoading,  setWeekLoading]  = useState(false)

  // fetch all 12 months for year overview
  useEffect(() => {
    if (chartView !== 'month') return
    setYearLoading(true)
    const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const m = `${String(i + 1).padStart(2, '0')}-${chartYear}`
        return fetch(`${BASE_URL}attendance/data/${EMPLOYEE_ID}?month=${m}`)
          .then(r => r.json())
          .then((d: { punches?: PunchRecord[] }) => {
            const punches = (d.punches || []).map(normalizeRecord)
            const totalMin = punches.reduce((s, p) => s + (p.total_minutes || 0), 0)
            const workDays = punches.filter(p => p.is_present).length
            return {
              chart: {
                date:  MONTH_SHORT[i],
                hours: +(totalMin / 60).toFixed(1),
                color: workDays === 0 ? '#fca5a5'
                     : totalMin >= workDays * 480 ? '#22c55e'
                     : THEME.primaryMd,
              },
              punches,
            }
          })
          .catch(() => ({ chart: { date: MONTH_SHORT[i], hours: 0, color: '#e2e8f0' }, punches: [] as PunchRecord[] }))
      })
    ).then(results => {
      setYearlyData(results.map(r => r.chart))
      setYearPunches(results.flatMap(r => r.punches).sort((a, b) => a.date.localeCompare(b.date)))
      setYearLoading(false)
    })
  }, [chartView, chartYear])

  // fetch week data for week/day chart views
  useEffect(() => {
    if (chartView === 'month') return
    const mon = mondayOf(navDate)
    const { monthStr, weekNum } = weekInfoFromMonday(mon)
    setWeekLoading(true)
    fetch(`${BASE_URL}attendance/data/${EMPLOYEE_ID}?month=${monthStr}&week=${weekNum}`)
      .then(r => r.json())
      .then((d: { punches?: PunchRecord[] }) => {
        setWeekData((d.punches || []).map(normalizeRecord))
        setWeekLoading(false)
      })
      .catch(() => setWeekLoading(false))
  }, [chartView, navDate])

  useEffect(() => {
    const handler = () => { setShowPicker(false); setPickerStep('month') }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  // use year punches for month view (so stats/table match chart year), week data for week/day views
  const activeData = chartView === 'month' ? yearPunches : weekData

  const present = activeData.filter(p => p.is_present).length
  const absent  = activeData.length - present
  const total   = activeData.reduce((s, p) => s + (p.total_minutes || 0), 0)
  const avg     = present ? Math.round(total / present) : 0

  const todayDate = new Date()
  const punchMap  = Object.fromEntries(activeData.map(p => [p.date, p]))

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

  } else {
    // week and day views — both show 7 days of the selected week
    const mon = mondayOf(navDate)
    chartData = Array.from({ length: 7 }, (_, i) => {
      const dateStr = addDays(mon, i)
      const p       = punchMap[dateStr]
      const future  = new Date(dateStr) > todayDate
      const label   = new Date(dateStr).toLocaleDateString('en', { weekday: 'short' }) + ' ' + dateStr.slice(8)
      return { date: label, hours: future ? 0 : (p ? +(p.total_minutes / 60).toFixed(2) : 0), color: barColor(p, future) }
    })
    chartBarWidth = 70
  }

  const chartMinWidth = Math.max(chartData.length * chartBarWidth + 60, 300)

  // ── unified top nav label ──────────────────────────────────────────────────
  const topNavLabel = chartView === 'month'
    ? String(chartYear)
    : (() => {
        const mon = mondayOf(navDate), sun = addDays(mon, 6)
        return `${new Date(mon).toLocaleDateString('default',{month:'short',day:'numeric'})} – ${new Date(sun).toLocaleDateString('default',{month:'short',day:'numeric',year:'numeric'})}`
      })()

  const stepNav = (dir: 1 | -1) => {
    if (chartView === 'month') {
      setChartYear(y => { const ny = y + dir; lsSet('ana_chartyear', String(ny)); return ny })
    } else {
      const nd = addDays(mondayOf(navDate), dir * 7)
      setNavDate(nd); lsSet('ana_navdate', nd)
    }
  }

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  // ── picker helpers ────────────────────────────────────────────────────────
  const getDaysInMonth    = (y: number, m: number) => new Date(y, m + 1, 0).getDate()
  const getFirstDayOffset = (y: number, m: number) => { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1 }
  const todayISO          = localISO(new Date())

  const changeMonth = (y: number, mIdx: number) => {
    const [cy, cm] = month.split('-').map(Number)
    onMonthChange((y - cy) * 12 + (mIdx + 1 - cm))
  }

  const navToWeek = (weekStart: Date) => {
    const nd = localISO(weekStart); setNavDate(nd); lsSet('ana_navdate', nd)
    setShowPicker(false); setPickerStep('month')
  }

  const navToDay = (dateStr: string) => {
    setNavDate(dateStr); lsSet('ana_navdate', dateStr)
    setShowPicker(false); setPickerStep('month')
  }

  const openPicker = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPickerYear(chartView === 'month' ? chartYear : parseInt(navDate.slice(0, 4)))
    setPickerMon(parseInt(navDate.slice(5, 7)) - 1)
    setPickerStep(chartView === 'month' ? 'year' : 'month')
    setShowPicker(v => !v)
  }

  const TopNav = () => (
    <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
      {/* Left: nav arrows + label */}
      <div className="flex items-center gap-1.5">
        <button onClick={() => stepNav(-1)} className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer">
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            onClick={openPicker}
            className="text-base font-bold text-slate-800 min-w-[160px] text-center bg-transparent border-0 cursor-pointer rounded-lg px-2 py-1 transition-colors hover:bg-slate-100"
            style={{ color: showPicker ? THEME.primary : undefined }}
          >
            {topNavLabel}
          </button>

          {showPicker && (
            <div onClick={e => e.stopPropagation()} className="absolute left-1/2 z-50 bg-white border border-slate-200 rounded-xl shadow-xl p-3" style={{ transform: 'translateX(-50%)', top: '2rem', width: pickerStep === 'day' ? '15rem' : '13rem' }}>

              {/* ── Year grid (for month/yearly chart view) ── */}
              {pickerStep === 'year' && (() => {
                const base = Math.floor(pickerYear / 10) * 10
                return (<>
                  <div className="flex items-center justify-between mb-2 px-1">
                    <button onClick={() => setPickerYear(y => y - 10)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                    <span className="text-sm font-bold text-slate-700">{base} – {base + 9}</span>
                    <button onClick={() => setPickerYear(y => y + 10)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {Array.from({ length: 10 }, (_, i) => base + i).map(y => {
                      const isActive = y === chartYear
                      return (
                        <button key={y}
                          onClick={() => { setChartYear(y); lsSet('ana_chartyear', String(y)); setShowPicker(false); setPickerStep('month') }}
                          className="text-xs font-semibold py-1.5 rounded-lg border-0 cursor-pointer transition-colors"
                          style={isActive ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                          onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                          onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                        >{y}</button>
                      )
                    })}
                  </div>
                </>)
              })()}

              {/* ── Year selector (from month step) ── */}
              {pickerStep === 'year-sel' && (() => {
                const base = Math.floor(pickerYear / 10) * 10
                return (<>
                  <div className="flex items-center justify-between mb-2 px-1">
                    <button onClick={() => setPickerYear(y => y - 10)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                    <span className="text-sm font-bold text-slate-700">{base} – {base + 9}</span>
                    <button onClick={() => setPickerYear(y => y + 10)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {Array.from({ length: 10 }, (_, i) => base + i).map(y => {
                      const isActive = y === parseInt(month.split('-')[0])
                      return (
                        <button key={y}
                          onClick={() => { setPickerYear(y); setPickerStep('month') }}
                          className="text-xs font-semibold py-1.5 rounded-lg border-0 cursor-pointer transition-colors"
                          style={isActive ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                          onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                          onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                        >{y}</button>
                      )
                    })}
                  </div>
                </>)
              })()}

              {/* ── Month grid (step 1 for week/day views) ── */}
              {pickerStep === 'month' && (<>
                <div className="flex items-center justify-between mb-2 px-1">
                  <button onClick={() => setPickerYear(y => y - 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setPickerStep('year-sel')} className="text-sm font-bold border-0 bg-transparent cursor-pointer hover:underline decoration-dotted" style={{ color: THEME.primary }}>{pickerYear}</button>
                  <button onClick={() => setPickerYear(y => y + 1)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronRight className="w-3.5 h-3.5" /></button>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {MONTH_NAMES.map((mn, i) => {
                    const isActive = pickerYear === parseInt(navDate.slice(0, 4)) && i === parseInt(navDate.slice(5, 7)) - 1
                    return (
                      <button key={mn}
                        onClick={() => { setPickerMon(i); setPickerStep('week') }}
                        className="text-xs font-semibold py-1.5 rounded-lg border-0 cursor-pointer transition-colors"
                        style={isActive ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                        onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                        onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                      >{mn}</button>
                    )
                  })}
                </div>
              </>)}

              {/* ── Week list (step 2 for week view) ── */}
              {pickerStep === 'week' && (<>
                <div className="flex items-center gap-1 mb-2">
                  <button onClick={() => setPickerStep('month')} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                  <span className="text-sm font-bold text-slate-700 flex-1 text-center">{MONTH_NAMES[pickerMon]} {pickerYear}</span>
                </div>
                <div className="space-y-0.5">
                  {weeksInMonth(pickerYear, pickerMon).map((wk, idx) => {
                    const label = `${MONTH_NAMES[wk.start.getMonth()]} ${wk.start.getDate()} – ${MONTH_NAMES[wk.end.getMonth()]} ${wk.end.getDate()}`
                    return (
                      <button key={idx} onClick={() => navToWeek(wk.start)}
                        className="w-full text-left text-xs font-semibold px-2.5 py-2 rounded-lg hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-600 flex items-center gap-2"
                      >
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: THEME.primaryBg, color: THEME.primary }}>W{idx + 1}</span>
                        {label}
                      </button>
                    )
                  })}
                </div>
              </>)}

              {/* ── Day calendar (step 2 for day view) ── */}
              {pickerStep === 'day' && (<>
                <div className="flex items-center gap-1 mb-2">
                  <button onClick={() => setPickerStep('month')} className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100 border-0 bg-transparent cursor-pointer text-slate-500"><ChevronLeft className="w-3.5 h-3.5" /></button>
                  <span className="text-sm font-bold text-slate-700 flex-1 text-center">{MONTH_NAMES[pickerMon]} {pickerYear}</span>
                </div>
                <div className="grid grid-cols-7 gap-0.5 text-center">
                  {['M','T','W','T','F','S','S'].map((d, i) => (
                    <div key={i} className="text-[10px] text-slate-400 font-bold py-0.5">{d}</div>
                  ))}
                  {Array.from({ length: getFirstDayOffset(pickerYear, pickerMon) }).map((_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: getDaysInMonth(pickerYear, pickerMon) }, (_, i) => i + 1).map(day => {
                    const dateStr = `${pickerYear}-${String(pickerMon + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                    const isToday = dateStr === todayISO
                    return (
                      <button key={day} onClick={() => navToDay(dateStr)}
                        className="text-xs font-semibold py-1 rounded border-0 cursor-pointer transition-colors"
                        style={isToday ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#475569' }}
                        onMouseEnter={e => { if (!isToday) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
                        onMouseLeave={e => { if (!isToday) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                      >{day}</button>
                    )
                  })}
                </div>
              </>)}

            </div>
          )}
        </div>

        <button onClick={() => stepNav(1)} className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer">
          <ChevronRight className="w-4 h-4" />
        </button>
        {(loading || yearLoading || weekLoading) && <Loader2 className="w-3.5 h-3.5 animate-spin ml-1" style={{ color: THEME.primary }} />}
      </div>

      {/* Right: view toggle */}
      <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs bg-white">
        {(['week','month'] as const).map((v, i) => (
          <button
            key={v}
            onClick={() => { setChartView(v); lsSet('ana_chartview', v) }}
            className={`px-3 py-1.5 border-0 cursor-pointer font-semibold capitalize transition-colors ${i > 0 ? 'border-l border-slate-200' : ''}`}
            style={chartView === v ? { backgroundColor: THEME.primary, color: '#fff' } : { backgroundColor: 'transparent', color: '#64748b' }}
            onMouseEnter={e => { if (chartView !== v) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
            onMouseLeave={e => { if (chartView !== v) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
    </div>
  )

  if (activeData.length === 0 && !weekLoading && !yearLoading) return (
    <div>
      <TopNav />
      <div className="text-center py-16 text-slate-400">
        <BarChart2 className="w-9 h-9 mx-auto mb-3 opacity-30" />
        <p className="text-sm">No data for {topNavLabel}.</p>
      </div>
    </div>
  )

  const pct = activeData.length > 0 ? Math.round(present / activeData.length * 100) : 0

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

      {/* Bar chart */}
      <div className="bg-white rounded-xl border border-slate-100 p-5">

        {/* Header row: title + legend */}
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <span className="text-sm font-bold text-slate-700">Hours</span>
          {/* Legend — only for day/week views */}
          {chartView !== 'month' && (
            <div className="flex gap-2 text-xs text-slate-400">
              {([['#22c55e', '≥8h'], [THEME.primaryMd, '<8h'], ['#fca5a5', 'Absent']] as [string,string][]).map(([bg, lbl]) => (
                <span key={lbl} className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm inline-block" style={{ background: bg }} />{lbl}
                </span>
              ))}
            </div>
          )}
        </div>


        {/* Scrollable chart */}
        <div style={{ overflowX: 'auto' }}>
          {chartView === 'week' ? (
            /* Horizontal bar chart for week view: days on Y, hours on X */
            <BarChart
              width={Math.max(chartMinWidth, 340)}
              height={chartData.length * 44 + 40}
              data={chartData}
              layout="vertical"
              margin={{ top: 2, right: 16, left: 4, bottom: 2 }}
            >
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
                tickFormatter={(v: number) => `${v}h`}
              />
              <YAxis
                type="category"
                dataKey="date"
                width={68}
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
              />
              <RechartsTooltip
                formatter={(v: number) => [`${v}h`, 'Hours']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                cursor={{ fill: 'rgba(148,163,184,.06)' }}
              />
              <Bar dataKey="hours" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          ) : (
            <div style={{ minWidth: chartMinWidth }}>
              <BarChart width={chartMinWidth} height={220} data={chartData} margin={{ top: 2, right: 8, left: -16, bottom: 2 }}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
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
          )}
        </div>
      </div>

      {/* Summary table */}
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <span className="text-sm font-bold text-slate-700">
            {chartView === 'month' ? 'Monthly Summary' : chartView === 'week' ? 'Weekly Summary' : 'Daily Summary'}
          </span>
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
              {activeData.map((p, i) => (
                <tr key={p.date} className={`hover:bg-slate-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/30'}`}>
                  <td className="px-4 py-2.5 border-b border-slate-50 text-slate-600 font-medium whitespace-nowrap">{toDDMMYYYY(p.date)}</td>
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
  const todayMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  const [tab,     setTab]     = useState<'attendance' | 'analysis'>(lsGet('tab', 'attendance') as 'attendance' | 'analysis')
  const [month,   setMonth]   = useState(lsGet('month', todayMonth))
  const [data,    setData]    = useState<PunchRecord[]>([])
  const [loading, setLoading] = useState(false)

  // Listen for tab changes from PHP page header buttons
  useEffect(() => {
    const handler = (e: Event) => {
      const t = (e as CustomEvent<'attendance' | 'analysis'>).detail
      setTab(t)
      lsSet('tab', t)
    }
    document.addEventListener('erp-tab-change', handler)
    return () => document.removeEventListener('erp-tab-change', handler)
  }, [])

  // Sync PHP tab button highlight with persisted tab on load
  useEffect(() => {
    const saved = lsGet('tab', 'attendance')
    if (saved !== 'attendance') {
      document.dispatchEvent(new CustomEvent('erp-tab-change', { detail: saved }))
    }
  }, [])

  const fetchData = useCallback((m: string) => {
    setLoading(true)
    fetch(`${BASE_URL}attendance/data/${EMPLOYEE_ID}?month=${toMMYYYY(m)}`)
      .then(r => r.json())
      .then(d => { setData((d.punches || []).map(normalizeRecord)); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { fetchData(month) }, [month, fetchData])

  const changeMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(y, m - 1 + delta, 1)
    const newMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    setMonth(newMonth)
    lsSet('month', newMonth)
  }

  return (
    <div id="employee-activity-root" className="w-full px-0 py-2 pb-8">
      {tab === 'attendance'
        ? <AttendanceTab punchData={data} month={month} onMonthChange={changeMonth} loading={loading} />
        : <AnalysisTab   month={month} onMonthChange={changeMonth} loading={loading} />
      }
    </div>
  )
}
