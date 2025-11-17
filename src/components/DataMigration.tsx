import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Database, Upload, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner@2.0.3";
import * as supabase from "../utils/supabase/client";

export function DataMigration() {
  const [migrating, setMigrating] = useState(false);
  const [status, setStatus] = useState<{
    coordinators?: boolean;
    forms?: boolean;
    participants?: boolean;
    notifications?: boolean;
    attendance?: boolean;
  }>({});

  const migrateToSupabase = async () => {
    setMigrating(true);
    setStatus({});
    
    try {
      // 1. Migrar Coordenadores
      setStatus(prev => ({ ...prev, coordinators: false }));
      const coordinators = JSON.parse(localStorage.getItem("coordinators") || "[]");
      for (const coordinator of coordinators) {
        await supabase.createCoordinator(coordinator);
      }
      setStatus(prev => ({ ...prev, coordinators: true }));
      toast.success(`${coordinators.length} coordenadores migrados`);

      // 2. Migrar Formulários
      setStatus(prev => ({ ...prev, forms: false }));
      const forms = JSON.parse(localStorage.getItem("formTemplates") || "[]");
      for (const form of forms) {
        await supabase.createForm(form);
      }
      setStatus(prev => ({ ...prev, forms: true }));
      toast.success(`${forms.length} formulários migrados`);

      // 3. Migrar Participantes
      setStatus(prev => ({ ...prev, participants: false }));
      const participants = JSON.parse(localStorage.getItem("participants") || "[]");
      for (const participant of participants) {
        await supabase.createParticipant(participant);
      }
      setStatus(prev => ({ ...prev, participants: true }));
      toast.success(`${participants.length} participantes migrados`);

      // 4. Migrar Notificações
      setStatus(prev => ({ ...prev, notifications: false }));
      const notifications = JSON.parse(localStorage.getItem("notifications") || "[]");
      for (const notification of notifications) {
        await supabase.createNotification(notification);
      }
      setStatus(prev => ({ ...prev, notifications: true }));
      toast.success(`${notifications.length} notificações migradas`);

      // 5. Migrar Registros de Presença
      setStatus(prev => ({ ...prev, attendance: false }));
      const attendance = JSON.parse(localStorage.getItem("attendanceRecords") || "[]");
      for (const record of attendance) {
        await supabase.saveAttendance(record);
      }
      setStatus(prev => ({ ...prev, attendance: true }));
      toast.success(`${attendance.length} registros de presença migrados`);

      toast.success("Migração completa! Todos os dados foram transferidos para o Supabase.");
    } catch (error) {
      console.error("Erro na migração:", error);
      toast.error(`Erro na migração: ${error}`);
    } finally {
      setMigrating(false);
    }
  };

  const downloadBackup = () => {
    const backup = {
      coordinators: JSON.parse(localStorage.getItem("coordinators") || "[]"),
      formTemplates: JSON.parse(localStorage.getItem("formTemplates") || "[]"),
      participants: JSON.parse(localStorage.getItem("participants") || "[]"),
      notifications: JSON.parse(localStorage.getItem("notifications") || "[]"),
      attendanceRecords: JSON.parse(localStorage.getItem("attendanceRecords") || "[]"),
      timestamp: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup baixado com sucesso!");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          Migração de Dados
        </CardTitle>
        <CardDescription>
          Migre seus dados do navegador (localStorage) para o Supabase
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Importante:</strong> Antes de migrar, faça um backup dos seus dados.
            A migração transferirá todos os dados do navegador para o banco de dados na nuvem.
          </AlertDescription>
        </Alert>

        <div className="flex gap-3">
          <Button onClick={downloadBackup} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Baixar Backup
          </Button>
          
          <Button 
            onClick={migrateToSupabase} 
            disabled={migrating}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Upload className="w-4 h-4 mr-2" />
            {migrating ? "Migrando..." : "Migrar para Supabase"}
          </Button>
        </div>

        {Object.keys(status).length > 0 && (
          <div className="space-y-2 mt-4">
            <h4 className="text-sm">Status da Migração:</h4>
            <div className="space-y-1">
              {status.coordinators !== undefined && (
                <div className="flex items-center gap-2 text-sm">
                  {status.coordinators ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>Coordenadores</span>
                </div>
              )}
              {status.forms !== undefined && (
                <div className="flex items-center gap-2 text-sm">
                  {status.forms ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>Formulários</span>
                </div>
              )}
              {status.participants !== undefined && (
                <div className="flex items-center gap-2 text-sm">
                  {status.participants ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>Participantes</span>
                </div>
              )}
              {status.notifications !== undefined && (
                <div className="flex items-center gap-2 text-sm">
                  {status.notifications ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>Notificações</span>
                </div>
              )}
              {status.attendance !== undefined && (
                <div className="flex items-center gap-2 text-sm">
                  {status.attendance ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>Registros de Presença</span>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
