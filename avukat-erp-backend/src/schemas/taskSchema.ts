import { z } from 'zod';

export const createTaskSchema = z.object({
    body: z.object({
        title: z.string().min(3, "Görev başlığı en az 3 karakter olmalıdır."),
        dueDate: z.string().datetime("Geçerli bir tarih formatı giriniz (ISO 8601)."), // Tarih formatı kontrolü
        description: z.string().optional(),
        caseId: z.string().uuid("Geçerli bir Dava ID'si giriniz.").optional() // UUID formatı kontrolü
    })
});