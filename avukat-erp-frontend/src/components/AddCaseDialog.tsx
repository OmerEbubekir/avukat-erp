import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import axios from "axios"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

const formSchema = z.object({
  title: z.string().min(3, "Dava adı en az 3 karakter olmalı."),
  fileNumber: z.string().min(1, "Dosya numarası giriniz."),
  court: z.string().min(1, "Mahkeme adı giriniz."),
  description: z.string().optional(),
  clientId: z.string().min(1, "Lütfen bir müvekkil seçiniz."),
})

type FormValues = z.infer<typeof formSchema>

interface Case {
  id: string
  title: string
  fileNumber: string
  court: string
  description?: string | null
  clientId: string
}

// İŞTE BURASI EKSİK OLABİLİR:
interface Props {
  caseToEdit?: Case | null
  onSuccess: () => void
  open: boolean         // <--- BU TANIMLAMA ŞART
  onOpenChange: (open: boolean) => void // <--- BU DA ŞART
}

// Fonksiyonun parametreleri de buradaki Props ile eşleşmeli
export default function CaseFormDialog({ caseToEdit, onSuccess, open, onOpenChange }: Props) {
  const [loading, setLoading] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [clients, setClients] = useState<any[]>([])

  const { register, handleSubmit, setValue, trigger, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  })

  // 1. Müvekkilleri Çek
  useEffect(() => {
    if (open) {
      const fetchClients = async () => {
        try {
          const token = localStorage.getItem("token")
          const res = await axios.get("http://localhost:3000/api/clients", {
            headers: { Authorization: `Bearer ${token}` }
          })
          setClients(res.data)
        } catch (e) { console.error(e) }
      }
      fetchClients()
    }
  }, [open])

  // 2. Düzenleme Modu Kontrolü
  useEffect(() => {
    if (caseToEdit) {
      reset({
        title: caseToEdit.title,
        fileNumber: caseToEdit.fileNumber,
        court: caseToEdit.court,
        description: caseToEdit.description || "",
        clientId: caseToEdit.clientId
      })
    } else {
      reset({
        title: "",
        fileNumber: "",
        court: "",
        description: "",
        clientId: ""
      })
    }
  }, [caseToEdit, open, reset])

  const onSubmit = async (data: FormValues) => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      
      if (caseToEdit) {
        // GÜNCELLEME
        await axios.put(`http://localhost:3000/api/cases/${caseToEdit.id}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        })
        toast.success("Güncelleme Başarılı!", {
          description: "Müvekkil Güncellendi..."
        })
      } else {
        // EKLEME
        await axios.post("http://localhost:3000/api/cases", data, {
          headers: { Authorization: `Bearer ${token}` }
        })
        toast.success("Ekleme Başarılı!", {
          description: "Müvekkil Eklendi..."
        })
      }
      
      onSuccess()
      onOpenChange(false)
    
    } catch (error) {
      toast.error("İşlem Başarısız", {
        description:
          error instanceof Error
            ? error.message
            : typeof error === "string"
            ? error
            : "Bilinmeyen bir hata oluştu."
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{caseToEdit ? "Davayı Düzenle" : "Yeni Dava Dosyası"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          
          <div className="grid gap-2">
            <Label>Müvekkil Seçimi</Label>
            <Select 
              value={clients.find(c => c.id === caseToEdit?.clientId)?.id} 
              onValueChange={(val) => {
                setValue("clientId", val);
                trigger("clientId");
              }}
              defaultValue={caseToEdit?.clientId} 
            >
              <SelectTrigger>
                <SelectValue placeholder="Müvekkil Seçiniz..." />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.clientId && <span className="text-red-500 text-xs">{errors.clientId.message}</span>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Dosya No</Label>
              <Input placeholder="2025/123" {...register("fileNumber")} />
              {errors.fileNumber && <span className="text-red-500 text-xs">{errors.fileNumber.message}</span>}
            </div>
            <div className="grid gap-2">
              <Label>Mahkeme</Label>
              <Input placeholder="Asliye Hukuk..." {...register("court")} />
              {errors.court && <span className="text-red-500 text-xs">{errors.court.message}</span>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Dava Konusu</Label>
            <Input placeholder="Örn: Alacak Davası" {...register("title")} />
            {errors.title && <span className="text-red-500 text-xs">{errors.title.message}</span>}
          </div>

          <div className="grid gap-2">
            <Label>Açıklama</Label>
            <Input placeholder="Detaylar..." {...register("description")} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {caseToEdit ? "Güncelle" : "Kaydet"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}