import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import { z } from "zod"

import { CheckCircle2, Scale } from "lucide-react"; // İkonlar

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
const loginSchema = z.object({
  email: z.string().email("Geçerli bir email adresi giriniz."),
  password: z.string().min(1, "Şifre alanı boş bırakılamaz."),
})

type LoginFormValues = z.infer<typeof loginSchema>

export default function LoginPage() {
 
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true)
    setError(null)

    try {
      const response = await axios.post("http://localhost:3000/api/auth/login", data)
      
      // Token ve User bilgilerini hafızaya at
      localStorage.setItem("token", response.data.token)
      localStorage.setItem("user", JSON.stringify(response.data.user))

      toast.success("Giriş Başarılı!", {
        description: "Yönlendiriliyorsunuz..."
      })
      navigate("/dashboard")
      
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const message = err.response?.data?.error || "Giriş hatası."
      setError(message)
      toast.error("Giriş Başarısız", {
        description: message})
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full h-screen lg:grid lg:grid-cols-2">
      {/* SOL TARAF: Görsel ve Marka Alanı */}
      <div className="hidden bg-zinc-900 lg:flex flex-col justify-between p-10 text-white">
        <div className="flex items-center gap-2 text-lg font-medium">
          <Scale className="h-6 w-6" />
          Avukat ERP
        </div>
        
        <div className="space-y-4">
          <blockquote className="space-y-2">
            <p className="text-lg">
              "Adalet mülkün temelidir. Biz ise o temeli yönetmenizi sağlıyoruz.
              Dosya takipleriniz artık güvende."
            </p>
            <footer className="text-sm text-zinc-400">Av. Ahmet Yılmaz</footer>
          </blockquote>
        </div>

        <div className="flex items-center gap-4 text-sm text-zinc-400">
           <div className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Güvenli</div>
           <div className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Hızlı</div>
           <div className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Mobil Uyumlu</div>
        </div>
      </div>

      {/* SAĞ TARAF: Giriş Formu */}
      <div className="flex items-center justify-center py-12 bg-background">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold">Giriş Yap</h1>
            <p className="text-balance text-muted-foreground">
              Sisteme erişmek için bilgilerinizi giriniz
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="avukat@hukuk.com"
                {...register("email")}
              />
              {errors.email && <span className="text-red-500 text-xs">{errors.email.message}</span>}
            </div>
            
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Şifre</Label>
                <a href="#" className="ml-auto inline-block text-sm underline">
                  Şifremi unuttum?
                </a>
              </div>
              <Input 
                id="password" 
                type="password" 
                {...register("password")} 
              />
               {errors.password && <span className="text-red-500 text-xs">{errors.password.message}</span>}
            </div>

            {error && (
              <div className="p-3 bg-destructive/15 text-destructive text-sm rounded-md border border-destructive/20">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </Button>
            
            <Button variant="outline" className="w-full">
              Google ile Giriş Yap
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            Hesabınız yok mu?{" "}
            <Link to="/register" className="underline font-medium">
              Kayıt Ol
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}