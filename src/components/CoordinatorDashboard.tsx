import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Textarea } from "./ui/textarea";
import { FileText, LogOut, UserPlus, Users, Check } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { PaymentPage } from "./PaymentPage";
import { PaymentSuccess } from "./PaymentSuccess";
import { NotificationPopup } from "./NotificationPopup";
import { NotificationBadge } from "./NotificationBadge";
import { ControlPanel } from "./ControlPanel";
import { CoordinatorHome } from "./CoordinatorHome";
import { QRCodeDisplay } from "./QRCodeDisplay";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";

interface FormField {
  id: string;
  type: string;
  label: string;
  required: boolean;
  options?: string[];
}

interface FormTemplate {
  id: string;
  name: string;
  description: string;
  fields: FormField[];
  createdAt: string;
  groupId?: string;
  groupName?: string;
  requirePayment?: boolean;
  paymentAmount?: number;
  paymentMethods?: string[];
  editionNumber?: number;
}

interface Participant {
  id: string;
  formId: string;
  formName: string;
  cpf: string; // CPF como chave primária
  data: Record<string, any>;
  createdAt: string;
  createdBy: string;
  paymentStatus?: "pending" | "paid";
  paymentMethod?: string;
  participantCode?: string;
}

interface CoordinatorDashboardProps {
  userEmail: string;
  onLogout: () => void;
}

export function CoordinatorDashboard({ userEmail, onLogout }: CoordinatorDashboardProps) {
  const [forms, setForms] = useState<FormTemplate[]>([]);
  const [selectedForm, setSelectedForm] = useState<FormTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [cpf, setCpf] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [pendingParticipant, setPendingParticipant] = useState<Participant | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [completedParticipant, setCompletedParticipant] = useState<Participant | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [currentTab, setCurrentTab] = useState("home");
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadForms();
    loadParticipants();
  }, []);

  // Buscar informações do coordenador logado
  const getCurrentCoordinator = () => {
    const coordinators = JSON.parse(localStorage.getItem("coordinators") || "[]");
    
    // Primeiro tenta buscar pelo email
    let coordinator = coordinators.find((c: any) => c.email && c.email.toLowerCase() === userEmail.toLowerCase());
    
    // Se não encontrar pelo email, pega o primeiro coordenador (para testes)
    if (!coordinator && coordinators.length > 0) {
      coordinator = coordinators[0];
    }
    
    return coordinator;
  };

  const currentCoordinator = getCurrentCoordinator();

  const loadForms = () => {
    const saved = localStorage.getItem("formTemplates");
    if (saved) {
      setForms(JSON.parse(saved));
    }
  };

  const loadParticipants = () => {
    const saved = localStorage.getItem("participants");
    if (saved) {
      const allParticipants = JSON.parse(saved);
      // Filtrar participantes criados por este coordenador
      setParticipants(allParticipants.filter((p: Participant) => p.createdBy === userEmail));
    }
  };

  const handleFormSelect = (formId: string) => {
    const form = forms.find((f) => f.id === formId);
    if (form) {
      setSelectedForm(form);
      setFormData({});
      setCpf("");
    }
  };

  const formatCPF = (value: string) => {
    // Remove tudo que não é dígito
    const numbers = value.replace(/\D/g, "");
    
    // Aplica a máscara de CPF: xxx.xxx.xxx-xx
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
  };

  const handleCpfChange = (value: string) => {
    const formatted = formatCPF(value);
    setCpf(formatted);
  };

  const handleCpfBlur = () => {
    if (!cpf || cpf.replace(/\D/g, "").length !== 11) return;

    // Buscar participantes com este CPF no banco de dados
    const allParticipants = JSON.parse(localStorage.getItem("participants") || "[]");
    const existingParticipant = allParticipants.find((p: Participant) => p.cpf === cpf);

    if (existingParticipant && selectedForm) {
      // Auto-completar campos com mesmos nomes
      const autoFilledData: Record<string, any> = {};
      
      selectedForm.fields.forEach((field) => {
        // Buscar campo com o mesmo label no participante existente
        const existingFieldId = Object.keys(existingParticipant.data).find((key) => {
          const existingForm = forms.find((f) => f.id === existingParticipant.formId);
          const existingField = existingForm?.fields.find((f) => f.id === key);
          return existingField?.label.toLowerCase() === field.label.toLowerCase();
        });

        if (existingFieldId && existingParticipant.data[existingFieldId]) {
          autoFilledData[field.id] = existingParticipant.data[existingFieldId];
        }
      });

      if (Object.keys(autoFilledData).length > 0) {
        setFormData(autoFilledData);
        toast.info(`Dados encontrados para o CPF ${cpf}. Campos preenchidos automaticamente.`);
      }
    }
  };

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData({ ...formData, [fieldId]: value });
  };

  const handleCheckboxChange = (fieldId: string, option: string, checked: boolean) => {
    const currentValues = formData[fieldId] || [];
    if (checked) {
      setFormData({ ...formData, [fieldId]: [...currentValues, option] });
    } else {
      setFormData({
        ...formData,
        [fieldId]: currentValues.filter((v: string) => v !== option),
      });
    }
  };

  const generateParticipantCode = () => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const digits = "0123456789";
    
    const letter1 = letters[Math.floor(Math.random() * letters.length)];
    const letter2 = letters[Math.floor(Math.random() * letters.length)];
    const digit1 = digits[Math.floor(Math.random() * digits.length)];
    const digit2 = digits[Math.floor(Math.random() * digits.length)];
    const digit3 = digits[Math.floor(Math.random() * digits.length)];
    const digit4 = digits[Math.floor(Math.random() * digits.length)];
    
    return `${letter1}${letter2}${digit1}${digit2}${digit3}${digit4}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedForm) return;

    // Validar CPF
    if (!cpf || cpf.replace(/\D/g, "").length !== 11) {
      toast.error("Por favor, preencha um CPF válido");
      return;
    }

    // Validar campos obrigatórios
    const missingFields = selectedForm.fields.filter(
      (field) => field.required && !formData[field.id]
    );

    if (missingFields.length > 0) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    // Verificar se CPF já está cadastrado NESTE formulário específico
    const allParticipants = JSON.parse(localStorage.getItem("participants") || "[]");
    const cpfExistsInForm = allParticipants.some(
      (p: Participant) => p.cpf === cpf && p.formId === selectedForm.id
    );

    if (cpfExistsInForm) {
      toast.error("Este CPF já está cadastrado neste formulário");
      return;
    }

    const newParticipant: Participant = {
      id: Date.now().toString(),
      formId: selectedForm.id,
      formName: selectedForm.name,
      cpf: cpf,
      data: formData,
      createdAt: new Date().toISOString(),
      createdBy: userEmail,
      paymentStatus: selectedForm.requirePayment ? "pending" : "paid",
      participantCode: generateParticipantCode(),
    };

    // Se requer pagamento, mostrar tela de pagamento
    if (selectedForm.requirePayment) {
      setPendingParticipant(newParticipant);
      setShowPayment(true);
    } else {
      // Salvar participante diretamente se for gratuito
      saveParticipant(newParticipant);
      setFormData({});
      setCpf("");
      toast.success("Participante cadastrado com sucesso!");
    }
  };

  const saveParticipant = (participant: Participant) => {
    const existingParticipants = JSON.parse(localStorage.getItem("participants") || "[]");
    existingParticipants.push(participant);
    localStorage.setItem("participants", JSON.stringify(existingParticipants));
    setParticipants([...participants, participant]);
  };

  const handlePaymentComplete = (paymentMethod: string) => {
    if (!pendingParticipant) return;

    const completedParticipant = {
      ...pendingParticipant,
      paymentStatus: "paid" as const,
      paymentMethod,
    };

    saveParticipant(completedParticipant);
    setShowPayment(false);
    setCompletedParticipant(completedParticipant);
    setShowSuccess(true);
    setFormData({});
    setCpf("");
  };

  const handleClosePayment = () => {
    setShowPayment(false);
    setPendingParticipant(null);
  };

  const handleCloseSuccess = () => {
    setShowSuccess(false);
    setCompletedParticipant(null);
  };

  const renderField = (field: FormField) => {
    switch (field.type) {
      case "text":
      case "email":
      case "phone":
        return (
          <Input
            type={field.type}
            placeholder={`Digite ${field.label.toLowerCase()}`}
            value={formData[field.id] || ""}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        );

      case "number":
        return (
          <Input
            type="number"
            placeholder={`Digite ${field.label.toLowerCase()}`}
            value={formData[field.id] || ""}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        );

      case "date":
        return (
          <Input
            type="date"
            value={formData[field.id] || ""}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        );

      case "textarea":
        return (
          <Textarea
            placeholder={`Digite ${field.label.toLowerCase()}`}
            value={formData[field.id] || ""}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="min-h-[100px]"
          />
        );

      case "select":
        return (
          <Select
            value={formData[field.id] || ""}
            onValueChange={(value) => handleFieldChange(field.id, value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma opção" />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "checkbox":
        return (
          <div className="space-y-2">
            {field.options?.map((option) => (
              <div key={option} className="flex items-center space-x-2">
                <Checkbox
                  id={`${field.id}-${option}`}
                  checked={(formData[field.id] || []).includes(option)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange(field.id, option, checked as boolean)
                  }
                />
                <Label htmlFor={`${field.id}-${option}`} className="cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </div>
        );

      case "age-range":
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-gray-600">Idade mínima</Label>
              <Input
                type="number"
                placeholder="Min"
                value={formData[field.id]?.min || ""}
                onChange={(e) =>
                  handleFieldChange(field.id, { ...formData[field.id], min: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="text-sm text-gray-600">Idade máxima</Label>
              <Input
                type="number"
                placeholder="Max"
                value={formData[field.id]?.max || ""}
                onChange={(e) =>
                  handleFieldChange(field.id, { ...formData[field.id], max: e.target.value })
                }
              />
            </div>
          </div>
        );

      default:
        return (
          <Input
            placeholder={`Digite ${field.label.toLowerCase()}`}
            value={formData[field.id] || ""}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        );
    }
  };

  const getFieldValue = (participant: Participant, fieldId: string) => {
    const value = participant.data[fieldId];
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    if (typeof value === "object" && value !== null) {
      return `${value.min || ""} - ${value.max || ""}`;
    }
    return value || "-";
  };

  const handleDownloadQR = () => {
    if (!currentCoordinator) {
      toast.error("Coordenador não encontrado");
      return;
    }
    setShowQRDialog(true);
  };

  const handleGenerateQR = () => {
    if (!currentCoordinator) {
      toast.error("Coordenador não encontrado");
      return;
    }
    setShowQRDialog(true);
  };

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
  };

  return (
    <div className={`min-h-screen ${currentTab === "home" ? "" : "bg-gradient-to-br from-green-50 to-emerald-100 p-4 md:p-8"}`}>
      {/* Popup de Notificações */}
      <NotificationPopup 
        userEmail={userEmail} 
        forceShow={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      {/* Dialog do QR Code */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Código de Validação</DialogTitle>
            <DialogDescription>
              QR Code do coordenador
            </DialogDescription>
          </DialogHeader>
          {currentCoordinator && (
            <QRCodeDisplay coordinator={currentCoordinator} />
          )}
        </DialogContent>
      </Dialog>
      
      <div className="max-w-7xl mx-auto">
        {currentTab !== "home" && (
          <div className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-gray-900">Painel do Coordenador</h1>
                <p className="text-gray-600">Cadastro de participantes</p>
                <p className="text-sm text-gray-500 mt-1">Logado como: {userEmail}</p>
              </div>
              <div className="flex gap-2">
                <NotificationBadge 
                  userEmail={userEmail} 
                  onShowNotifications={() => setShowNotifications(true)}
                />
                <Button variant="outline" onClick={onLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              </div>
            </div>
          </div>
        )}

        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
          {currentTab !== "home" && (
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="home">Início</TabsTrigger>
              <TabsTrigger value="register">Cadastrar Participante</TabsTrigger>
              <TabsTrigger value="list">Participantes Cadastrados</TabsTrigger>
              <TabsTrigger value="control">Painel de Controle</TabsTrigger>
            </TabsList>
          )}

          <TabsContent value="home" className="mt-0">
            {currentCoordinator ? (
              <CoordinatorHome 
                coordinator={currentCoordinator}
                onNavigate={handleNavigate}
                onDownloadQR={handleDownloadQR}
                onGenerateQR={handleGenerateQR}
                onLogout={onLogout}
                userEmail={userEmail}
                onShowNotifications={() => setShowNotifications(true)}
              />
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">Coordenador não encontrado</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="register" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Formulários
                  </CardTitle>
                  <CardDescription>Selecione um formulário</CardDescription>
                </CardHeader>
                <CardContent>
                  {forms.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500 text-sm">
                        Nenhum formulário disponível
                      </p>
                      <p className="text-gray-400 text-xs mt-1">
                        Aguarde o superior criar formulários
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {forms.map((form) => (
                        <div
                          key={form.id}
                          onClick={() => handleFormSelect(form.id)}
                          className={`p-4 rounded-lg border cursor-pointer transition-all ${
                            selectedForm?.id === form.id
                              ? "bg-green-50 border-green-500"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <h4 className="text-gray-900">{form.name}</h4>
                          {form.description && (
                            <p className="text-sm text-gray-600 mt-1">{form.description}</p>
                          )}
                          <div className="flex flex-wrap gap-2 mt-2">
                            <Badge variant="secondary">
                              {form.fields.length} campos
                            </Badge>
                            {form.groupName && (
                              <Badge variant="outline">{form.groupName}</Badge>
                            )}
                            {form.requirePayment ? (
                              <Badge className="bg-green-600">
                                R$ {form.paymentAmount?.toFixed(2)}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-green-600">
                                Gratuito
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5" />
                    {selectedForm ? selectedForm.name : "Cadastro de Participante"}
                  </CardTitle>
                  <CardDescription>
                    {selectedForm
                      ? "Preencha os dados do participante"
                      : "Selecione um formulário para começar"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!selectedForm ? (
                    <div className="text-center py-12">
                      <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                      <p className="text-gray-500">
                        Selecione um formulário na lista ao lado
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Campo CPF - Sempre primeiro e obrigatório */}
                      <div className="space-y-2 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                        <Label className="flex items-center gap-2">
                          CPF do Participante
                          <span className="text-red-500">*</span>
                          <Badge variant="outline" className="text-xs">Obrigatório</Badge>
                        </Label>
                        <Input
                          type="text"
                          placeholder="000.000.000-00"
                          value={cpf}
                          onChange={(e) => handleCpfChange(e.target.value)}
                          onBlur={handleCpfBlur}
                          maxLength={14}
                          className="bg-white"
                        />
                        <p className="text-xs text-gray-600">
                          💡 Se o CPF já estiver cadastrado, os dados serão preenchidos automaticamente
                        </p>
                      </div>

                      {selectedForm.fields.map((field) => (
                        <div key={field.id} className="space-y-2">
                          <Label>
                            {field.label}
                            {field.required && <span className="text-red-500 ml-1">*</span>}
                          </Label>
                          {renderField(field)}
                        </div>
                      ))}

                      <Button type="submit" className="w-full">
                        <Check className="w-4 h-4 mr-2" />
                        Cadastrar Participante
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="list" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Participantes Cadastrados
                </CardTitle>
                <CardDescription>
                  Total de participantes: {participants.length}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {participants.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">Nenhum participante cadastrado ainda</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {participants.map((participant) => (
                      <Card key={participant.id} className="border-l-4 border-l-green-500">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-base">{participant.formName}</CardTitle>
                              <CardDescription>
                                CPF: {participant.cpf} | Cadastrado em: {new Date(participant.createdAt).toLocaleString()}
                              </CardDescription>
                            </div>
                            <div className="flex gap-2">
                              {participant.participantCode && (
                                <Badge variant="outline">{participant.participantCode}</Badge>
                              )}
                              {participant.paymentStatus === "paid" ? (
                                <Badge className="bg-green-600">PAGO</Badge>
                              ) : (
                                <Badge variant="secondary">PENDENTE</Badge>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* Mostrar CPF primeiro */}
                            <div className="space-y-1 bg-blue-50 p-3 rounded-lg border border-blue-200">
                              <p className="text-sm text-gray-600">CPF</p>
                              <p className="text-gray-900">{participant.cpf}</p>
                            </div>
                            
                            {Object.entries(participant.data).map(([key, value]) => {
                              const field = forms
                                .find((f) => f.id === participant.formId)
                                ?.fields.find((f) => f.id === key);
                              
                              return (
                                <div key={key} className="space-y-1">
                                  <p className="text-sm text-gray-600">{field?.label || key}</p>
                                  <p className="text-gray-900">
                                    {Array.isArray(value)
                                      ? value.join(", ")
                                      : typeof value === "object"
                                      ? `${value.min || ""} - ${value.max || ""}`
                                      : value || "-"}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="control" className="mt-6">
            <ControlPanel userEmail={userEmail} />
          </TabsContent>
        </Tabs>

        {/* Modais de Pagamento e Sucesso */}
        {showPayment && pendingParticipant && selectedForm && (
          <PaymentPage
            participant={pendingParticipant}
            formData={pendingParticipant.data}
            amount={selectedForm.paymentAmount || 0}
            paymentMethods={selectedForm.paymentMethods || []}
            onPaymentComplete={handlePaymentComplete}
            onClose={handleClosePayment}
          />
        )}

        {showSuccess && completedParticipant && selectedForm && (
          <PaymentSuccess
            participant={completedParticipant}
            participantCode={completedParticipant.participantCode || ""}
            participantName={
              Object.entries(completedParticipant.data).find(
                ([key]) => key.toLowerCase().includes("nome")
              )?.[1] as string || "Participante"
            }
            paymentMethod={completedParticipant.paymentMethod || ""}
            amount={selectedForm.paymentAmount || 0}
            onClose={handleCloseSuccess}
          />
        )}
      </div>
    </div>
  );
}
