"use client";

import { formatDateTimeShort, getStatusColor, getStatusLabel } from "@/lib/utils";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";

interface Appointment {
  id: string;
  patientName: string;
  title: string;
  startTime: string;
  status: string;
  createdAt: string;
}

interface RecentAppointmentsProps {
  appointments: Appointment[];
}

export function RecentAppointments({ appointments }: RecentAppointmentsProps) {
  if (appointments.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Son Eklenen Randevular
        </h3>
        <p className="text-sm text-gray-400 text-center py-8">
          Henüz randevu eklenmemiş
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Son Eklenen Randevular
        </h3>
        <Link
          href="/appointments"
          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 transition-colors"
        >
          Tümü
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="space-y-3">
        {appointments.map((apt) => (
          <Link
            key={apt.id}
            href={`/appointments/${apt.id}`}
            className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-all group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-blue-600">
                  {apt.patientName.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {apt.patientName}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Clock className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {formatDateTimeShort(apt.startTime)}
                  </span>
                </div>
              </div>
            </div>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${getStatusColor(apt.status)}`}
            >
              {getStatusLabel(apt.status)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
