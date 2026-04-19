import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { DEFAULT_USER_ID } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function ensureSettings() {
  let settings = await prisma.settings.findUnique({
    where: { userId: DEFAULT_USER_ID },
  });

  if (!settings) {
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
      data: { userId: DEFAULT_USER_ID },
    });
  }

  return settings;
}

export async function GET() {
  try {
    const settings = await ensureSettings();
    return Response.json(settings);
  } catch (error) {
    console.error("Ayarlar yükleme hatası:", error);
    return Response.json(
      { error: "Ayarlar yüklenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await ensureSettings();

    const body = await request.json();

    const settings = await prisma.settings.update({
      where: { userId: DEFAULT_USER_ID },
      data: {
        netgsmUsercode: body.netgsmUsercode,
        netgsmPassword: body.netgsmPassword,
        netgsmMsgheader: body.netgsmMsgheader,
        defaultSmsTemplate: body.defaultSmsTemplate,
        defaultReminderHours: body.defaultReminderHours,
      },
    });

    return Response.json(settings);
  } catch (error) {
    console.error("Ayarlar güncelleme hatası:", error);
    return Response.json(
      { error: "Ayarlar güncellenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}
