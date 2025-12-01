/* eslint-disable @typescript-eslint/no-explicit-any */
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import axios from "axios"
import { Briefcase, CheckCircle2, Users } from "lucide-react"
import { useEffect, useState } from "react"

// Backend'den gelecek veri tipi
interface DashboardData {
  stats: {
    totalClients: number
    activeCases: number
    pendingTasks: number
  }

  upcomingTasks: any[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get("http://localhost:3000/api/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        })
        setData(res.data)
      } catch (error) {
        console.error("Veri çekilemedi", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="p-10">Yükleniyor...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Genel Bakış</h1>
      
      {/* İstatistik Kartları */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Müvekkil</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.stats.totalClients}</div>
            <p className="text-xs text-muted-foreground">Aktif çalışan sayınız</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktif Davalar</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.stats.activeCases}</div>
            <p className="text-xs text-muted-foreground">Devam eden süreçler</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bekleyen Görevler</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.stats.pendingTasks}</div>
            <p className="text-xs text-muted-foreground">Tamamlanması gerekenler</p>
          </CardContent>
        </Card>
      </div>

      {/* Alt Kısım: Yaklaşan İşler (Burayı sonra detaylandırırız) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Yaklaşan Görevler</CardTitle>
          </CardHeader>
          <CardContent>
            {data?.upcomingTasks.length === 0 ? (
               <p className="text-sm text-zinc-500">Yaklaşan görev yok.</p>
            ) : (
              <div className="space-y-4">
             
                {data?.upcomingTasks.map((task: any) => (
                  <div key={task.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium text-sm">{task.title}</p>
                      <p className="text-xs text-zinc-500">{new Date(task.dueDate).toLocaleDateString("tr-TR")}</p>
                    </div>
                    <div className="text-xs bg-zinc-100 px-2 py-1 rounded">
                      {task.case?.title || "Genel"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}