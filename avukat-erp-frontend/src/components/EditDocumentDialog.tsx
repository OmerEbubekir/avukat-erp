/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import axios from "axios"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"

interface Document {
  id: string
  fileName: string
  caseId: string
}

interface Props {
  docToEdit: Document | null
  onSuccess: () => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditDocumentDialog({ docToEdit, onSuccess, open, onOpenChange }: Props) {
  const [loading, setLoading] = useState(false)
  const [cases, setCases] = useState<any[]>([])
  
  const { register, handleSubmit, setValue, reset } = useForm<{ fileName: string, caseId: string }>()

  useEffect(() => {
    if (open) {
      // Davaları çek
      axios.get("http://localhost:3000/api/cases", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      }).then(res => setCases(res.data))
    }
  }, [open])

  useEffect(() => {
    if (docToEdit) {
      reset({ fileName: docToEdit.fileName, caseId: docToEdit.caseId })
    }
  }, [docToEdit, reset])

  const onSubmit = async (data: any) => {
    if (!docToEdit) return
    setLoading(true)
    try {
      await axios.put(`http://localhost:3000/api/documents/${docToEdit.id}`, data, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      })
      toast.success("Belge güncellendi.")
      onSuccess()
      onOpenChange(false)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Güncelleme başarısız.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader><DialogTitle>Belgeyi Düzenle</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Dosya Adı</Label>
            <Input {...register("fileName")} />
          </div>
          <div className="grid gap-2">
            <Label>Bağlı Olduğu Dava</Label>
            <Select 
              value={cases.find(c => c.id === docToEdit?.caseId)?.id}
              onValueChange={(val) => setValue("caseId", val)}
              defaultValue={docToEdit?.caseId}
            >
              <SelectTrigger><SelectValue placeholder="Dava Seçiniz" /></SelectTrigger>
              <SelectContent>
                {cases.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" /> : "Güncelle"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}