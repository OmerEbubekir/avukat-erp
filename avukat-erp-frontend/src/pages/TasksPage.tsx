/* eslint-disable @typescript-eslint/no-unused-vars */
import axios from "axios"
import { differenceInCalendarDays, format } from "date-fns"
import { tr } from "date-fns/locale"
import { Briefcase, Clock, Loader2, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import TaskFormDialog from "@/components/TaskFormDialog"

interface Task {
  id: string
  title: string
  description: string
  dueDate: string
  isCompleted: boolean
  caseId?: string
  case?: { title: string }
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  // SİLME State'leri
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // EKLEME / DÜZENLEME State'leri
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const fetchTasks = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await axios.get("http://localhost:3000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` }
      })
      setTasks(res.data)
    } catch (error) {
      console.error("Görevler alınamadı", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  // YENİ EKLE BUTONU
  const handleAddNew = () => {
    setEditingTask(null) // Düzenleme modunu kapat
    setDialogOpen(true)
  }

  // DÜZENLE BUTONU
  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setDialogOpen(true)
  }

  // SİLME BAŞLATMA
  const confirmDeleteInit = (id: string) => {
    setSelectedTaskId(id)
    setDeleteOpen(true)
  }

  // SİLME İŞLEMİ
  const confirmDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!selectedTaskId || isDeleting) return

    setIsDeleting(true)
    try {
      const token = localStorage.getItem("token")
      await axios.delete(`http://localhost:3000/api/tasks/${selectedTaskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setDeleteOpen(false)
      fetchTasks()
      toast.success("Görev silindi.")
    } catch (error) {
      toast.error("Silme başarısız.")
    } finally {
      setIsDeleting(false)
      setSelectedTaskId(null)
    }
  }

  // TAMAMLANDI / GERİ AL
  const toggleTask = async (task: Task) => {
    try {
      // Optimistic Update (Anlık tepki)
      setTasks(prev => prev.map(t => 
        t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
      ))

      const token = localStorage.getItem("token")
      // Durum güncelleme (PATCH)
      await axios.patch(`http://localhost:3000/api/tasks/${task.id}`, 
        { isCompleted: !task.isCompleted }, // Durumu tersine çevir (PATCH)
        { headers: { Authorization: `Bearer ${token}` } }
      )
      // Burada toast göstermiyoruz, çok sık yapılan bir işlem olduğu için kullanıcıyı boğmayalım.
    } catch (error) {
      toast.error("Durum güncellenemedi!")
      fetchTasks() // Hata olursa geri al
    }
  }

  const getDeadlineStatus = (dateStr: string, isCompleted: boolean) => {
    if (isCompleted) {
      return <Badge className="bg-green-600 hover:bg-green-700">Tamamlandı</Badge>
    }

    const today = new Date()
    const due = new Date(dateStr)
    const diff = differenceInCalendarDays(due, today)

    if (diff < 0) {
      return <Badge variant="destructive" className="gap-1"><Clock className="w-3 h-3"/> {Math.abs(diff)} gün gecikti</Badge>
    }
    if (diff === 0) {
      return <Badge className="bg-red-600 hover:bg-red-700 animate-pulse">BUGÜN Son Gün</Badge>
    }
    if (diff <= 3) {
      return <Badge className="bg-amber-500 hover:bg-amber-600 text-white">Son {diff} gün</Badge>
    }
    return <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">{diff} gün kaldı</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Görevler</h1>
        
        {/* YENİ BUTON */}
        <Button onClick={handleAddNew} className="gap-2">
          <Plus className="h-4 w-4" /> Yeni Görev Ekle
        </Button>
      </div>

      {/* AKILLI FORM PENCERESİ */}
      <TaskFormDialog 
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        taskToEdit={editingTask}
        onSuccess={fetchTasks}
      />

      <Card>
        <CardHeader className="p-4"><CardTitle className="text-base">Yapılacaklar Listesi</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">Durum</TableHead>
                <TableHead>Görev Başlığı</TableHead>
                <TableHead>İlgili Dosya</TableHead>
                <TableHead>Durum / Kalan Süre</TableHead>
                <TableHead className="text-right">Tarih</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24">Yükleniyor...</TableCell></TableRow>
              ) : tasks.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center h-24 text-zinc-500">Görev bulunamadı.</TableCell></TableRow>
              ) : (
                tasks.map((task) => (
                  <TableRow key={task.id} className={task.isCompleted ? "bg-zinc-50/50" : ""}>
                    <TableCell>
                      <Checkbox 
                        checked={task.isCompleted} 
                        onCheckedChange={() => toggleTask(task)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className={`font-medium ${task.isCompleted ? "line-through text-zinc-400" : ""}`}>
                          {task.title}
                        </span>
                        {task.description && <span className="text-xs text-zinc-500">{task.description}</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      {task.case ? (
                        <div className="flex items-center gap-1 text-sm text-zinc-600 font-medium">
                          <Briefcase className="h-3 w-3 text-zinc-400" /> {task.case.title}
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {getDeadlineStatus(task.dueDate, task.isCompleted)}
                    </TableCell>
                    <TableCell className="text-right text-sm text-zinc-500">
                        {format(new Date(task.dueDate), "dd MMM yyyy", { locale: tr })}
                    </TableCell>
                    
                    {/* MENÜ (DÜZENLE / SİL) */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(task)}>
                            <Pencil className="mr-2 h-4 w-4" /> Düzenle
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => confirmDeleteInit(task.id)}>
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

      {/* SİLME ONAYI */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>Bu görevi silmek üzeresiniz.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600" disabled={isDeleting}>
              {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : "Evet, Sil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}