import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { AlertCircle, Bell, X, Mail } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ScrollArea } from "./ui/scroll-area";

interface Notification {
  id: string;
  coordinatorEmail: string;
  message: string;
  formName: string;
  read: boolean;
  createdAt: string;
}

interface NotificationPopupProps {
  userEmail: string;
  forceShow?: boolean;
  onClose?: () => void;
}

export function NotificationPopup({ userEmail, forceShow, onClose }: NotificationPopupProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, [userEmail]);

  useEffect(() => {
    if (forceShow !== undefined) {
      setShowPopup(forceShow);
      if (forceShow) {
        loadNotifications();
      }
    }
  }, [forceShow]);

  const loadNotifications = () => {
    const allNotifications = JSON.parse(localStorage.getItem("notifications") || "[]");
    const userNotifications = allNotifications.filter(
      (n: Notification) => n.coordinatorEmail === userEmail && !n.read
    );

    setNotifications(userNotifications);
    
    if (userNotifications.length > 0 && forceShow === undefined) {
      setShowPopup(true);
    }
  };

  const markAsRead = (notificationId?: string) => {
    const allNotifications = JSON.parse(localStorage.getItem("notifications") || "[]");
    
    const updatedNotifications = allNotifications.map((n: Notification) => {
      if (notificationId) {
        // Marcar notificação específica como lida
        if (n.id === notificationId) {
          return { ...n, read: true };
        }
      } else {
        // Marcar todas as notificações do usuário como lidas
        if (n.coordinatorEmail === userEmail) {
          return { ...n, read: true };
        }
      }
      return n;
    });

    localStorage.setItem("notifications", JSON.stringify(updatedNotifications));
    
    if (notificationId) {
      setNotifications(notifications.filter(n => n.id !== notificationId));
    } else {
      setNotifications([]);
      setShowPopup(false);
    }
  };

  const handleClose = () => {
    markAsRead();
    setShowPopup(false);
    if (onClose) {
      onClose();
    }
  };

  if (notifications.length === 0 && !forceShow) {
    return null;
  }

  return (
    <AnimatePresence>
      {showPopup && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={handleClose}
          />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl mx-4"
          >
            <Card className="shadow-2xl border-2 border-orange-500">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-orange-100 p-3 rounded-full">
                      <Bell className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Notificações Importantes
                        <Badge className="bg-orange-600">
                          {notifications.length}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        Atualizações de formulários do administrador
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClose}
                    className="hover:bg-orange-100"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                {notifications.length === 0 ? (
                  <div className="text-center py-8">
                    <Bell className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">Nenhuma notificação nova</p>
                  </div>
                ) : (
                  <ScrollArea className="max-h-[400px] pr-4">
                    <div className="space-y-3">
                      {notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="p-4 bg-orange-50 border-l-4 border-orange-500 rounded-lg"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />
                              <p className="text-sm text-gray-900">{notification.message}</p>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-600">
                              <span className="flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                E-mail enviado
                              </span>
                              <span>•</span>
                              <span>
                                {new Date(notification.createdAt).toLocaleString('pt-BR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsRead(notification.id)}
                            className="flex-shrink-0"
                          >
                            Marcar como lida
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                    </div>
                  </ScrollArea>
                )}

                <div className="mt-6 pt-4 border-t flex justify-between items-center">
                  {notifications.length > 0 ? (
                    <>
                      <p className="text-sm text-gray-600">
                        💡 Revise os formulários antes de continuar cadastrando participantes
                      </p>
                      <Button onClick={handleClose} className="bg-orange-600 hover:bg-orange-700">
                        Entendi
                      </Button>
                    </>
                  ) : (
                    <Button onClick={handleClose} className="w-full">
                      Fechar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
