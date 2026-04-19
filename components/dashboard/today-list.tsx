"use client";

import { formatTime, getStatusColor, getStatusLabel } from "@/lib/utils";
import { Clock, User } from "lucide-react";
import Link from "next/link";

interface Appointment {
  id: string;
  patientName: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
}

interface TodayListProps {
  appointments: Appointment[];
}

export function TodayList({ appointments }: TodayListProps) {
  if (appointments.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Bugünkü Randevular
        </h3>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
            <CalendarIcon className="h-8 w-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-sm">Bugün randevu bulunmuyor</p>
          <Link
            href="/appointments/new"
            className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            Yeni randevu oluştur →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Bugünkü Randevular
        </h3>
        <span className="text-sm text-gray-400">{appointments.length} randevu</span>
      </div>
      <div className="space-y-3">
        {appointments.map((apt) => (
          <Link
            key={apt.id}
            href={`/appointments/${apt.id}`}
            className="flex items-center gap-4 p-4 rounded-xl bg-gray-50/50 hover:bg-blue-50/50 border border-gray-100 hover:border-blue-100 transition-all duration-200 group"
          >
            <div className="flex-shrink-0 flex flex-col items-center justify-center h-14 w-14 rounded-xl bg-white shadow-sm border border-gray-100 group-hover:border-blue-200 transition-colors">
              <span className="text-lg font-bold text-gray-900">
                {formatTime(apt.startTime)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-gray-400" />
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {apt.patientName}
                </p>
              </div>
              <p className="text-xs text-gray-500 mt-0.5 truncate">{apt.title}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Clock className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">
                {formatTime(apt.startTime)} - {formatTime(apt.endTime)}
              </span>
            </div>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${getStatusColor(apt.status)}`}
            >
              {getStatusLabel(apt.status)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
      />
    </svg>
  );
}
