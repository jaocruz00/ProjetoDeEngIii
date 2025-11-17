import { useEffect, useState } from "react";
import { Badge } from "./ui/badge";
import { Bell } from "lucide-react";
import { Button } from "./ui/button";

interface NotificationBadgeProps {
  userEmail: string;
  onShowNotifications?: () => void;
}

export function NotificationBadge({ userEmail, onShowNotifications }: NotificationBadgeProps) {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const checkNotifications = () => {
      const allNotifications = JSON.parse(localStorage.getItem("notifications") || "[]");
      const unread = allNotifications.filter(
        (n: any) => n.coordinatorEmail === userEmail && !n.read
      );
      setUnreadCount(unread.length);
    };

    checkNotifications();

    // Verificar periodicamente por novas notificações
    const interval = setInterval(checkNotifications, 5000);

    return () => clearInterval(interval);
  }, [userEmail]);

  return (
    <Button
      variant="outline"
      size="sm"
      className="relative"
      onClick={onShowNotifications}
    >
      <Bell className="w-4 h-4 mr-2" />
      Notificações
      {unreadCount > 0 && (
        <Badge className="ml-2 bg-orange-600 animate-pulse">
          {unreadCount}
        </Badge>
      )}
    </Button>
  );
}
