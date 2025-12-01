/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import axios from "axios"
import { useNavigate, Link } from "react-router-dom"
import { Scale, CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
// Validasyon Şeması
const registerSchema = z.object({
  fullName: z.string().min(2, "İsim en az 2 karakter olmalıdır."),
  email: z.string().email("Geçerli bir email adresi giriniz."),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır."),
  phone: z.string().optional(),
})

type RegisterFormValues = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true)
    setError(null)
    try {
      // Backend'e kayıt isteği at
      await axios.post("http://localhost:3000/api/auth/register", data)
    
      toast.success("Kayıt Başarılı!", {
        description: " Giriş ekranına yönlendiriliyorsunuz...."
      })
      
      navigate("/login") // Başarılı olunca Giriş'e at
      
    } catch (err: any) {
      // Hata mesajını yakala (Backend'den gelen validasyon mesajları dizi olabilir)
      const resError = err.response?.data?.error || "Kayıt işlemi başarısız."
      const resDetails = err.response?.data?.messages // Zod detayları varsa
      
      if (Array.isArray(resDetails)) {
          setError(resDetails.join(", "))
      } else {
          setError(resError)
      }
      
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full h-screen lg:grid lg:grid-cols-2">
      {/* SOL TARAF: Görsel (Login ile aynı, bütünlük bozulmasın) */}
      <div className="hidden bg-zinc-900 lg:flex flex-col justify-between p-10 text-white">
        <div className="flex items-center gap-2 text-lg font-medium">
          <Scale className="h-6 w-6" />
          Avukat ERP
        </div>
        <div className="space-y-4">
          <blockquote className="space-y-2">
            <p className="text-lg">
              "Hukuk büronuzu dijitalleştirin, zamanı yönetin, davaları kazanın."
            </p>
          </blockquote>
        </div>
        <div className="flex items-center gap-4 text-sm text-zinc-400">
           <div className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Kolay Kurulum</div>
           <div className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> 7/24 Destek</div>
        </div>
      </div>

      {/* SAĞ TARAF: Kayıt Formu */}
      <div className="flex items-center justify-center py-12 bg-background">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold">Hesap Oluştur</h1>
            <p className="text-balance text-muted-foreground">
              Sistemi kullanmaya başlamak için kaydolun
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            
            {/* Ad Soyad */}
            <div className="grid gap-2">
              <Label htmlFor="fullName">Ad Soyad</Label>
              <Input id="fullName" placeholder="Av. Ahmet Yılmaz" {...register("fullName")} />
              {errors.fullName && <span className="text-red-500 text-xs">{errors.fullName.message}</span>}
            </div>

            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" {...register("email")} />
              {errors.email && <span className="text-red-500 text-xs">{errors.email.message}</span>}
            </div>

            {/* Telefon (Opsiyonel) */}
            <div className="grid gap-2">
              <Label htmlFor="phone">Telefon</Label>
              <Input id="phone" placeholder="0555..." {...register("phone")} />
            </div>

            {/* Şifre */}
            <div className="grid gap-2">
              <Label htmlFor="password">Şifre</Label>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && <span className="text-red-500 text-xs">{errors.password.message}</span>}
            </div>

            {/* Hata Kutusu */}
            {error && (
              <div className="p-3 bg-destructive/15 text-destructive text-sm rounded-md border border-destructive/20">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Kaydediliyor..." : "Hesap Oluştur"}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            Zaten hesabınız var mı?{" "}
            <Link to="/login" className="underline font-medium">
              Giriş Yap
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}