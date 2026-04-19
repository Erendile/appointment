"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Settings as SettingsIcon,
  Key,
  MessageSquare,
  Clock,
  Save,
  Loader2,
  TestTube,
} from "lucide-react";

interface SettingsData {
  netgsmUsercode: string;
  netgsmPassword: string;
  netgsmMsgheader: string;
  defaultSmsTemplate: string;
  defaultReminderHours: number;
}

const reminderOptions = [
  { value: "1", label: "1 saat önce" },
  { value: "2", label: "2 saat önce" },
  { value: "4", label: "4 saat önce" },
  { value: "6", label: "6 saat önce" },
  { value: "12", label: "12 saat önce" },
  { value: "24", label: "24 saat önce" },
  { value: "48", label: "48 saat önce" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>({
    netgsmUsercode: "",
    netgsmPassword: "",
    netgsmMsgheader: "",
    defaultSmsTemplate:
      "Sayın {hastaAdı}, {tarih} tarihinde saat {saat}'deki randevunuzu hatırlatmak isteriz. Sorularınız için bizi arayabilirsiniz. İyi günler dileriz.",
    defaultReminderHours: 24,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingPhone, setTestingPhone] = useState("");
  const [testingSms, setTestingSms] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        setSettings({
          netgsmUsercode: data.netgsmUsercode || "",
          netgsmPassword: data.netgsmPassword || "",
          netgsmMsgheader: data.netgsmMsgheader || "",
          defaultSmsTemplate: data.defaultSmsTemplate || settings.defaultSmsTemplate,
          defaultReminderHours: data.defaultReminderHours || 24,
        });
      })
      .catch(() => toast.error("Ayarlar yüklenemedi"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        toast.success("Ayarlar kaydedildi");
      } else {
        toast.error("Ayarlar kaydedilemedi");
      }
    } catch {
      toast.error("Bir hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  const handleTestSms = async () => {
    if (!testingPhone) {
      toast.error("Test numarası giriniz");
      return;
    }

    setTestingSms(true);
    try {
      const res = await fetch("/api/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: testingPhone,
          message: "Bu bir test SMS mesajıdır. Psikiyatri Klinik Yönetim Sistemi.",
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Test SMS gönderildi");
      } else {
        toast.error(data.message || "SMS gönderilemedi");
      }
    } catch {
      toast.error("SMS gönderilirken hata oluştu");
    } finally {
      setTestingSms(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <p className="text-sm text-gray-500">
          SMS ayarlarını ve varsayılan tercihleri yapılandırın
        </p>
      </div>

      {/* Netgsm API Settings */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Key className="h-5 w-5 text-blue-600" />
          Netgsm API Bilgileri
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="netgsmUsercode">Kullanıcı Kodu (Usercode)</Label>
            <Input
              id="netgsmUsercode"
              value={settings.netgsmUsercode}
              onChange={(e) =>
                setSettings((s) => ({ ...s, netgsmUsercode: e.target.value }))
              }
              placeholder="Netgsm kullanıcı kodunuz"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="netgsmPassword">Şifre</Label>
            <Input
              id="netgsmPassword"
              type="password"
              value={settings.netgsmPassword}
              onChange={(e) =>
                setSettings((s) => ({ ...s, netgsmPassword: e.target.value }))
              }
              placeholder="Netgsm şifreniz"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="netgsmMsgheader">
              Mesaj Başlığı (Sender ID)
            </Label>
            <Input
              id="netgsmMsgheader"
              value={settings.netgsmMsgheader}
              onChange={(e) =>
                setSettings((s) => ({ ...s, netgsmMsgheader: e.target.value }))
              }
              placeholder="Ör: KLINIKADINIZ"
            />
          </div>
        </div>

        {/* Test SMS */}
        <div className="mt-6 p-4 bg-gray-50 rounded-xl">
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <TestTube className="h-4 w-4" />
            SMS Test
          </h4>
          <div className="flex gap-2">
            <Input
              value={testingPhone}
              onChange={(e) => setTestingPhone(e.target.value)}
              placeholder="05XX XXX XX XX"
              className="max-w-xs"
            />
            <Button
              onClick={handleTestSms}
              disabled={testingSms}
              variant="outline"
              size="sm"
            >
              {testingSms ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Test Gönder"
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* SMS Template */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-blue-600" />
          Varsayılan SMS Şablonu
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="smsTemplate">Şablon Metni</Label>
            <Textarea
              id="smsTemplate"
              value={settings.defaultSmsTemplate}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  defaultSmsTemplate: e.target.value,
                }))
              }
              rows={4}
              placeholder="SMS şablon metni..."
            />
            <p className="text-xs text-gray-400">
              Kullanılabilir değişkenler:{" "}
              <code className="bg-gray-100 px-1 py-0.5 rounded text-blue-600">
                {"{hastaAdı}"}
              </code>{" "}
              <code className="bg-gray-100 px-1 py-0.5 rounded text-blue-600">
                {"{tarih}"}
              </code>{" "}
              <code className="bg-gray-100 px-1 py-0.5 rounded text-blue-600">
                {"{saat}"}
              </code>
            </p>
          </div>
        </div>
      </div>

      {/* Default Reminder Hours */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-600" />
          Varsayılan Hatırlatma Süresi
        </h3>
        <div className="space-y-2">
          <Label>Randevudan ne kadar önce SMS gönderilsin?</Label>
          <Select
            value={String(settings.defaultReminderHours)}
            onValueChange={(value) =>
              setSettings((s) => ({
                ...s,
                defaultReminderHours: parseInt(value ?? "24"),
              }))
            }
          >
            <SelectTrigger className="max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {reminderOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="px-8 bg-blue-600 hover:bg-blue-700"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Kaydediliyor...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Ayarları Kaydet
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
