/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback } from "react"
import axios from "axios"
import { Calendar, dateFnsLocalizer, View, Views, ToolbarProps } from "react-big-calendar"
// KULLANILMAYANLARI SİLDİM (addMonths vs.)
import { format, parse, startOfWeek, getDay } from "date-fns"
import { tr } from "date-fns/locale"
import "react-big-calendar/lib/css/react-big-calendar.css"
import { Loader2, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, AlignLeft } from "lucide-react"

// Shadcn Bileşenleri
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as SmallCalendar } from "@/components/ui/calendar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const locales = { "tr": tr }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  allDay: boolean
  resource?: any
}

// --- DÜZELTME BURADA: ToolbarProps'a <CalendarEvent> tipini verdik ---
const CustomToolbar = ({ date, onNavigate, view, onView, label }: ToolbarProps<CalendarEvent>) => {
  
  const navigate = (action: 'PREV' | 'NEXT' | 'TODAY') => {
    if (action === 'TODAY') {
      onNavigate('TODAY')
      return
    }

    switch (view) {
      case 'month':
      case 'week':
      case 'day':
        onNavigate(action === 'NEXT' ? 'NEXT' : 'PREV')
        break
      default:
        onNavigate(action === 'NEXT' ? 'NEXT' : 'PREV')
    }
  }

  return (
    <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-4 p-2 border-b">
      
      <div className="flex items-center gap-2">
        <div className="flex items-center border rounded-md bg-white shadow-sm">
          <Button variant="ghost" size="icon" onClick={() => navigate('PREV')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('TODAY')} className="font-semibold px-4">
            Bugün
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate('NEXT')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "min-w-[240px] justify-start text-left font-bold text-lg border-none shadow-none hover:bg-zinc-100",
              )}
            >
              <CalendarIcon className="mr-2 h-5 w-5" />
              {label}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <SmallCalendar
              mode="single"
              selected={date}
              onSelect={(d) => d && onNavigate('DATE', d)}
              initialFocus
              locale={tr}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex items-center bg-zinc-100 p-1 rounded-lg">
        {['month', 'week', 'day', 'agenda'].map((v) => (
          <Button
            key={v}
            variant="ghost"
            size="sm"
            onClick={() => onView(v as View)}
            className={cn(
              "capitalize px-3 py-1 h-8 text-sm",
              view === v ? "bg-white text-black shadow-sm" : "text-zinc-500 hover:text-zinc-900"
            )}
          >
            {v === 'month' ? 'Ay' : v === 'week' ? 'Hafta' : v === 'day' ? 'Gün' : 'Ajanda'}
          </Button>
        ))}
      </div>
    </div>
  )
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<View>(Views.MONTH)
  const [currentDate, setCurrentDate] = useState(new Date())

  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const fetchTasks = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await axios.get("http://localhost:3000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      const formattedEvents: CalendarEvent[] = res.data.map((task: any) => ({
        id: task.id,
        title: task.title,
        start: new Date(task.dueDate),
        end: new Date(task.dueDate),
        allDay: true,
        resource: task
      }))
      setEvents(formattedEvents)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const onNavigate = useCallback((newDate: Date) => setCurrentDate(newDate), [setCurrentDate])

  const eventStyleGetter = (event: CalendarEvent) => {
    const isCompleted = event.resource.isCompleted
    const style = {
      backgroundColor: isCompleted ? "#10b981" : "#2563eb",
      borderRadius: "4px",
      opacity: 0.9,
      color: "white",
      border: "0px",
      display: "block",
      fontSize: "0.85rem",
    }
    return { style }
  }

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setDetailOpen(true)
  }

  if (loading) return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-zinc-500"/></div>

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex-1 bg-white p-4 rounded-xl border shadow-sm min-h-[600px] overflow-hidden">
        {/* DÜZELTME BURADA: Calendar'a <CalendarEvent> tipini verdik */}
        <Calendar<CalendarEvent>
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: "100%" }}
          culture="tr"
          
          views={['month', 'week', 'day', 'agenda']}
          view={view}
          onView={setView}
          date={currentDate}
          onNavigate={onNavigate}
          
          components={{
            toolbar: CustomToolbar
          }}

          min={new Date(0, 0, 0, 8, 0, 0)}
          max={new Date(0, 0, 0, 20, 0, 0)}

          messages={{
            noEventsInRange: "Bu aralıkta etkinlik yok."
          }}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={handleSelectEvent}
        />
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-blue-600" />
              Görev Detayı
            </DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="grid gap-4 py-4">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold">{selectedEvent.title}</h3>
                {selectedEvent.resource.isCompleted ? <Badge className="bg-green-600">Tamamlandı</Badge> : <Badge variant="secondary">Bekliyor</Badge>}
              </div>
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <Clock className="h-4 w-4" />
                <span>{format(selectedEvent.start, "dd MMMM yyyy, EEEE", { locale: tr })}</span>
              </div>
              <div className="bg-zinc-50 p-3 rounded-md border text-sm text-zinc-700">
                <div className="flex items-center gap-2 mb-1 font-medium text-zinc-900">
                    <AlignLeft className="h-3 w-3" /> Açıklama
                </div>
                {selectedEvent.resource.description || "Açıklama girilmemiş."}
              </div>
              {selectedEvent.resource.case && (
                  <div className="text-xs text-zinc-500 mt-2">
                      <strong>İlgili Dosya:</strong> {selectedEvent.resource.case.title}
                  </div>
              )}
            </div>
          )}
          <DialogFooter><Button onClick={() => setDetailOpen(false)}>Kapat</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}