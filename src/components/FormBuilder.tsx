import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Badge } from "./ui/badge";
import { FileText, Plus, Trash2, Save, Eye, Edit, AlertCircle, Copy } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";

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
  campLogo?: string;
  campDate?: string;
}

const FIELD_TYPES = [
  { value: "text", label: "Texto Curto" },
  { value: "textarea", label: "Texto Longo" },
  { value: "number", label: "Número" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Telefone" },
  { value: "date", label: "Data" },
  { value: "select", label: "Seleção Única" },
  { value: "checkbox", label: "Múltipla Escolha" },
  { value: "age-range", label: "Filtro de Idade" },
];

export function FormBuilder() {
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [groupName, setGroupName] = useState("");
  const [campDate, setCampDate] = useState("");
  const [campLogo, setCampLogo] = useState("");
  const [requirePayment, setRequirePayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<string[]>([]);
  const [fields, setFields] = useState<FormField[]>([]);
  const [currentField, setCurrentField] = useState({
    type: "",
    label: "",
    required: false,
    options: "",
  });
  const [showPreview, setShowPreview] = useState(false);
  const [savedForms, setSavedForms] = useState<FormTemplate[]>(() => {
    const saved = localStorage.getItem("formTemplates");
    return saved ? JSON.parse(saved) : [];
  });
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [showEditWarning, setShowEditWarning] = useState(false);
  const [formToEdit, setFormToEdit] = useState<FormTemplate | null>(null);
  const [showAddEditionDialog, setShowAddEditionDialog] = useState(false);
  const [formToAddEdition, setFormToAddEdition] = useState<FormTemplate | null>(null);
  
  const paymentMethods = [
    { id: "pix", label: "PIX" },
    { id: "card", label: "Cartão de Crédito/Débito" },
    { id: "boleto", label: "Boleto Bancário" },
    { id: "cash", label: "Dinheiro (Presencial)" },
  ];

  const addField = () => {
    if (!currentField.type || !currentField.label) {
      toast.error("Por favor, preencha o tipo e o rótulo do campo");
      return;
    }

    const newField: FormField = {
      id: Date.now().toString(),
      type: currentField.type,
      label: currentField.label,
      required: currentField.required,
      options: currentField.options
        ? currentField.options.split(",").map((opt) => opt.trim())
        : undefined,
    };

    setFields([...fields, newField]);
    setCurrentField({ type: "", label: "", required: false, options: "" });
    toast.success("Campo adicionado ao formulário");
  };

  const removeField = (id: string) => {
    setFields(fields.filter((field) => field.id !== id));
  };

  const togglePaymentMethod = (methodId: string) => {
    if (selectedPaymentMethods.includes(methodId)) {
      setSelectedPaymentMethods(selectedPaymentMethods.filter(m => m !== methodId));
    } else {
      setSelectedPaymentMethods([...selectedPaymentMethods, methodId]);
    }
  };

  const checkIfFormHasParticipants = (formId: string) => {
    const participants = JSON.parse(localStorage.getItem("participants") || "[]");
    return participants.some((p: any) => p.formId === formId);
  };

  const handleEditForm = (form: FormTemplate) => {
    const hasParticipants = checkIfFormHasParticipants(form.id);
    
    if (hasParticipants) {
      setFormToEdit(form);
      setShowEditWarning(true);
    } else {
      startEditingForm(form);
    }
  };

  const startEditingForm = (form: FormTemplate) => {
    setEditingFormId(form.id);
    setFormName(form.name);
    setFormDescription(form.description);
    setGroupName(form.groupName || "");
    setCampDate(form.campDate || "");
    setCampLogo(form.campLogo || "");
    setRequirePayment(form.requirePayment || false);
    setPaymentAmount(form.paymentAmount?.toString() || "");
    setSelectedPaymentMethods(form.paymentMethods || []);
    setFields(form.fields);
    
    // Scroll para o topo
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast.info("Editando formulário. Faça as alterações e salve novamente.");
  };

  const confirmEdit = () => {
    if (formToEdit) {
      startEditingForm(formToEdit);
      setShowEditWarning(false);
      setFormToEdit(null);
    }
  };

  const cancelEdit = () => {
    setShowEditWarning(false);
    setFormToEdit(null);
  };

  const cancelEditing = () => {
    setEditingFormId(null);
    setFormName("");
    setFormDescription("");
    setGroupName("");
    setCampDate("");
    setCampLogo("");
    setRequirePayment(false);
    setPaymentAmount("");
    setSelectedPaymentMethods([]);
    setFields([]);
    toast.info("Edição cancelada");
  };

  const notifyCoordinators = (formName: string) => {
    // Obter todos os coordenadores
    const coordinators = JSON.parse(localStorage.getItem("coordinators") || "[]");
    
    // Criar notificação para cada coordenador
    const notifications = coordinators.map((coord: any) => ({
      id: Date.now().toString() + Math.random(),
      coordinatorEmail: coord.email,
      message: `O formulário "${formName}" foi atualizado pelo administrador. Por favor, revise as mudanças.`,
      formName,
      read: false,
      createdAt: new Date().toISOString(),
    }));

    // Salvar notificações
    const existingNotifications = JSON.parse(localStorage.getItem("notifications") || "[]");
    localStorage.setItem("notifications", JSON.stringify([...existingNotifications, ...notifications]));

    // Simular envio de e-mail
    console.log(`📧 E-mails enviados para ${coordinators.length} coordenador(es) sobre atualização do formulário: ${formName}`);
  };

  const saveForm = () => {
    if (!formName) {
      toast.error("Por favor, dê um nome ao formulário");
      return;
    }

    if (!groupName) {
      toast.error("Por favor, defina um grupo para o formulário");
      return;
    }

    if (fields.length === 0) {
      toast.error("Adicione pelo menos um campo ao formulário");
      return;
    }

    if (requirePayment && !paymentAmount) {
      toast.error("Por favor, defina o valor da taxa de inscrição");
      return;
    }

    if (requirePayment && selectedPaymentMethods.length === 0) {
      toast.error("Por favor, selecione pelo menos um método de pagamento");
      return;
    }

    if (editingFormId) {
      // Atualizar formulário existente
      const updatedForms = savedForms.map(form => {
        if (form.id === editingFormId) {
          return {
            ...form,
            name: formName,
            description: formDescription,
            fields,
            groupName,
            campDate: campDate || undefined,
            campLogo: campLogo || undefined,
            requirePayment,
            paymentAmount: requirePayment ? parseFloat(paymentAmount) : undefined,
            paymentMethods: requirePayment ? selectedPaymentMethods : undefined,
          };
        }
        return form;
      });

      setSavedForms(updatedForms);
      localStorage.setItem("formTemplates", JSON.stringify(updatedForms));

      // Sempre notificar coordenadores quando editar um formulário
      notifyCoordinators(formName);
      
      if (checkIfFormHasParticipants(editingFormId)) {
        toast.success("Formulário atualizado! Coordenadores foram notificados sobre as alterações.");
      } else {
        toast.success("Formulário atualizado! Coordenadores foram notificados.");
      }

      setEditingFormId(null);
    } else {
      // Criar novo formulário
      // Verificar se já existe formulário neste grupo
      const groupForms = savedForms.filter((f) => f.groupName === groupName);
      const editionNumber = groupForms.length > 0 
        ? Math.max(...groupForms.map((f) => f.editionNumber || 1)) + 1 
        : 1;

      const newForm: FormTemplate = {
        id: Date.now().toString(),
        name: formName,
        description: formDescription,
        fields,
        createdAt: new Date().toISOString(),
        groupId: Date.now().toString(),
        groupName,
        campDate: campDate || undefined,
        campLogo: campLogo || undefined,
        requirePayment,
        paymentAmount: requirePayment ? parseFloat(paymentAmount) : undefined,
        paymentMethods: requirePayment ? selectedPaymentMethods : undefined,
        editionNumber,
      };

      const updatedForms = [...savedForms, newForm];
      setSavedForms(updatedForms);
      localStorage.setItem("formTemplates", JSON.stringify(updatedForms));

      toast.success("Formulário salvo com sucesso!");
    }

    setFormName("");
    setFormDescription("");
    setGroupName("");
    setCampDate("");
    setCampLogo("");
    setRequirePayment(false);
    setPaymentAmount("");
    setSelectedPaymentMethods([]);
    setFields([]);
  };

  const getFieldTypeLabel = (type: string) => {
    return FIELD_TYPES.find((ft) => ft.value === type)?.label || type;
  };

  const handleAddEdition = (form: FormTemplate) => {
    setFormToAddEdition(form);
    setShowAddEditionDialog(true);
  };

  const confirmAddEdition = () => {
    if (!formToAddEdition) return;

    // Obter o número da última edição deste grupo
    const groupForms = savedForms.filter((f) => f.groupName === formToAddEdition.groupName);
    const maxEdition = Math.max(...groupForms.map((f) => f.editionNumber || 1), 0);

    // Criar nova edição copiando o formulário
    const newEdition: FormTemplate = {
      ...formToAddEdition,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      editionNumber: maxEdition + 1,
    };

    const updatedForms = [...savedForms, newEdition];
    setSavedForms(updatedForms);
    localStorage.setItem("formTemplates", JSON.stringify(updatedForms));

    toast.success(`Nova edição criada: Edição ${maxEdition + 1}`);
    setShowAddEditionDialog(false);
    setFormToAddEdition(null);
  };

  const cancelAddEdition = () => {
    setShowAddEditionDialog(false);
    setFormToAddEdition(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {editingFormId ? "Editando Formulário" : "Construtor de Formulários"}
              </CardTitle>
              <CardDescription>
                {editingFormId 
                  ? "Faça as alterações necessárias e salve" 
                  : "Crie formulários personalizados para cadastro de participantes"}
              </CardDescription>
            </div>
            {editingFormId && (
              <Button variant="outline" onClick={cancelEditing} size="sm">
                Cancelar Edição
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="groupName">Grupo / Acampamento *</Label>
                <Input
                  id="groupName"
                  placeholder="Ex: Acampamento Verão 2024"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="formName">Nome do Formulário *</Label>
                <Input
                  id="formName"
                  placeholder="Ex: Formulário de Inscrição"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="formDescription">Descrição</Label>
                <Input
                  id="formDescription"
                  placeholder="Breve descrição do formulário"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="campDate">Data do Acampamento (Opcional)</Label>
                <Input
                  id="campDate"
                  type="date"
                  value={campDate}
                  onChange={(e) => setCampDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="campLogo">Logo do Acampamento (URL da Imagem - Opcional)</Label>
                <Input
                  id="campLogo"
                  type="url"
                  placeholder="https://exemplo.com/logo.png"
                  value={campLogo}
                  onChange={(e) => setCampLogo(e.target.value)}
                />
                {campLogo && (
                  <div className="mt-2">
                    <img src={campLogo} alt="Preview do logo" className="h-20 w-20 object-contain border rounded" />
                  </div>
                )}
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-amber-50 space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="requirePayment"
                  checked={requirePayment}
                  onCheckedChange={(checked) => setRequirePayment(checked as boolean)}
                />
                <Label htmlFor="requirePayment" className="cursor-pointer">
                  Exigir pagamento de taxa de inscrição
                </Label>
              </div>

              {!requirePayment && (
                <p className="text-sm text-amber-700">
                  ⚠️ A inscrição será gratuita (sem necessidade de pagamento)
                </p>
              )}

              {requirePayment && (
                <div className="space-y-4 pl-6">
                  <div className="space-y-2">
                    <Label htmlFor="paymentAmount">Valor da Taxa (R$) *</Label>
                    <Input
                      id="paymentAmount"
                      type="number"
                      step="0.01"
                      placeholder="Ex: 150.00"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Métodos de Pagamento Disponíveis *</Label>
                    <p className="text-sm text-gray-600">Selecione pelo menos um método</p>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {paymentMethods.map((method) => (
                        <div
                          key={method.id}
                          className={`flex items-center space-x-2 p-3 rounded border cursor-pointer transition-colors ${
                            selectedPaymentMethods.includes(method.id)
                              ? "bg-indigo-50 border-indigo-500"
                              : "hover:bg-gray-50"
                          }`}
                          onClick={() => togglePaymentMethod(method.id)}
                        >
                          <Checkbox
                            id={method.id}
                            checked={selectedPaymentMethods.includes(method.id)}
                            onCheckedChange={() => togglePaymentMethod(method.id)}
                          />
                          <Label htmlFor={method.id} className="cursor-pointer flex-1">
                            {method.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-gray-900 mb-4">Adicionar Campo ao Formulário</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fieldType">Tipo do Campo</Label>
                <Select value={currentField.type} onValueChange={(value) => setCurrentField({ ...currentField, type: value })}>
                  <SelectTrigger id="fieldType">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {FIELD_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fieldLabel">Rótulo do Campo</Label>
                <Input
                  id="fieldLabel"
                  placeholder="Ex: Nome Completo"
                  value={currentField.label}
                  onChange={(e) => setCurrentField({ ...currentField, label: e.target.value })}
                />
              </div>

              {(currentField.type === "select" || currentField.type === "checkbox") && (
                <div className="space-y-2">
                  <Label htmlFor="fieldOptions">Opções (separadas por vírgula)</Label>
                  <Input
                    id="fieldOptions"
                    placeholder="Opção 1, Opção 2, Opção 3"
                    value={currentField.options}
                    onChange={(e) => setCurrentField({ ...currentField, options: e.target.value })}
                  />
                </div>
              )}

              <div className="flex items-end space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="required"
                    checked={currentField.required}
                    onCheckedChange={(checked) => setCurrentField({ ...currentField, required: checked as boolean })}
                  />
                  <Label htmlFor="required" className="cursor-pointer">
                    Campo obrigatório
                  </Label>
                </div>
              </div>
            </div>

            <Button onClick={addField} className="mt-4">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Campo
            </Button>
          </div>

          {fields.length > 0 && (
            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-900">Campos Adicionados ({fields.length})</h3>
                <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
                  <Eye className="w-4 h-4 mr-2" />
                  Visualizar
                </Button>
              </div>
              
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500">#{index + 1}</span>
                      <div>
                        <p className="text-gray-900">{field.label}</p>
                        <div className="flex gap-2 mt-1">
                          <Badge variant="secondary">{getFieldTypeLabel(field.type)}</Badge>
                          {field.required && <Badge variant="outline">Obrigatório</Badge>}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeField(field.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={saveForm} disabled={fields.length === 0}>
              <Save className="w-4 h-4 mr-2" />
              {editingFormId ? "Atualizar Formulário" : "Salvar Formulário"}
            </Button>
            {editingFormId && (
              <Button variant="outline" onClick={cancelEditing}>
                Cancelar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {savedForms.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Formulários Salvos</CardTitle>
            <CardDescription>
              Formulários disponíveis para os coordenadores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedForms.map((form) => (
                <div key={form.id} className={`p-4 border rounded-lg ${editingFormId === form.id ? 'border-blue-500 bg-blue-50' : ''}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-gray-900">{form.name}</h4>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAddEdition(form)}
                        disabled={editingFormId !== null}
                        title="Adicionar Nova Edição"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditForm(form)}
                        disabled={editingFormId !== null}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  {form.description && (
                    <p className="text-sm text-gray-600 mt-1">{form.description}</p>
                  )}
                  <div className="space-y-2 mt-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{form.fields.length} campos</Badge>
                      <Badge variant="outline">{form.groupName}</Badge>
                      {form.editionNumber && (
                        <Badge variant="outline" className="bg-indigo-50">
                          Edição {form.editionNumber}
                        </Badge>
                      )}
                    </div>
                    {form.requirePayment && (
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-600">
                          R$ {form.paymentAmount?.toFixed(2)}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {form.paymentMethods?.length} método(s)
                        </span>
                      </div>
                    )}
                    {!form.requirePayment && (
                      <Badge variant="outline" className="text-green-600">Gratuito</Badge>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        {new Date(form.createdAt).toLocaleDateString()}
                      </span>
                      {checkIfFormHasParticipants(form.id) && (
                        <Badge variant="outline" className="text-xs">
                          Com participantes
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Pré-visualização do Formulário</DialogTitle>
            <DialogDescription>
              Veja como o formulário ficará para os coordenadores
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[500px] pr-4">
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="space-y-2">
                  <Label>
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </Label>
                  {field.type === "textarea" ? (
                    <textarea
                      className="w-full min-h-[100px] px-3 py-2 border rounded-md"
                      placeholder={`Digite ${field.label.toLowerCase()}`}
                      disabled
                    />
                  ) : field.type === "select" ? (
                    <Select disabled>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma opção" />
                      </SelectTrigger>
                    </Select>
                  ) : field.type === "checkbox" && field.options ? (
                    <div className="space-y-2">
                      {field.options.map((option, i) => (
                        <div key={i} className="flex items-center space-x-2">
                          <Checkbox disabled />
                          <Label>{option}</Label>
                        </div>
                      ))}
                    </div>
                  ) : field.type === "age-range" ? (
                    <div className="grid grid-cols-2 gap-4">
                      <Input type="number" placeholder="Idade mínima" disabled />
                      <Input type="number" placeholder="Idade máxima" disabled />
                    </div>
                  ) : (
                    <Input
                      type={field.type}
                      placeholder={`Digite ${field.label.toLowerCase()}`}
                      disabled
                    />
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showEditWarning} onOpenChange={setShowEditWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              Atenção: Formulário em Uso
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <p>
                  Este formulário já possui participantes cadastrados. Ao editar, você pode afetar dados existentes.
                </p>
                <p className="text-orange-600">
                  ⚠️ Todos os coordenadores serão notificados sobre esta alteração via e-mail e receberão um alerta ao fazer login.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelEdit}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmEdit} className="bg-orange-600 hover:bg-orange-700">
              Continuar Edição
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showAddEditionDialog} onOpenChange={setShowAddEditionDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Copy className="w-5 h-5 text-indigo-600" />
              Adicionar Nova Edição
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <p>
                  Você está prestes a criar uma nova edição do formulário <strong>"{formToAddEdition?.name}"</strong> no grupo <strong>"{formToAddEdition?.groupName}"</strong>.
                </p>
                <p className="text-indigo-600">
                  ℹ️ O formulário será copiado com todos os campos e configurações originais.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelAddEdition}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmAddEdition} className="bg-indigo-600 hover:bg-indigo-700">
              Criar Nova Edição
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
