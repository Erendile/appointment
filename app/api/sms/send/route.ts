import { NextRequest } from "next/server";
import { sendSms, getSettings, renderSmsTemplate } from "@/lib/sms";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, message, patientName, startTime } = body;

    if (!phone) {
      return Response.json(
        { error: "Telefon numarası gereklidir" },
        { status: 400 }
      );
    }

    let smsMessage = message;

    if (!smsMessage && patientName && startTime) {
      const settings = await getSettings();
      smsMessage = renderSmsTemplate(settings.defaultSmsTemplate, {
        patientName,
        startTime,
      });
    }

    if (!smsMessage) {
      return Response.json(
        { error: "Mesaj metni veya hasta bilgileri gereklidir" },
        { status: 400 }
      );
    }

    const result = await sendSms(phone, smsMessage);

    return Response.json(result, {
      status: result.success ? 200 : 400,
    });
  } catch (error) {
    console.error("Manuel SMS hatası:", error);
    return Response.json(
      { error: "SMS gönderilirken bir hata oluştu" },
      { status: 500 }
    );
  }
}
