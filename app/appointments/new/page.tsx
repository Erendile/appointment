import { AppointmentForm } from "@/components/appointments/appointment-form";

export default function NewAppointmentPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <p className="text-sm text-gray-500">
          Yeni bir randevu oluşturun ve SMS hatırlatma ayarlarını yapılandırın
        </p>
      </div>
      <AppointmentForm mode="create" />
    </div>
  );
}
