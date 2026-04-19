import { NextRequest } from "next/server";
import {
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
} from "@/lib/appointments";
import { appointmentUpdateSchema } from "@/lib/validations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const appointment = await getAppointmentById(id);

    if (!appointment) {
      return Response.json(
        { error: "Randevu bulunamadı" },
        { status: 404 }
      );
    }

    return Response.json(appointment);
  } catch (error) {
    console.error("Randevu detay hatası:", error);
    return Response.json(
      { error: "Randevu yüklenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await getAppointmentById(id);

    if (!existing) {
      return Response.json(
        { error: "Randevu bulunamadı" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = appointmentUpdateSchema.safeParse(body);

    if (!validation.success) {
      return Response.json(
        { error: "Geçersiz veri", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    if (validation.data.startTime && validation.data.endTime) {
      const startTime = new Date(validation.data.startTime);
      const endTime = new Date(validation.data.endTime);
      if (endTime <= startTime) {
        return Response.json(
          { error: "Bitiş saati başlangıç saatinden sonra olmalıdır" },
          { status: 400 }
        );
      }
    }

    const appointment = await updateAppointment(id, validation.data);
    return Response.json(appointment);
  } catch (error) {
    console.error("Randevu güncelleme hatası:", error);
    return Response.json(
      { error: "Randevu güncellenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await getAppointmentById(id);

    if (!existing) {
      return Response.json(
        { error: "Randevu bulunamadı" },
        { status: 404 }
      );
    }

    const appointment = await cancelAppointment(id);
    return Response.json(appointment);
  } catch (error) {
    console.error("Randevu iptal hatası:", error);
    return Response.json(
      { error: "Randevu iptal edilirken bir hata oluştu" },
      { status: 500 }
    );
  }
}
