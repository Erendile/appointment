"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";
import {
  Calendar,
  Clock,
  User,
  Phone,
  FileText,
  MessageSquare,
  Save,
  Loader2,
} from "lucide-react";

interface AppointmentFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    patientName: string;
    patientPhone: string;
    patientNote: string | null;
    title: string;
    description: string | null;
    startTime: string;
    endTime: string;
    smsEnabled: boolean;
    smsReminderHours: number;
    smsSentAt: string | null;
    smsStatus: string;
  };
}

const reminderOptions = [
  { value: "1", label: "1 saat önce" },
  { value: "2", label: "2 saat önce" },
  { value: "4", label: "4 saat önce" },
  { value: "6", label: "6 saat önce" },
  { value: "12", label: "12 saat önce" },
  { value: "24", label: "24 saat önce" },
  { value: "48", label: "48 saat önce" },
];

const DEFAULT_SMS_TEMPLATE =
  "Sayın {hastaAdı}, {tarih} tarihinde saat {saat}'deki randevunuzu hatırlatmak isteriz. Sorularınız için bizi arayabilirsiniz. İyi günler dileriz.";

export function AppointmentForm({ mode, initialData }: AppointmentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    patientName: initialData?.patientName || "",
    patientPhone: initialData?.patientPhone || "",
    patientNote: initialData?.patientNote || "",
    title: initialData?.title || "",
    description: initialData?.description || "",
    startTime: initialData?.startTime
      ? new Date(initialData.startTime).toISOString().slice(0, 16)
      : "",
    endTime: initialData?.endTime
      ? new Date(initialData.endTime).toISOString().slice(0, 16)
      : "",
    smsEnabled: initialData?.smsEnabled ?? true,
    smsReminderHours: initialData?.smsReminderHours || 24,
  });

  const [smsTemplate, setSmsTemplate] = useState(DEFAULT_SMS_TEMPLATE);

  // Fetch SMS template from settings
  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.defaultSmsTemplate) {
          setSmsTemplate(data.defaultSmsTemplate);
        }
      })
      .catch(() => {});
  }, []);

  const smsPreview = useMemo(() => {
    if (!formData.patientName || !formData.startTime) {
      return "Hasta adı ve randevu tarihi girildikten sonra SMS önizlemesi burada görünecektir.";
    }

    const date = new Date(formData.startTime);
    const formattedDate = formatDateTime(date);
    const parts = formattedDate.split(", ");
    const datePart = parts[0] || formattedDate;
    const timePart = parts[1] || "";

    return smsTemplate
      .replace(/{hastaAdı}/g, formData.patientName)
      .replace(/{tarih}/g, datePart)
      .replace(/{saat}/g, timePart);
  }, [formData.patientName, formData.startTime, smsTemplate]);

  const handleChange = (field: string, value: string | boolean | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url =
        mode === "create"
          ? "/api/appointments"
          : `/api/appointments/${initialData?.id}`;

      const method = mode === "create" ? "POST" : "PUT";

      // Clean phone number for API
      const cleanPhone = formData.patientPhone.replace(/\s/g, "");

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          patientPhone: cleanPhone,
          patientNote: formData.patientNote || null,
          description: formData.description || null,
          startTime: new Date(formData.startTime).toISOString(),
          endTime: new Date(formData.endTime).toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Bir hata oluştu");
        return;
      }

      toast.success(
        mode === "create"
          ? "Randevu başarıyla oluşturuldu"
          : "Randevu başarıyla güncellendi"
      );
      router.push(`/appointments/${data.id}`);
      router.refresh();
    } catch {
      toast.error("Bir hata oluştu, lütfen tekrar deneyiniz");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Patient Info Card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <User className="h-5 w-5 text-blue-600" />
          Hasta Bilgileri
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="patientName">
              Hasta Adı <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="patientName"
                value={formData.patientName}
                onChange={(e) => handleChange("patientName", e.target.value)}
                placeholder="Hasta adı soyadı"
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="patientPhone">
              Telefon <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="patientPhone"
                value={formData.patientPhone}
                onChange={(e) => handleChange("patientPhone", e.target.value)}
                placeholder="05XX XXX XX XX"
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="patientNote">Hasta Notu</Label>
            <Textarea
              id="patientNote"
              value={formData.patientNote}
              onChange={(e) => handleChange("patientNote", e.target.value)}
              placeholder="Hasta hakkında özel notlar (opsiyonel)"
              rows={2}
            />
          </div>
        </div>
      </div>

      {/* Appointment Info Card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          Randevu Bilgileri
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="title">
              Randevu Başlığı / Seans Tipi <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Ör: İlk Görüşme, Kontrol Seansı"
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Açıklama</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Randevu açıklaması (opsiyonel)"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="startTime">
              Başlangıç Tarihi ve Saati <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="startTime"
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => handleChange("startTime", e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="endTime">
              Bitiş Saati <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="endTime"
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => handleChange("endTime", e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
        </div>
      </div>

      {/* SMS Settings Card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-blue-600" />
          SMS Hatırlatma Ayarları
        </h3>

        {initialData?.smsSentAt && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-100 rounded-xl">
            <p className="text-sm text-amber-800">
              ⚠️ Bu randevu için SMS zaten gönderilmiş. SMS ayarlarını
              değiştirseniz bile önceki SMS geri alınamaz.
            </p>
          </div>
        )}

        <div className="space-y-5">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-900">
                SMS Hatırlatması Aktif
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Randevudan önce hastaya SMS gönderilsin mi?
              </p>
            </div>
            <Switch
              checked={formData.smsEnabled}
              onCheckedChange={(checked) => handleChange("smsEnabled", checked)}
            />
          </div>

          {formData.smsEnabled && (
            <>
              <div className="space-y-2">
                <Label>Hatırlatma Zamanı</Label>
                <Select
                  value={String(formData.smsReminderHours)}
                  onValueChange={(value) =>
                    handleChange("smsReminderHours", parseInt(value ?? "24"))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Süre seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {reminderOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>SMS Önizlemesi</Label>
                <div className="p-4 bg-green-50 border border-green-100 rounded-xl">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-green-800 leading-relaxed">
                      {smsPreview}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="px-6"
        >
          İptal
        </Button>
        <Button type="submit" disabled={loading} className="px-8 bg-blue-600 hover:bg-blue-700">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Kaydediliyor...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {mode === "create" ? "Randevu Oluştur" : "Kaydet"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
