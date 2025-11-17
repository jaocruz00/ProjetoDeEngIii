import { Card, CardContent, CardHeader } from "./ui/card";
import { Button } from "./ui/button";
import { LayoutDashboard, UserPlus, Download, QrCode, LogOut } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { NotificationBadge } from "./NotificationBadge";

interface Coordinator {
  id: string;
  name: string;
  document: string;
  age: string;
  camp: string;
  validationCode: string;
  createdAt: string;
  event?: string;
  team?: string;
  location?: string;
  email?: string;
}

interface FormTemplate {
  id: string;
  name: string;
  description: string;
  fields: any[];
  createdAt: string;
  groupId?: string;
  groupName?: string;
  requirePayment?: boolean;
  paymentAmount?: number;
  paymentMethods?: string[];
  editionNumber?: number;
  campLogo?: string;
  campDate?: string;
}

interface CoordinatorHomeProps {
  coordinator: Coordinator;
  onNavigate: (tab: string) => void;
  onDownloadQR: () => void;
  onGenerateQR: () => void;
  onLogout?: () => void;
  userEmail?: string;
  onShowNotifications?: () => void;
}

export function CoordinatorHome({ 
  coordinator, 
  onNavigate, 
  onDownloadQR, 
  onGenerateQR,
  onLogout,
  userEmail,
  onShowNotifications
}: CoordinatorHomeProps) {
  // Buscar informações do formulário/acampamento
  const forms: FormTemplate[] = JSON.parse(localStorage.getItem("formTemplates") || "[]");
  const coordinatorForm = forms.find(f => f.groupName === coordinator.camp);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Não definida";
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header com botões */}
        {(onLogout || userEmail) && (
          <div className="flex justify-end items-center gap-2 mb-4">
            {userEmail && onShowNotifications && (
              <NotificationBadge 
                userEmail={userEmail} 
                onShowNotifications={onShowNotifications}
              />
            )}
            {onLogout && (
              <Button variant="outline" onClick={onLogout} size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            )}
          </div>
        )}
        
        {/* Card Principal */}
        <Card className="overflow-hidden border-2 border-indigo-200 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white pb-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h1 className="text-3xl">Bem-vindo!</h1>
                <p className="text-indigo-100">{coordinator.name}</p>
              </div>
              {coordinatorForm?.campLogo && (
                <div className="bg-white p-2 rounded-lg">
                  <ImageWithFallback 
                    src={coordinatorForm.campLogo} 
                    alt="Logo do Acampamento"
                    className="h-16 w-16 object-contain"
                  />
                </div>
              )}
            </div>
          </CardHeader>
          
          <CardContent className="pt-6 pb-8">
            {/* Informações do Acampamento */}
            <div className="mb-8">
              <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-lg p-6 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">ACAMPAMENTO:</p>
                    <p className="text-lg">{coordinator.camp}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">DATA:</p>
                    <p className="text-lg">{formatDate(coordinatorForm?.campDate)}</p>
                  </div>
                </div>
              </div>

              {/* Resumo das Informações */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white border-2 border-indigo-100 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Evento</p>
                  <p className="text-lg">{coordinator.event || "—"}</p>
                </div>
                <div className="bg-white border-2 border-indigo-100 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Equipe</p>
                  <p className="text-lg">{coordinator.team || "—"}</p>
                </div>
                <div className="bg-white border-2 border-indigo-100 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Local</p>
                  <p className="text-lg">{coordinator.location || "—"}</p>
                </div>
              </div>
            </div>

            {/* Botões de Ação */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button 
                size="lg" 
                className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                onClick={() => onNavigate("control")}
              >
                <LayoutDashboard className="w-6 h-6" />
                <div className="text-center">
                  <div>Painel de Controle</div>
                  <div className="text-xs opacity-90">Visualizar relatórios</div>
                </div>
              </Button>

              <Button 
                size="lg" 
                className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                onClick={() => onNavigate("register")}
              >
                <UserPlus className="w-6 h-6" />
                <div className="text-center">
                  <div>Cadastrar Participantes</div>
                  <div className="text-xs opacity-90">Novo cadastro</div>
                </div>
              </Button>

              <Button 
                size="lg" 
                variant="outline"
                className="h-auto py-6 flex flex-col items-center gap-2 border-2 border-indigo-300 hover:bg-indigo-50"
                onClick={onDownloadQR}
              >
                <Download className="w-6 h-6" />
                <div className="text-center">
                  <div>Baixar o Código</div>
                  <div className="text-xs opacity-70">Download QR Code</div>
                </div>
              </Button>

              <Button 
                size="lg" 
                variant="outline"
                className="h-auto py-6 flex flex-col items-center gap-2 border-2 border-purple-300 hover:bg-purple-50"
                onClick={onGenerateQR}
              >
                <QrCode className="w-6 h-6" />
                <div className="text-center">
                  <div>Gerar Pulseira/Crachá</div>
                  <div className="text-xs opacity-70">QR Code personalizado</div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
