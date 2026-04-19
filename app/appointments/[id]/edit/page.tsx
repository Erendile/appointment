"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { Loader2 } from "lucide-react";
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
  smsEnabled: boolean;
  smsReminderHours: number;
  smsSentAt: string | null;
  smsStatus: string;
}

export default function EditAppointmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!appointment) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <p className="text-sm text-gray-500">
          Randevu bilgilerini ve SMS ayarlarını güncelleyin
        </p>
      </div>
      <AppointmentForm mode="edit" initialData={appointment} />
    </div>
  );
}
