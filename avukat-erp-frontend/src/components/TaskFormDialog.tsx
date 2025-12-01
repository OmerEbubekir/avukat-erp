import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import axios from "axios"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import { Loader2, CalendarIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog"
import {
  Popover, PopoverContent, PopoverTrigger
} from "@/components/ui/popover"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

// GÜNCELLEME: z.date() içindeki obje kaldırıldı (Hata çözümü)
const formSchema = z.object({
  title: z.string().min(3, "Görev başlığı en az 3 karakter olmalı."),
  description: z.string().optional(),
  dueDate: z.date(), // Varsayılan olarak zorunludur
  caseId: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

interface Task {
  id: string
  title: string
  description: string
  dueDate: string
  caseId?: string
}

interface Props {
  taskToEdit?: Task | null
  onSuccess: () => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function TaskFormDialog({ taskToEdit, onSuccess, open, onOpenChange }: Props) {
  const [loading, setLoading] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [cases, setCases] = useState<any[]>([])

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  })

  const date = watch("dueDate")

  // Davaları Çek
  useEffect(() => {
    if (open) {
      const fetchCases = async () => {
        try {
          const token = localStorage.getItem("token")
          const res = await axios.get("http://localhost:3000/api/cases", {
            headers: { Authorization: `Bearer ${token}` }
          })
          setCases(res.data)
        } catch(e) { console.error(e) }
      }
      fetchCases()
    }
  }, [open])

  // Düzenleme Modu Kontrolü
  useEffect(() => {
    if (taskToEdit) {
      reset({
        title: taskToEdit.title,
        description: taskToEdit.description || "",
        dueDate: new Date(taskToEdit.dueDate),
        caseId: taskToEdit.caseId || ""
      })
    } else {
      reset({
        title: "",
        description: "",
        caseId: ""
      })
    }
  }, [taskToEdit, open, reset])

  const onSubmit = async (data: FormValues) => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const payload = { ...data, dueDate: data.dueDate.toISOString() }

      if (taskToEdit) {
        // GÜNCELLEME
        await axios.put(`http://localhost:3000/api/tasks/${taskToEdit.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        })
        toast.success("Görev güncellendi.")
      } else {
        // EKLEME
        await axios.post("http://localhost:3000/api/tasks", payload, {
          headers: { Authorization: `Bearer ${token}` }
        })
        toast.success("Görev eklendi.")
      }
      
      onSuccess()
      onOpenChange(false)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("İşlem başarısız.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{taskToEdit ? "Görevi Düzenle" : "Yeni Görev"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          
          <div className="grid gap-2">
            <Label>Görev Başlığı</Label>
            <Input placeholder="Örn: Ahmet Bey Aranacak" {...register("title")} />
            {errors.title && <span className="text-red-500 text-xs">{errors.title.message}</span>}
          </div>

          <div className="grid gap-2">
            <Label>Son Tarih</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP", { locale: tr }) : <span>Tarih Seçiniz</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(val) => val && setValue("dueDate", val)}
                  initialFocus
                  locale={tr}
                />
              </PopoverContent>
            </Popover>
            {errors.dueDate && <span className="text-red-500 text-xs">Lütfen tarih seçiniz.</span>}
          </div>

          <div className="grid gap-2">
            <Label>İlgili Dava (Opsiyonel)</Label>
            <Select 
              // Eğer düzenleme modundaysak ve o anki değer listede varsa onu seç
              value={cases.find(c => c.id === taskToEdit?.caseId)?.id}
              onValueChange={(val) => setValue("caseId", val)} 
              defaultValue={taskToEdit?.caseId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Dava Seçiniz..." />
              </SelectTrigger>
              <SelectContent>
                {cases.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.title} ({c.fileNumber})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Açıklama</Label>
            <Input placeholder="Notlar..." {...register("description")} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {taskToEdit ? "Güncelle" : "Kaydet"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}