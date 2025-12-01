import axios from "axios"
import { useCallback, useEffect, useState } from "react"

import { FileDown, MoreHorizontal, Pencil, Plus, Scale, Search, Trash2 } from "lucide-react"

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

// Akıllı Form (Import adı değişti)
import CaseFormDialog from "@/components/AddCaseDialog"
import { toast } from "sonner"

interface Case {
  id: string
  title: string
  fileNumber: string
  court: string
  description?: string | null
  status: "OPEN" | "CLOSED" | "ARCHIVED"
  startDate: string
  clientId: string // Select'i doldurmak için lazım
  client: { fullName: string }
}

export default function CasesPage() {
  const [cases, setCases] = useState<Case[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  // Silme State
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // EKLEME / DÜZENLEME State
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCase, setEditingCase] = useState<Case | null>(null)

  const fetchCases = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await axios.get("http://localhost:3000/api/cases", {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCases(res.data)
    } catch (error) {
      console.error("Hata", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchCases() }, [fetchCases])

  // Yeni Ekle
  const handleAddNew = () => {
    setEditingCase(null)
    setDialogOpen(true)
  }

  // Düzenle
  const handleEdit = (c: Case) => {
    setEditingCase(c)
    setDialogOpen(true)
  }

  // Silme
  const confirmDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!selectedCaseId || isDeleting) return

    setIsDeleting(true)
    try {
      const token = localStorage.getItem("token")
      await axios.delete(`http://localhost:3000/api/cases/${selectedCaseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setDeleteOpen(false)
      toast.success("Silme işlemi başarılı")
      await fetchCases()
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Silme İşleminde Hata oldu")
    } finally {
      setIsDeleting(false)
      setSelectedCaseId(null)
    }
  }
  const downloadReport = async (caseId: string, fileNumber: string) => {
    try {
      const token = localStorage.getItem("token")
  
      // Yanıt tipi 'blob' olmalı (Dosya geleceği için)
      const res = await axios.get(`http://localhost:3000/api/cases/${caseId}/report`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob' 
      })
  
      // Tarayıcıda sanal bir indirme linki oluştur
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      // Dosya adı
      link.setAttribute('download', `Dava_Raporu_${fileNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
  
      // Temizlik
      link.remove();
      toast.success("Rapor indirildi.");
  
    } catch (error) {
      console.error(error);
      toast.error("Rapor oluşturulamadı.");
    }
  }

  const filteredCases = cases.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.client.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "OPEN": return <Badge className="bg-green-500 hover:bg-green-600">Açık</Badge>
      case "CLOSED": return <Badge variant="secondary">Kapalı</Badge>
      case "ARCHIVED": return <Badge variant="outline">Arşiv</Badge>
      default: return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dava Dosyaları</h1>
        
        {/* YENİ BUTON */}
        <Button onClick={handleAddNew} className="gap-2">
          <Plus className="h-4 w-4" /> Yeni Dava Aç
        </Button>
      </div>

      {/* AKILLI FORM PENCERESİ */}
      <CaseFormDialog 
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        caseToEdit={editingCase}
        onSuccess={fetchCases}
      />

      <div className="flex items-center gap-2 max-w-md">
        <Search className="h-4 w-4 text-zinc-500" />
        <Input 
          placeholder="Dava veya Müvekkil ara..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-white"
        />
      </div>

      <Card>
        <CardHeader className="p-4"><CardTitle className="text-base">Dosya Listesi</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dosya No</TableHead>
                <TableHead>Dava Konusu</TableHead>
                <TableHead>Müvekkil</TableHead>
                <TableHead>Mahkeme</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24">Yükleniyor...</TableCell></TableRow>
              ) : filteredCases.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24 text-zinc-500">Kayıtlı dava yok.</TableCell></TableRow>
              ) : (
                filteredCases.map((c) => (
                  <TableRow key={c.id} className="hover:bg-zinc-50">
                    <TableCell className="font-medium text-zinc-600">{c.fileNumber}</TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <Scale className="h-4 w-4 text-zinc-400"/>
                            {c.title}
                        </div>
                    </TableCell>
                    <TableCell>{c.client?.fullName}</TableCell>
                    <TableCell>{c.court}</TableCell>
                    <TableCell>{getStatusBadge(c.status)}</TableCell>
                    
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          
                          {/* DÜZENLE BUTONU */}
                          <DropdownMenuItem onClick={() => handleEdit(c)}>
                            <Pencil className="mr-2 h-4 w-4" /> Düzenle
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem onClick={() => downloadReport(c.id, c.fileNumber)}>
                                <FileDown className="mr-2 h-4 w-4" /> Özet Raporu Al
                          </DropdownMenuItem>

                          <DropdownMenuItem 
                            className="text-red-600 focus:text-red-600 cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCaseId(c.id)
                                setDeleteOpen(true)
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Sil
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>

                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Dava Dosyasını Sil</AlertDialogTitle>
            <AlertDialogDescription>Bu davayı silmek üzeresiniz.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600" disabled={isDeleting}>
              {isDeleting ? "Siliniyor..." : "Evet, Sil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}