"use client";

import { useEffect, useState } from "react";
import { StatCard } from "@/components/dashboard/stat-card";
import { TodayList } from "@/components/dashboard/today-list";
import { MiniCalendar } from "@/components/dashboard/mini-calendar";
import { RecentAppointments } from "@/components/dashboard/recent-appointments";
import {
  CalendarDays,
  CalendarCheck,
  Clock,
  CalendarX,
  Loader2,
} from "lucide-react";

interface DashboardData {
  total: number;
  thisWeek: number;
  upcoming: number;
  cancelledThisMonth: number;
  todayAppointments: Array<{
    id: string;
    patientName: string;
    title: string;
    startTime: string;
    endTime: string;
    status: string;
  }>;
  recentAppointments: Array<{
    id: string;
    patientName: string;
    title: string;
    startTime: string;
    status: string;
    createdAt: string;
  }>;
  weekAppointments: Array<{
    id: string;
    startTime: string;
    patientName: string;
    title: string;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/appointments/stats")
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-gray-500">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-500">Veriler yüklenemedi</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Toplam Randevu"
          value={data.total}
          icon={CalendarDays}
          color="blue"
          description="Tüm zamanlar"
        />
        <StatCard
          title="Bu Hafta"
          value={data.thisWeek}
          icon={CalendarCheck}
          color="green"
          description="Bu haftaki randevular"
        />
        <StatCard
          title="Yaklaşan"
          value={data.upcoming}
          icon={Clock}
          color="amber"
          description="Önümüzdeki 48 saat"
        />
        <StatCard
          title="İptal Edilen"
          value={data.cancelledThisMonth}
          icon={CalendarX}
          color="red"
          description="Bu ay"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Today's appointments */}
        <div className="lg:col-span-2">
          <TodayList appointments={data.todayAppointments} />
        </div>

        {/* Right Column - Mini Calendar */}
        <div>
          <MiniCalendar appointments={data.weekAppointments} />
        </div>
      </div>

      {/* Recent appointments */}
      <RecentAppointments appointments={data.recentAppointments} />
    </div>
  );
}
