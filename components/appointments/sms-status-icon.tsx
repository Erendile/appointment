import { cn, getSmsStatusColor, getSmsStatusLabel } from "@/lib/utils";
import { MessageSquare, Check, X, Clock, Ban } from "lucide-react";

interface SmsStatusIconProps {
  status: string;
  className?: string;
  showLabel?: boolean;
}

const statusIcons: Record<string, React.ElementType> = {
  PENDING: Clock,
  SENT: Check,
  FAILED: X,
  DISABLED: Ban,
};

export function SmsStatusIcon({
  status,
  className,
  showLabel = false,
}: SmsStatusIconProps) {
  const Icon = statusIcons[status] || MessageSquare;
  const colorClass = getSmsStatusColor(status);

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="relative">
        <MessageSquare className={cn("h-4 w-4", colorClass)} />
        <Icon
          className={cn(
            "h-2.5 w-2.5 absolute -bottom-0.5 -right-0.5 bg-white rounded-full",
            colorClass
          )}
        />
      </div>
      {showLabel && (
        <span className={cn("text-xs font-medium", colorClass)}>
          {getSmsStatusLabel(status)}
        </span>
      )}
    </div>
  );
}
