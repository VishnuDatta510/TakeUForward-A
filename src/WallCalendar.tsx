import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  addMonths,
  subMonths,
  isToday,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface DateRange {
  start: Date | null
  end: Date | null
}

const NATURE_PIC_IDS = [
  1018, 1015, 1016, 1019, 1022, 1025, 1035, 1036, 1037, 1038, 1043, 1044, 1047,
] as const

function heroImageSrc(monthIndex: number): string {
  const id = NATURE_PIC_IDS[monthIndex % NATURE_PIC_IDS.length]
  return `https://picsum.photos/id/${id}/960/540`
}

const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const BRAND_BLUE = '#1DA1F2'

function buildMonthGrid(activeDate: Date): Date[] {
  const monthStart = startOfMonth(activeDate)
  const monthEnd = endOfMonth(activeDate)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  return eachDayOfInterval({ start: gridStart, end: gridEnd })
}

function notesKey(date: Date): string {
  return `calendar-notes-${format(date, 'yyyy-MM')}`
}

function getRibbonState(
  day: Date,
  range: DateRange,
): 'start' | 'end' | 'between' | 'single' | 'none' {
  const { start, end } = range
  if (!start) return 'none'

  const isStart = isSameDay(day, start)
  const isEnd = end ? isSameDay(day, end) : false

  if (isStart && isEnd) return 'single'
  if (isStart && end) return 'start'
  if (isEnd) return 'end'

  if (
    start &&
    end &&
    isWithinInterval(day, {
      start: start < end ? start : end,
      end: start < end ? end : start,
    }) &&
    !isStart &&
    !isEnd
  )
    return 'between'

  return 'none'
}

function CalendarWireTop() {
  const y = 36
  const loops = [56, 108, 292, 344]

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-x-0 top-0 z-30 h-14 md:h-15"
    >
      <svg
        viewBox="0 0 400 44"
        preserveAspectRatio="xMidYMax meet"
        className="h-full w-full text-[#262626] drop-shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
      >
        <rect x="10" y="28" width="380" height="16" rx="2" fill="#f1f5f9" />

        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
        >
          {loops.map((cx) => (
            <path key={cx} d={`M ${cx - 5.5} ${y} Q ${cx} ${y - 14} ${cx + 5.5} ${y}`} />
          ))}
          <path d={`M 170 ${y} Q 200 9 230 ${y}`} />
        </g>

        <circle cx="200" cy="5" r="2.8" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.45" />
      </svg>
    </motion.div>
  )
}

interface DayCellProps {
  day: Date
  activeDate: Date
  range: DateRange
  hovered: Date | null
  onSelect: (day: Date) => void
  onHover: (day: Date | null) => void
}

function DayCell({
  day,
  activeDate,
  range,
  hovered,
  onSelect,
  onHover,
}: DayCellProps) {
  const inMonth = isSameMonth(day, activeDate)
  const today = isToday(day)
  const isStart = range.start ? isSameDay(day, range.start) : false
  const isEnd = range.end ? isSameDay(day, range.end) : false
  const isSelected = isStart || isEnd

  const previewRange: DateRange =
    range.start && !range.end && hovered
      ? { start: range.start, end: hovered }
      : range

  const ribbon = getRibbonState(day, previewRange)

  const dow = (day.getDay() + 6) % 7
  const isWeekend = dow === 5 || dow === 6

  return (
    <div className="relative flex items-center justify-center min-h-9">
      {ribbon === 'between' && (
        <motion.div
          layout
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-y-1 left-0 right-0 bg-blue-100/90 z-0 rounded-sm"
        />
      )}
      {ribbon === 'start' && (
        <motion.div
          layout
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-y-1 left-1/2 right-0 bg-blue-100/90 z-0 rounded-l-sm"
        />
      )}
      {ribbon === 'end' && (
        <motion.div
          layout
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-y-1 left-0 right-1/2 bg-blue-100/90 z-0 rounded-r-sm"
        />
      )}

      <motion.button
        initial={false}
        whileHover={
          inMonth ? { scale: 1.08, transition: { duration: 0.18, ease: 'easeOut' } } : {}
        }
        whileTap={inMonth ? { scale: 0.96 } : {}}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        onClick={() => inMonth && onSelect(day)}
        onMouseEnter={() => inMonth && onHover(day)}
        onMouseLeave={() => onHover(null)}
        className={[
          'relative z-10 w-9 h-9 rounded-full flex items-center justify-center text-[0.8rem] font-medium select-none transition-colors duration-200',
          !inMonth
            ? 'text-gray-300 cursor-default'
            : isSelected
              ? 'text-white cursor-pointer shadow-sm'
              : today
                ? 'cursor-pointer ring-2 ring-offset-2 ring-offset-white ring-[#1DA1F2]'
                : 'cursor-pointer hover:bg-gray-100/90',
          isWeekend && inMonth && !isSelected ? 'font-semibold text-[#1DA1F2]' : '',
        ].join(' ')}
        style={isSelected ? { background: BRAND_BLUE } : undefined}
        aria-label={format(day, 'MMMM d, yyyy')}
        disabled={!inMonth}
      >
        {format(day, 'd')}
      </motion.button>
    </div>
  )
}

export default function WallCalendar() {
  const [activeDate, setActiveDate] = useState<Date>(new Date())
  const [range, setRange] = useState<DateRange>({ start: null, end: null })
  const [hovered, setHovered] = useState<Date | null>(null)
  const [notes, setNotes] = useState<string>('')
  const [direction, setDirection] = useState<1 | -1>(1)
  const [animKey, setAnimKey] = useState<string>(format(new Date(), 'yyyy-MM'))
  const [heroFailed, setHeroFailed] = useState(false)
  const firstSheetFlip = useRef(true)

  useEffect(() => {
    setHeroFailed(false)
  }, [activeDate])

  useEffect(() => {
    const saved = localStorage.getItem(notesKey(activeDate)) ?? ''
    setNotes(saved)
  }, [activeDate])

  const handleNotesChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value
      setNotes(value)
      localStorage.setItem(notesKey(activeDate), value)
    },
    [activeDate],
  )

  const goNext = () => {
    setDirection(1)
    const next = addMonths(activeDate, 1)
    setActiveDate(next)
    setAnimKey(format(next, 'yyyy-MM'))
    setRange({ start: null, end: null })
  }

  const goPrev = () => {
    setDirection(-1)
    const prev = subMonths(activeDate, 1)
    setActiveDate(prev)
    setAnimKey(format(prev, 'yyyy-MM'))
    setRange({ start: null, end: null })
  }

  const handleSelect = useCallback((day: Date) => {
    setRange((prev) => {
      if (!prev.start || (prev.start && prev.end)) {
        return { start: day, end: null }
      }
      if (isSameDay(day, prev.start)) {
        return { start: null, end: null }
      }
      return {
        start: day < prev.start ? day : prev.start,
        end: day < prev.start ? prev.start : day,
      }
    })
  }, [])

  const grid = buildMonthGrid(activeDate)
  const heroSrc = heroImageSrc(activeDate.getMonth())

  const sheetVariants = {
    enter: (dir: number) => {
      if (firstSheetFlip.current) {
        firstSheetFlip.current = false
        return { rotateX: 0, opacity: 1 }
      }
      return {
        rotateX: dir > 0 ? 88 : -88,
        opacity: 1,
      }
    },
    center: { rotateX: 0, opacity: 1 },
    exit: (dir: number) => ({
      rotateX: dir > 0 ? -88 : 88,
      opacity: 0.75,
    }),
  }

  const dividerPath =
    'M0 100 L0 54 L44 12 L96 46 C138 68 182 10 242 6 C288 2 338 18 400 26 L400 100 Z'

  return (
    <div className="flex w-full items-start justify-center">
      <div className="relative w-full max-w-xl pt-14 md:pt-15">
        <CalendarWireTop />

        <div
          className="mt-0"
          style={{
            perspective: '2000px',
            perspectiveOrigin: '50% 0%',
          }}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={animKey}
              custom={direction}
              variants={sheetVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: 0.68,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                boxShadow:
                  '0 32px 64px rgba(0,0,0,0.22), 0 12px 28px rgba(0,0,0,0.12), 0 4px 8px rgba(0,0,0,0.08)',
              }}
              className="overflow-hidden rounded-2xl bg-white"
            >
              <div className="relative z-1 h-72 overflow-hidden bg-linear-to-br from-slate-700 to-slate-900 md:h-80">
                {!heroFailed ? (
                  <img
                    key={heroSrc}
                    src={heroSrc}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-center"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroFailed(true)}
                  />
                ) : (
                  <div
                    className="absolute inset-0 bg-linear-to-br from-sky-500 via-sky-600 to-blue-800"
                    aria-hidden
                  />
                )}

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06, backgroundColor: 'rgba(255,255,255,0.35)' }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  onClick={goPrev}
                  aria-label="Previous month"
                  className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/25 p-2 text-white shadow-sm backdrop-blur-md"
                >
                  <ChevronLeft size={22} strokeWidth={2.25} />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06, backgroundColor: 'rgba(255,255,255,0.35)' }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  onClick={goNext}
                  aria-label="Next month"
                  className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/25 p-2 text-white shadow-sm backdrop-blur-md"
                >
                  <ChevronRight size={22} strokeWidth={2.25} />
                </motion.button>
              </div>

              <div className="pointer-events-none relative z-2 -mt-11 md:-mt-12">
                <svg
                  viewBox="0 0 400 100"
                  preserveAspectRatio="none"
                  className="block h-19 w-full drop-shadow-[0_-2px_8px_rgba(0,0,0,0.08)] md:h-22"
                  aria-hidden
                >
                  <path d={dividerPath} fill={BRAND_BLUE} />
                </svg>

                <motion.div
                  key={format(activeDate, 'yyyy-MM')}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: 0.14, ease: [0.25, 0.1, 0.25, 1] }}
                  className="absolute inset-0 flex flex-col items-end justify-end pb-3 pr-5 pt-2 text-right text-white md:pb-4 md:pr-8"
                >
                  <p className="mb-1 text-[0.62rem] font-semibold uppercase leading-none tracking-[0.28em] opacity-90 md:text-[0.7rem]">
                    {format(activeDate, 'yyyy')}
                  </p>
                  <h2 className="max-w-[58%] text-2xl font-black uppercase leading-[1.05] tracking-tight drop-shadow-sm md:max-w-[55%] md:text-3xl">
                    {format(activeDate, 'MMMM')}
                  </h2>
                </motion.div>
              </div>

              <div className="flex flex-col bg-white md:flex-row">
                <motion.div className="border-b border-gray-100 p-4 pt-2 md:w-[38%] md:border-b-0 md:border-r md:p-5 md:pt-3">
                  <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gray-400 md:text-xs">
                    Notes
                  </p>
                  <div
                    className="ruled-paper relative overflow-hidden rounded-sm"
                    style={{ height: '12.25rem' }}
                  >
                    <textarea
                      className="ruled-textarea absolute inset-0 pt-0 text-[0.8rem]"
                      value={notes}
                      onChange={handleNotesChange}
                      placeholder="Add notes…"
                      spellCheck={false}
                      rows={7}
                    />
                  </div>
                </motion.div>

                <div className="flex-1 p-4 pt-2 md:p-5 md:pt-3">
                  <div className="mb-2 grid grid-cols-7 gap-y-1">
                    {DAY_LABELS.map((label, i) => (
                      <motion.div
                        key={label}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.04 * i,
                          duration: 0.28,
                          ease: 'easeOut',
                        }}
                        className={[
                          'text-center text-[0.6rem] font-bold uppercase tracking-wider md:text-[0.65rem]',
                          label === 'SAT' || label === 'SUN'
                            ? 'text-[#1DA1F2]'
                            : 'text-gray-400',
                        ].join(' ')}
                      >
                        {label}
                      </motion.div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-y-1">
                    {grid.map((day) => (
                      <DayCell
                        key={day.toISOString()}
                        day={day}
                        activeDate={activeDate}
                        range={range}
                        hovered={hovered}
                        onSelect={handleSelect}
                        onHover={setHovered}
                      />
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    {range.start && (
                      <motion.p
                        key={
                          range.end
                            ? `${range.start.toISOString()}-${range.end.toISOString()}`
                            : 'partial'
                        }
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -2 }}
                        transition={{ duration: 0.25 }}
                        className="mt-3 truncate text-right text-[0.65rem] text-gray-400 md:text-xs"
                      >
                        {range.end
                          ? `${format(range.start, 'MMM d')} – ${format(range.end, 'MMM d, yyyy')}`
                          : `From ${format(range.start, 'MMM d')}…`}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
