import prisma from "@/lib/prisma";
import { sendSms, getSettings, renderSmsTemplate } from "@/lib/sms";
import { subHours } from "date-fns";

export async function processReminders(): Promise<{
  processed: number;
  sent: number;
  failed: number;
  errors: string[];
}> {
  const now = new Date();
  const errors: string[] = [];
  let sent = 0;
  let failed = 0;

  // Find appointments that need SMS reminders
  const appointments = await prisma.appointment.findMany({
    where: {
      smsEnabled: true,
      smsSentAt: null,
      smsStatus: "PENDING",
      status: "SCHEDULED",
      startTime: { gt: now }, // Only future appointments
    },
  });

  const settings = await getSettings();
  const toSend = appointments.filter((apt: any) => {
    const sendTime = subHours(apt.startTime, apt.smsReminderHours);
    return sendTime <= now;
  });

  for (const appointment of toSend) {
    const template = settings.defaultSmsTemplate || "Sayın {hastaAdı}, {tarih} tarihinde saat {saat}'deki randevunuzu hatırlatmak isteriz.";
    const message = renderSmsTemplate(template, {
      patientName: appointment.patientName,
      startTime: appointment.startTime,
    });

    const result = await sendSms(appointment.patientPhone, message);

    if (result.success) {
      await prisma.appointment.update({
        where: { id: appointment.id },
        data: {
          smsSentAt: new Date(),
          smsStatus: "SENT",
        },
      });
      sent++;
    } else {
      await prisma.appointment.update({
        where: { id: appointment.id },
        data: {
          smsStatus: "FAILED",
        },
      });
      errors.push(
        `${appointment.patientName} (${appointment.patientPhone}): ${result.message}`
      );
      failed++;
    }
  }

  return {
    processed: toSend.length,
    sent,
    failed,
    errors,
  };
}
