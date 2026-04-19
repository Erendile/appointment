"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/appointments/status-badge";
import { SmsStatusIcon } from "@/components/appointments/sms-status-icon";
import {
  formatDateTime,
  formatTime,
  formatPhoneNumber,
  getSmsStatusLabel,
} from "@/lib/utils";
import {
  User,
  Phone,
  Calendar,
  Clock,
  FileText,
  MessageSquare,
  Pencil,
  CheckCircle,
  XCircle,
  UserX,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

interface Appointment {
  id: string;
  patientName: string;
  patientPhone: string;
  patientNote: string | null;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  status: string;
  smsEnabled: boolean;
  smsReminderHours: number;
  smsSentAt: string | null;
  smsStatus: string;
  createdAt: string;
  updatedAt: string;
}

export default function AppointmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetch(`/api/appointments/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then(setAppointment)
      .catch(() => {
        toast.error("Randevu bulunamadı");
        router.push("/appointments");
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleStatusUpdate = async (status: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        const updated = await res.json();
        setAppointment(updated);
        toast.success("Randevu durumu güncellendi");
      } else {
        toast.error("Güncelleme başarısız");
      }
    } catch {
      toast.error("Bir hata oluştu");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!appointment) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back + Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="text-gray-500"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Geri
        </Button>
        <div className="flex items-center gap-2">
          <Link href={`/appointments/${id}/edit`}>
            <Button variant="outline">
              <Pencil className="mr-2 h-4 w-4" />
              Düzenle
            </Button>
          </Link>
        </div>
      </div>

      {/* Status + Title Header */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-900">
                {appointment.title}
              </h2>
              <StatusBadge status={appointment.status} />
            </div>
            {appointment.description && (
              <p className="text-gray-500">{appointment.description}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient Info */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Hasta Bilgileri
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Hasta Adı</p>
                <p className="font-medium text-gray-900">
                  {appointment.patientName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <Phone className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Telefon</p>
                <p className="font-medium text-gray-900">
                  {formatPhoneNumber(appointment.patientPhone)}
                </p>
              </div>
            </div>
            {appointment.patientNote && (
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Not</p>
                  <p className="text-gray-700">{appointment.patientNote}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Appointment Info */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            Randevu Bilgileri
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Tarih</p>
                <p className="font-medium text-gray-900">
                  {formatDateTime(appointment.startTime).split(",")[0]}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Saat</p>
                <p className="font-medium text-gray-900">
                  {formatTime(appointment.startTime)} -{" "}
                  {formatTime(appointment.endTime)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SMS Info */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-blue-600" />
          SMS Bilgileri
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-400 mb-1">SMS Hatırlatma</p>
            <p className="font-medium text-gray-900">
              {appointment.smsEnabled ? "Aktif" : "Devre Dışı"}
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-400 mb-1">Hatırlatma Zamanı</p>
            <p className="font-medium text-gray-900">
              {appointment.smsReminderHours} saat önce
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-400 mb-1">SMS Durumu</p>
            <div className="flex items-center gap-2">
              <SmsStatusIcon status={appointment.smsStatus} />
              <span className="font-medium text-gray-900">
                {getSmsStatusLabel(appointment.smsStatus)}
              </span>
            </div>
          </div>
        </div>
        {appointment.smsSentAt && (
          <p className="text-sm text-gray-500 mt-3">
            SMS gönderilme tarihi:{" "}
            <span className="font-medium">
              {formatDateTime(appointment.smsSentAt)}
            </span>
          </p>
        )}
      </div>

      {/* Status Update Actions */}
      {appointment.status === "SCHEDULED" && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">
            Durum Güncelle
          </h3>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => handleStatusUpdate("COMPLETED")}
              disabled={updating}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Tamamlandı
            </Button>
            <Button
              onClick={() => handleStatusUpdate("NO_SHOW")}
              disabled={updating}
              variant="outline"
              className="border-amber-200 text-amber-700 hover:bg-amber-50"
            >
              <UserX className="mr-2 h-4 w-4" />
              Gelmedi
            </Button>
            <Button
              onClick={() => handleStatusUpdate("CANCELLED")}
              disabled={updating}
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              <XCircle className="mr-2 h-4 w-4" />
              İptal Et
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
