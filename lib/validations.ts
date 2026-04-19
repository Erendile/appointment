import { z } from "zod";

export const appointmentCreateSchema = z.object({
  patientName: z.string().min(2, "Hasta adı en az 2 karakter olmalıdır"),
  patientPhone: z
    .string()
    .min(10, "Geçerli bir telefon numarası giriniz")
    .regex(/^0?5\d{9}$/, "Geçerli bir Türkiye cep telefonu numarası giriniz"),
  patientNote: z.string().optional().nullable(),
  title: z.string().min(2, "Randevu başlığı en az 2 karakter olmalıdır"),
  description: z.string().optional().nullable(),
  startTime: z.string().or(z.date()),
  endTime: z.string().or(z.date()),
  smsEnabled: z.boolean().default(true),
  smsReminderHours: z.number().int().min(1).max(48).default(24),
});

export const appointmentUpdateSchema = appointmentCreateSchema.partial().extend({
  status: z.enum(["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"]).optional(),
});

export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;
