import axios from "axios"
import { Briefcase, Loader2, User } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

interface SearchResults {
  clients: { id: string, fullName: string }[]
  cases: { id: string, title: string, fileNumber: string }[]
}

export default function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResults>({ clients: [], cases: [] })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Klavye Kısayolu (Ctrl + K)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  // Arama İşlemi (Debounce mantığı: her harfte istek atmasın, yazma bitince atsın)
  useEffect(() => {
    if (query.length < 2) {
        setResults({ clients: [], cases: [] })
        return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get(`http://localhost:3000/api/search?q=${query}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setResults(res.data)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }, 300) // 300ms bekle

    return () => clearTimeout(timer)
  }, [query])

  // Sonuca tıklanınca gidilecek yer (Şimdilik sadece console'a yazalım veya ilgili sayfayı filtreleyelim)
  // Normalde detay sayfasına gidilir (/clients/123) ama bizde detay sayfası yok.
  // O yüzden şimdilik ilgili listeye yönlendirelim.
  const handleSelect = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <>
      {/* Arama Tetikleyici Buton */}
      <Button
        variant="outline"
        className="relative w-full justify-start text-sm text-muted-foreground sm:pr-12 md:w-64 lg:w-80"
        onClick={() => setOpen(true)}
      >
        <span className="hidden lg:inline-flex">Hızlı Arama...</span>
        <span className="inline-flex lg:hidden">Ara...</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">Ctrl</span>K
        </kbd>
      </Button>

      {/* Arama Penceresi */}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
            placeholder="Müvekkil veya Dava ara..." 
            value={query}
            onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
             {loading ? (
                <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-4 w-4 animate-spin mr-2"/> Aranıyor...
                </div>
             ) : "Sonuç bulunamadı."}
          </CommandEmpty>
          
          {/* Müvekkil Sonuçları */}
          {results.clients.length > 0 && (
            <CommandGroup heading="Müvekkiller">
              {results.clients.map((client) => (
                <CommandItem 
                    key={client.id} 
                    onSelect={() => handleSelect('/dashboard/clients')} // Şimdilik listeye atıyoruz
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>{client.fullName}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          
          <CommandSeparator />

          {/* Dava Sonuçları */}
          {results.cases.length > 0 && (
            <CommandGroup heading="Davalar">
              {results.cases.map((c) => (
                <CommandItem 
                    key={c.id}
                    onSelect={() => handleSelect('/dashboard/cases')}
                >
                  <Briefcase className="mr-2 h-4 w-4" />
                  <span>{c.title} ({c.fileNumber})</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

        </CommandList>
      </CommandDialog>
    </>
  )
}