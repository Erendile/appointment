import { getAppointmentStats, getWeekAppointments } from "@/lib/appointments";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [stats, weekAppointments] = await Promise.all([
      getAppointmentStats(),
      getWeekAppointments(),
    ]);

    return Response.json({
      ...stats,
      weekAppointments,
    });
  } catch (error) {
    console.error("İstatistik hatası:", error);
    return Response.json(
      { error: "İstatistikler yüklenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}
