import { processReminders } from "@/lib/cron";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await processReminders();

    return Response.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Cron hatası:", error);
    return Response.json(
      { error: "Hatırlatma işlemi sırasında bir hata oluştu" },
      { status: 500 }
    );
  }
}

// Also allow GET for easy testing / external cron trigger
export async function GET() {
  return POST();
}
