import prisma from "@/lib/prisma";
import { DEFAULT_USER_ID } from "@/lib/utils";
import {
  type AppointmentCreateInput,
  type AppointmentUpdateInput,
} from "@/lib/validations";
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  addHours,
  startOfMonth,
  endOfMonth,
} from "date-fns";

// Ensure default user exists
export async function ensureDefaultUser() {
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
}

export async function getAppointments(params: {
  page?: number;
  limit?: number;
  status?: string;
  smsStatus?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  past?: boolean;
}) {
  const {
    page = 1,
    limit = 20,
    status,
    smsStatus,
    search,
    startDate,
    endDate,
    past,
  } = params;

  // ✅ Prisma v6: tip namespace'i kaldırıldı, IDE hatasını önlemek için any kullanıldı
  const where: any = {
    userId: DEFAULT_USER_ID,
  };

  if (status) {
    where!.status = status as "SCHEDULED" | "COMPLETED" | "CANCELLED";
  }

  if (smsStatus) {
    where!.smsStatus = smsStatus as "PENDING" | "SENT" | "FAILED" | "DISABLED";
  }

  if (search) {
    where!.OR = [
      { patientName: { contains: search, mode: "insensitive" } },
      { title: { contains: search, mode: "insensitive" } },
    ];
  }

  if (startDate || endDate) {
    where!.startTime = {};
    if (startDate) {
      (where!.startTime as { gte?: Date; lte?: Date }).gte = new Date(startDate);
    }
    if (endDate) {
      (where!.startTime as { gte?: Date; lte?: Date }).lte = new Date(endDate);
    }
  }

  if (past) {
    where!.startTime = { lt: new Date() };
  } else if (past === false) {
    where!.startTime = { gte: startOfDay(new Date()) };
  }

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      orderBy: { startTime: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.appointment.count({ where }),
  ]);

  return {
    appointments,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getAppointmentById(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
  });
}

export async function createAppointment(data: AppointmentCreateInput) {
  await ensureDefaultUser();

  return prisma.appointment.create({
    data: {
      userId: DEFAULT_USER_ID,
      patientName: data.patientName,
      patientPhone: data.patientPhone,
      patientNote: data.patientNote || null,
      title: data.title,
      description: data.description || null,
      startTime: new Date(data.startTime),
      endTime: new Date(data.endTime),
      smsEnabled: data.smsEnabled,
      smsReminderHours: data.smsReminderHours,
      smsStatus: data.smsEnabled ? "PENDING" : "DISABLED",
    },
  });
}

export async function updateAppointment(
  id: string,
  data: AppointmentUpdateInput
) {
  // ✅ Prisma v6: IDE hatasını önlemek için updateData any olarak tanımlandı
  const updateData: any = {};

  if (data.patientName !== undefined) updateData.patientName = data.patientName;
  if (data.patientPhone !== undefined) updateData.patientPhone = data.patientPhone;
  if (data.patientNote !== undefined) updateData.patientNote = data.patientNote || null;
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description || null;
  if (data.startTime !== undefined) {
    updateData.startTime = new Date(data.startTime);
    if (data.smsEnabled !== false) {
      updateData.smsSentAt = null;
      updateData.smsStatus = "PENDING";
    }
  }
  if (data.endTime !== undefined) updateData.endTime = new Date(data.endTime);
  if (data.smsEnabled !== undefined) {
    updateData.smsEnabled = data.smsEnabled;
    if (!data.smsEnabled) {
      updateData.smsStatus = "DISABLED";
    } else if (data.startTime === undefined) {
      const existing = await prisma.appointment.findUnique({ where: { id } });
      if (existing && !existing.smsSentAt) {
        updateData.smsStatus = "PENDING";
      }
    }
  }
  if (data.smsReminderHours !== undefined) updateData.smsReminderHours = data.smsReminderHours;
  if (data.status !== undefined) {
    updateData.status = data.status;
    if (data.status === "CANCELLED") {
      updateData.smsStatus = "DISABLED";
    }
  }

  return prisma.appointment.update({
    where: { id },
    data: updateData,
  });
}

export async function cancelAppointment(id: string) {
  return prisma.appointment.update({
    where: { id },
    data: {
      status: "CANCELLED",
      smsStatus: "DISABLED",
    },
  });
}

export async function getAppointmentStats() {
  await ensureDefaultUser();

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const upcoming48h = addHours(now, 48);

  const weekAppointmentsQuery = prisma.appointment.findMany({
    where: {
      userId: DEFAULT_USER_ID,
      startTime: { gte: startOfDay(now), lte: addHours(now, 7 * 24) },
      status: "SCHEDULED",
    },
    orderBy: { startTime: "asc" },
  });

  const [total, thisWeek, upcoming, cancelledThisMonth, todayAppointments, recentAppointments, weekAppointments] =
    await Promise.all([
      prisma.appointment.count({ where: { userId: DEFAULT_USER_ID } }),
      prisma.appointment.count({
        where: { userId: DEFAULT_USER_ID, startTime: { gte: weekStart, lte: weekEnd } },
      }),
      prisma.appointment.count({
        where: { userId: DEFAULT_USER_ID, startTime: { gte: now, lte: upcoming48h }, status: "SCHEDULED" },
      }),
      prisma.appointment.count({
        where: { userId: DEFAULT_USER_ID, status: "CANCELLED", updatedAt: { gte: monthStart, lte: monthEnd } },
      }),
      prisma.appointment.findMany({
        where: { userId: DEFAULT_USER_ID, startTime: { gte: todayStart, lte: todayEnd } },
        orderBy: { startTime: "asc" },
      }),
      prisma.appointment.findMany({
        where: { userId: DEFAULT_USER_ID },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      weekAppointmentsQuery,
    ]);

  return { total, thisWeek, upcoming, cancelledThisMonth, todayAppointments, recentAppointments, weekAppointments };
}

export async function getWeekAppointments() {
  const now = new Date();
  const weekEnd = addHours(now, 7 * 24);

  return prisma.appointment.findMany({
    where: {
      userId: DEFAULT_USER_ID,
      startTime: { gte: startOfDay(now), lte: weekEnd },
      status: "SCHEDULED",
    },
    orderBy: { startTime: "asc" },
  });
}