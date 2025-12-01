
import axios from "axios"
import { MoreHorizontal, Pencil, Plus, Search, Trash2, User } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

// Akıllı Form Bileşeni
import ClientFormDialog from "@/components/AddClientDialog"
import { toast } from "sonner"

interface Client {
  id: string
  fullName: string
  email: string
  phone: string
  type: "INDIVIDUAL" | "CORPORATE"
  createdAt: string
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  // Silme State'leri
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)

  // EKLEME / DÜZENLEME State'leri
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)

  const fetchClients = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await axios.get("http://localhost:3000/api/clients", {
        headers: { Authorization: `Bearer ${token}` }
      })
      setClients(res.data)
    } catch (error) {
      console.error("Hata", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchClients() }, [fetchClients])

  
  // SİLME İŞLEMİ
  const confirmDelete = async () => {
    if (!selectedClientId) return

    try {
      const token = localStorage.getItem("token")
      await axios.delete(`http://localhost:3000/api/clients/${selectedClientId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      toast.success("Müvekkil başarıyla silindi.")
      fetchClients() // Listeyi yenile
      
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      // BACKEND'DEN GELEN ÖZEL MESAJI YAKALIYORUZ
      // err.response.data.error -> Backend'deki json({ error: "..." }) mesajıdır.
      const errorMessage = err.response?.data?.error || "Silme işlemi başarısız."
      
      toast.error("İşlem Engellendi", {
        description: errorMessage // "Bu müvekkile ait X dava var..." yazacak
      })
    } finally {
      setDeleteOpen(false)
      setSelectedClientId(null)
    }
  }

  // Yeni Ekle Butonuna Basılınca
  const handleAddNew = () => {
    setEditingClient(null) // Düzenleme modunu kapat
    setDialogOpen(true)    // Pencereyi aç
  }

  // Düzenle Butonuna Basılınca
  const handleEdit = (client: Client) => {
    setEditingClient(client) // Hangi müvekkil?
    setDialogOpen(true)      // Pencereyi aç
  }

  const filteredClients = clients.filter(client => 
    client.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Müvekkiller</h1>
        
        {/* YENİ BUTON: Artık direkt state'i yönetiyor */}
        <Button onClick={handleAddNew} className="gap-2">
          <Plus className="h-4 w-4" /> Yeni Müvekkil Ekle
        </Button>
      </div>

      {/* AKILLI FORM PENCERESİ (GİZLİ DURUYOR) */}
      <ClientFormDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
        clientToEdit={editingClient}
        onSuccess={fetchClients}
      />

      <div className="flex items-center gap-2 max-w-md">
        <Search className="h-4 w-4 text-zinc-500" />
        <Input 
          placeholder="İsim ile ara..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-white"
        />
      </div>

      <Card>
        <CardHeader className="p-4"><CardTitle className="text-base">Müvekkil Listesi</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ad Soyad / Firma</TableHead>
                <TableHead>İletişim</TableHead>
                <TableHead>Tip</TableHead>
                <TableHead className="text-right">Kayıt Tarihi</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center">Yükleniyor...</TableCell></TableRow>
              ) : filteredClients.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center text-zinc-500">Kayıtlı müvekkil bulunamadı.</TableCell></TableRow>
              ) : (
                filteredClients.map((client) => (
                  <TableRow key={client.id} className="hover:bg-zinc-50">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500">
                          <User className="h-4 w-4" />
                        </div>
                        {client.fullName}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col text-sm text-zinc-500">
                        <span>{client.email || "-"}</span>
                        <span>{client.phone || "-"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        client.type === 'CORPORATE' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {client.type === 'CORPORATE' ? 'Kurumsal' : 'Bireysel'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-zinc-500">
                      {new Date(client.createdAt).toLocaleDateString("tr-TR")}
                    </TableCell>
                    
                    {/* MENÜ */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          
                          {/* DÜZENLE BUTONU */}
                          <DropdownMenuItem onClick={() => handleEdit(client)}>
                            <Pencil className="mr-2 h-4 w-4" /> Düzenle
                          </DropdownMenuItem>

                          <DropdownMenuItem 
                            className="text-red-600 focus:text-red-600"
                            onClick={() => {
                              setSelectedClientId(client.id)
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
            <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>Bu müvekkili silmek üzeresiniz.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600">Evet, Sil</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}