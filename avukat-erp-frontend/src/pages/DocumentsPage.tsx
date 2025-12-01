import { useEffect, useState, useCallback } from "react"
import axios from "axios"
import { FileText, Download, MoreHorizontal, Trash2, Pencil, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog"

// Bileşen Importları
import AddDocumentDialog from "@/components/AddDocumentDialog"
import EditDocumentDialog from "@/components/EditDocumentDialog"

interface Document {
  id: string
  fileName: string
  filePath: string
  fileType: string
  createdAt: string
  caseId: string // Düzenleme için lazım
  case: { title: string, fileNumber: string }
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)

  // SİLME State'leri
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // DÜZENLEME State'leri
  const [editOpen, setEditOpen] = useState(false)
  const [editingDoc, setEditingDoc] = useState<Document | null>(null)

  // Verileri Çek
  const fetchDocs = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await axios.get("http://localhost:3000/api/documents", {
        headers: { Authorization: `Bearer ${token}` }
      })
      setDocs(res.data)
    } catch (error) {
      console.error("Dosyalar alınamadı", error)
      toast.error("Dosya listesi yüklenemedi.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDocs() }, [fetchDocs])

  // İndirme İşlemi
  const handleDownload = (doc: Document) => {
    const cleanPath = doc.filePath.replace(/\\/g, "/").replace("uploads/", "")
    const url = `http://localhost:3000/uploads/${cleanPath}`
    window.open(url, "_blank")
  }

  // Silme Başlatma (Butona basınca ID'yi alıp pencereyi açar)
  const confirmDeleteInit = (id: string) => {
    setSelectedDocId(id)
    setDeleteOpen(true)
  }

  // Silme İşlemi (API Çağrısı)
  const confirmDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!selectedDocId || isDeleting) return

    setIsDeleting(true)
    try {
      const token = localStorage.getItem("token")
      await axios.delete(`http://localhost:3000/api/documents/${selectedDocId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      toast.success("Dosya başarıyla silindi.")
      setDeleteOpen(false)
      fetchDocs() // Listeyi yenile
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast.error("Silme işlemi başarısız.")
    } finally {
      setIsDeleting(false)
      setSelectedDocId(null)
    }
  }

  // Düzenleme Başlatma
  const handleEdit = (doc: Document) => {
    setEditingDoc(doc)
    setEditOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Döküman Arşivi</h1>
        <AddDocumentDialog onUploadSuccess={fetchDocs} />
      </div>

      {/* DÜZENLEME PENCERESİ */}
      <EditDocumentDialog 
        open={editOpen}
        onOpenChange={setEditOpen}
        docToEdit={editingDoc}
        onSuccess={fetchDocs}
      />

      <Card>
        <CardHeader className="p-4"><CardTitle className="text-base">Tüm Dosyalar</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dosya Adı</TableHead>
                <TableHead>İlgili Dava</TableHead>
                <TableHead>Tür</TableHead>
                <TableHead className="text-right">Tarih</TableHead>
                <TableHead className="w-[100px]"></TableHead>
                <TableHead className="w-[50px]"></TableHead> 
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24">Yükleniyor...</TableCell></TableRow>
              ) : docs.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24 text-zinc-500">Dosya bulunamadı.</TableCell></TableRow>
              ) : (
                docs.map((doc) => (
                  <TableRow key={doc.id} className="hover:bg-zinc-50">
                    <TableCell className="font-medium flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-500" />
                        {doc.fileName}
                    </TableCell>
                    <TableCell>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium">{doc.case.title}</span>
                            <span className="text-xs text-zinc-500">{doc.case.fileNumber}</span>
                        </div>
                    </TableCell>
                    <TableCell>
                        <span className="text-xs bg-zinc-100 px-2 py-1 rounded text-zinc-600 uppercase">
                            {doc.fileName.split('.').pop()}
                        </span>
                    </TableCell>
                    <TableCell className="text-right text-zinc-500 text-sm">
                        {new Date(doc.createdAt).toLocaleDateString("tr-TR")}
                    </TableCell>
                    
                    {/* Hızlı İndir Butonu */}
                    <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => handleDownload(doc)}>
                            <Download className="h-4 w-4" />
                        </Button>
                    </TableCell>

                    {/* Menü (Düzenle / Sil) */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleDownload(doc)}>
                            <Download className="mr-2 h-4 w-4"/> İndir
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(doc)}>
                            <Pencil className="mr-2 h-4 w-4"/> Düzenle
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => confirmDeleteInit(doc.id)}>
                            <Trash2 className="mr-2 h-4 w-4"/> Sil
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

      {/* SİLME ONAY PENCERESİ */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu dosyayı silmek üzeresiniz. Bu işlem geri alınamaz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700" disabled={isDeleting}>
              {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : "Evet, Sil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}