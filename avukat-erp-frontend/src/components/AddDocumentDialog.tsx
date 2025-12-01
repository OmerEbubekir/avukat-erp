/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import axios from "axios"
import { Loader2, Upload } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent,
  DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"

interface Props {
  onUploadSuccess: () => void
}

export default function AddDocumentDialog({ onUploadSuccess }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [cases, setCases] = useState<any[]>([])
  
  // React Hook Form ile dosya yönetimi biraz farklıdır, o yüzden manuel state kullanacağız
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedCaseId, setSelectedCaseId] = useState<string>("")

  // Davaları Çek
  useEffect(() => {
    if (open) {
      const fetchCases = async () => {
        const token = localStorage.getItem("token")
        const res = await axios.get("http://localhost:3000/api/cases", {
          headers: { Authorization: `Bearer ${token}` }
        })
        setCases(res.data)
      }
      fetchCases()
    }
  }, [open])

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile || !selectedCaseId) {
      alert("Lütfen dosya ve dava seçiniz.")
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      
      // FormData oluştur (Dosya gönderirken JSON değil, FormData kullanılır)
      const formData = new FormData()
      formData.append("file", selectedFile)
      formData.append("caseId", selectedCaseId)

      await axios.post("http://localhost:3000/api/documents", formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" // Önemli!
        }
      })
      
      setOpen(false)
      setSelectedFile(null)
      setSelectedCaseId("")
      onUploadSuccess()
      
    } catch (error) {
      alert("Yükleme başarısız!")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
          <Upload className="h-4 w-4" /> Dosya Yükle
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Dosya Yükle</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleUpload} className="grid gap-6 py-4">
          
          <div className="grid gap-2">
            <Label>İlgili Dava Dosyası</Label>
            <Select onValueChange={setSelectedCaseId}>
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
            <Label>Dosya Seç (PDF, Resim)</Label>
            <Input 
              type="file" 
              accept=".pdf,.jpg,.jpeg,.png,.docx"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Yükleniyor..." : "Yüklemeyi Başlat"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}