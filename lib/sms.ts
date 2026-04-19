import prisma from "@/lib/prisma";
import { formatDateTime, cleanPhoneNumber, DEFAULT_USER_ID } from "@/lib/utils";

interface SmsResult {
  success: boolean;
  message: string;
  code?: string;
}

export async function getSettings() {
  let settings = await prisma.settings.findUnique({
    where: { userId: DEFAULT_USER_ID },
  });

  if (!settings) {
    // Ensure user exists first
    const user = await prisma.user.findUnique({
      where: { id: DEFAULT_USER_ID },
    });
    if (!user) {
      await prisma.user.create({
        data: {
          id: DEFAULT_USER_ID,
          email: "admin@klinik.com",
          name: "Klinik Admin",
        },
      });
    }

    settings = await prisma.settings.create({
      data: {
        userId: DEFAULT_USER_ID,
      },
    });
  }

  return settings;
}

export function renderSmsTemplate(
  template: string,
  data: {
    patientName: string;
    startTime: Date | string;
  }
): string {
  const date = typeof data.startTime === "string" ? new Date(data.startTime) : data.startTime;
  const formattedDateTime = formatDateTime(date);
  const parts = formattedDateTime.split(", ");
  const datePart = parts[0] || formattedDateTime;
  const timePart = parts[1] || "";

  return template
    .replace(/{hastaAdı}/g, data.patientName)
    .replace(/{tarih}/g, datePart)
    .replace(/{saat}/g, timePart);
}

export async function sendSms(
  phone: string,
  message: string
): Promise<SmsResult> {
  const settings = await getSettings();

  if (!settings.netgsmUsercode || !settings.netgsmPassword || !settings.netgsmMsgheader) {
    return {
      success: false,
      message: "Netgsm API bilgileri eksik. Lütfen Ayarlar sayfasından yapılandırın.",
    };
  }

  const cleanedPhone = cleanPhoneNumber(phone);

  try {
    const params = new URLSearchParams({
      usercode: settings.netgsmUsercode,
      password: settings.netgsmPassword,
      gsmno: cleanedPhone,
      message: message,
      msgheader: settings.netgsmMsgheader,
    });

    const response = await fetch(
      `https://api.netgsm.com.tr/sms/send/get?${params.toString()}`,
      { method: "GET" }
    );

    const responseText = await response.text();
    const responseCode = responseText.trim().split(" ")[0];

    // Netgsm response codes
    // 00: Success
    // 01: Success (different code)
    // 20: Invalid message body
    // 30: Invalid credentials
    // 40: Sender ID not found
    // 50: Invalid recipient
    // 60: Account paused
    // 70: Invalid request
    // 80: Insufficient credit

    if (responseCode === "00" || responseCode === "01") {
      return {
        success: true,
        message: "SMS başarıyla gönderildi",
        code: responseCode,
      };
    }

    const errorMessages: Record<string, string> = {
      "20": "Mesaj metni geçersiz",
      "30": "Geçersiz kullanıcı bilgileri",
      "40": "Mesaj başlığı bulunamadı",
      "50": "Geçersiz alıcı numarası",
      "60": "Hesap askıya alınmış",
      "70": "Geçersiz istek",
      "80": "Yetersiz bakiye",
    };

    return {
      success: false,
      message: errorMessages[responseCode] || `SMS gönderilemedi (Kod: ${responseCode})`,
      code: responseCode,
    };
  } catch (error) {
    console.error("SMS gönderim hatası:", error);
    return {
      success: false,
      message: `SMS gönderim hatası: ${error instanceof Error ? error.message : "Bilinmeyen hata"}`,
    };
  }
}
