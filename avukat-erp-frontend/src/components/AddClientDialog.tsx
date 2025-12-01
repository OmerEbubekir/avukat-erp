
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {  z } from "zod"
import axios from "axios"
import { Loader2 } from "lucide-react" // Pencil ikonu eklendi

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
const formSchema = z.object({
  fullName: z.string().min(2, "İsim en az 2 karakter olmalı."),
  email: z.string().email("Geçerli bir email giriniz."),
  phone: z.string().min(10, "Telefon numarası giriniz."),
  type: z.enum(["INDIVIDUAL", "CORPORATE"]),
})

type FormValues = z.infer<typeof formSchema>

interface Client {
  id: string
  fullName: string
  email: string
  phone: string
  type: "INDIVIDUAL" | "CORPORATE"
}

interface Props {
  clientToEdit?: Client | null // Düzenlenecek veri varsa buraya gelir
  onSuccess: () => void // İşlem bitince çalışacak fonksiyon
  open: boolean         // Pencere açık mı? (Artık dışarıdan yönetiyoruz)
  onOpenChange: (open: boolean) => void // Aç/Kapa kontrolü
}

export default function ClientFormDialog({ clientToEdit, onSuccess, open, onOpenChange }: Props) {
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "INDIVIDUAL",
      fullName: "",
      email: "",
      phone: ""
    }
  })

  // Pencere açıldığında: Ekleme mi Düzenleme mi?
  useEffect(() => {
    if (clientToEdit) {
      // Düzenleme modundaysak formun içini doldur
      reset({
        fullName: clientToEdit.fullName,
        email: clientToEdit.email,
        phone: clientToEdit.phone,
        type: clientToEdit.type
      })
    } else {
      // Ekleme modundaysak formu temizle
      reset({
        type: "INDIVIDUAL",
        fullName: "",
        email: "",
        phone: ""
      })
    }
  }, [clientToEdit, open, reset])

  const onSubmit = async (data: FormValues) => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      
      if (clientToEdit) {
        // --- GÜNCELLEME (PUT) ---
        await axios.put(`http://localhost:3000/api/clients/${clientToEdit.id}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        })
        toast.success("Güncelleme Başarılı!", {
          description: "Müvekkil Güncellendi."
        })
      } else {
        // --- EKLEME (POST) ---
        await axios.post("http://localhost:3000/api/clients", data, {
          headers: { Authorization: `Bearer ${token}` }
        })
        toast.success("Müvekkil Ekleme Başarılı!", {
          description: "Müvekkil Eklendi."
        })
      }
      
      onSuccess() // Listeyi yenile
      onOpenChange(false) // Pencereyi kapat
      
    } catch (error) {
      console.error("Hata", error)
      toast.error("İşlem Başarısız", {
        description: error instanceof Error ? error.message : String(error)
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{clientToEdit ? "Müvekkili Düzenle" : "Yeni Müvekkil Ekle"}</DialogTitle>
          <DialogDescription>
            {clientToEdit ? "Bilgileri güncelleyip kaydedin." : "Yeni müvekkil bilgilerini giriniz."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          
          <div className="grid gap-2">
            <Label htmlFor="fullName">Ad Soyad / Firma Adı</Label>
            <Input id="fullName" {...register("fullName")} />
            {errors.fullName && <span className="text-red-500 text-xs">{errors.fullName.message}</span>}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">Email Adresi</Label>
            <Input id="email" {...register("email")} />
            {errors.email && <span className="text-red-500 text-xs">{errors.email.message}</span>}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="phone">Telefon</Label>
            <Input id="phone" {...register("phone")} />
            {errors.phone && <span className="text-red-500 text-xs">{errors.phone.message}</span>}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="type">Müvekkil Tipi</Label>
            <select 
              id="type"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...register("type")}
            >
              <option value="INDIVIDUAL">Bireysel (Şahıs)</option>
              <option value="CORPORATE">Kurumsal (Şirket)</option>
            </select>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {clientToEdit ? "Güncelle" : "Kaydet"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}