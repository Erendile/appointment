import { NextRequest } from "next/server";
import {
  getAppointments,
  createAppointment,
} from "@/lib/appointments";
import { appointmentCreateSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status") || undefined;
    const smsStatus = searchParams.get("smsStatus") || undefined;
    const search = searchParams.get("search") || undefined;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;
    const pastParam = searchParams.get("past");
    const past = pastParam === "true" ? true : pastParam === "false" ? false : undefined;

    const result = await getAppointments({
      page,
      limit,
      status,
      smsStatus,
      search,
      startDate,
      endDate,
      past,
    });

    return Response.json(result);
  } catch (error) {
    console.error("Randevu listeleme hatası:", error);
    return Response.json(
      { error: "Randevular yüklenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = appointmentCreateSchema.safeParse(body);

    if (!validation.success) {
      return Response.json(
        { error: "Geçersiz veri", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const startTime = new Date(validation.data.startTime);
    const endTime = new Date(validation.data.endTime);

    if (endTime <= startTime) {
      return Response.json(
        { error: "Bitiş saati başlangıç saatinden sonra olmalıdır" },
        { status: 400 }
      );
    }

    const diffMs = endTime.getTime() - startTime.getTime();
    if (diffMs < 30 * 60 * 1000) {
      return Response.json(
        { error: "Randevu süresi en az 30 dakika olmalıdır" },
        { status: 400 }
      );
    }

    const appointment = await createAppointment(validation.data);
    return Response.json(appointment, { status: 201 });
  } catch (error) {
    console.error("Randevu oluşturma hatası:", error);
    return Response.json(
      { error: "Randevu oluşturulurken bir hata oluştu" },
      { status: 500 }
    );
  }
}
