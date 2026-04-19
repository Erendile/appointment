"use client";

import { format, addDays, startOfDay, isSameDay } from "date-fns";
import { tr } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Appointment {
  id: string;
  startTime: string;
  patientName: string;
  title: string;
}

interface MiniCalendarProps {
  appointments: Appointment[];
}

export function MiniCalendar({ appointments }: MiniCalendarProps) {
  const today = startOfDay(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  const getDayAppointments = (day: Date) => {
    return appointments.filter((apt) =>
      isSameDay(new Date(apt.startTime), day)
    );
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Önümüzdeki 7 Gün
      </h3>
      <div className="space-y-2">
        {days.map((day) => {
          const dayAppts = getDayAppointments(day);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl transition-all",
                isToday
                  ? "bg-blue-50 border border-blue-100"
                  : "hover:bg-gray-50"
              )}
            >
              <div
                className={cn(
                  "flex-shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center",
                  isToday ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
                )}
              >
                <span className="text-xs font-medium leading-none">
                  {format(day, "EEE", { locale: tr })}
                </span>
                <span className="text-lg font-bold leading-none mt-0.5">
                  {format(day, "d")}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                {dayAppts.length > 0 ? (
                  <div className="space-y-1">
                    {dayAppts.slice(0, 2).map((apt) => (
                      <p
                        key={apt.id}
                        className="text-xs text-gray-600 truncate"
                      >
                        <span className="font-medium">
                          {format(new Date(apt.startTime), "HH:mm")}
                        </span>{" "}
                        - {apt.patientName}
                      </p>
                    ))}
                    {dayAppts.length > 2 && (
                      <p className="text-xs text-blue-500 font-medium">
                        +{dayAppts.length - 2} daha
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">Randevu yok</p>
                )}
              </div>
              <div
                className={cn(
                  "flex-shrink-0 h-7 min-w-[28px] rounded-full flex items-center justify-center text-xs font-semibold",
                  dayAppts.length > 0
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-50 text-gray-400"
                )}
              >
                {dayAppts.length}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
