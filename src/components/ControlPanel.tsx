import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { ClipboardList, ChevronDown, ChevronUp, Printer } from "lucide-react";
import QRCode from "qrcode";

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
}

interface Participant {
  id: string;
  formId: string;
  formName: string;
  cpf: string;
  data: Record<string, any>;
  createdAt: string;
  createdBy: string;
  paymentStatus?: "pending" | "paid";
  paymentMethod?: string;
  participantCode?: string;
}

interface AttendanceRecord {
  participantId: string;
  formId: string;
  checked: boolean;
  timestamp?: string;
}

interface ControlPanelProps {
  userEmail: string;
}

export function ControlPanel({ userEmail }: ControlPanelProps) {
  const [forms, setForms] = useState<FormTemplate[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [expandedParticipant, setExpandedParticipant] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  useEffect(() => {
    loadForms();
    loadParticipants();
    loadAttendanceRecords();
  }, []);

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
      // Filtrar apenas participantes pagos criados por este coordenador
      setParticipants(
        allParticipants.filter(
          (p: Participant) => p.createdBy === userEmail && p.paymentStatus === "paid"
        )
      );
    }
  };

  const loadAttendanceRecords = () => {
    const saved = localStorage.getItem("attendanceRecords");
    if (saved) {
      setAttendanceRecords(JSON.parse(saved));
    }
  };

  const saveAttendanceRecords = (records: AttendanceRecord[]) => {
    localStorage.setItem("attendanceRecords", JSON.stringify(records));
    setAttendanceRecords(records);
  };

  // Obter todos os grupos únicos
  const uniqueGroups = Array.from(
    new Set(forms.map((f) => f.groupName).filter(Boolean))
  ).sort();

  // Obter formulários do grupo selecionado (edições)
  const groupForms = forms
    .filter((f) => f.groupName === selectedGroup)
    .sort((a, b) => (a.editionNumber || 0) - (b.editionNumber || 0));

  // Obter participantes do grupo selecionado
  const groupParticipants = participants.filter((p) =>
    groupForms.some((f) => f.id === p.formId)
  );

  const handleAttendanceToggle = (participantId: string, formId: string, checked: boolean) => {
    const existingIndex = attendanceRecords.findIndex(
      (r) => r.participantId === participantId && r.formId === formId
    );

    let updatedRecords = [...attendanceRecords];

    if (existingIndex >= 0) {
      updatedRecords[existingIndex] = {
        participantId,
        formId,
        checked,
        timestamp: checked ? new Date().toISOString() : undefined,
      };
    } else {
      updatedRecords.push({
        participantId,
        formId,
        checked,
        timestamp: checked ? new Date().toISOString() : undefined,
      });
    }

    saveAttendanceRecords(updatedRecords);
  };

  const getAttendanceStatus = (participantId: string, formId: string) => {
    return attendanceRecords.find(
      (r) => r.participantId === participantId && r.formId === formId
    );
  };

  const handleParticipantClick = async (participant: Participant) => {
    if (expandedParticipant === participant.id) {
      setExpandedParticipant(null);
      setQrCodeUrl("");
    } else {
      setExpandedParticipant(participant.id);
      // Gerar QR Code
      try {
        const qrData = `PARTICIPANTE: ${participant.participantCode}\nNOME: ${getParticipantName(participant)}\nACESS: ${new Date().toISOString()}`;
        const url = await QRCode.toDataURL(qrData, {
          width: 200,
          margin: 2,
        });
        setQrCodeUrl(url);
      } catch (err) {
        console.error("Erro ao gerar QR Code:", err);
      }
    }
  };

  const getParticipantName = (participant: Participant) => {
    const nameEntry = Object.entries(participant.data).find(([key]) =>
      key.toLowerCase().includes("nome")
    );
    return nameEntry ? nameEntry[1] : "Participante";
  };

  const printQRCode = () => {
    if (!expandedParticipant || !qrCodeUrl) return;

    const participant = groupParticipants.find((p) => p.id === expandedParticipant);
    if (!participant) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const participantName = getParticipantName(participant);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>QR Code - ${participantName}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              padding: 40px;
            }
            .qr-container {
              text-align: center;
              border: 2px solid #333;
              padding: 30px;
              border-radius: 10px;
            }
            h1 {
              font-size: 24px;
              margin-bottom: 10px;
            }
            .code {
              font-size: 32px;
              font-weight: bold;
              color: #4F46E5;
              margin: 20px 0;
            }
            img {
              margin: 20px 0;
            }
            .info {
              font-size: 14px;
              color: #666;
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="qr-container">
            <h1>${participantName}</h1>
            <div class="code">${participant.participantCode}</div>
            <img src="${qrCodeUrl}" alt="QR Code" />
            <div class="info">
              <p>Data de emissão: ${new Date().toLocaleDateString("pt-BR")}</p>
              <p>Grupo: ${selectedGroup}</p>
            </div>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const getFieldLabel = (participant: Participant, fieldId: string) => {
    const form = forms.find((f) => f.id === participant.formId);
    const field = form?.fields.find((f) => f.id === fieldId);
    return field?.label || fieldId;
  };

  const formatFieldValue = (value: any) => {
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    if (typeof value === "object" && value !== null) {
      return `${value.min || ""} - ${value.max || ""}`;
    }
    return value || "-";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5" />
            Painel de Controle - Gestão de Presenças
          </CardTitle>
          <CardDescription>
            Controle de presença dos participantes por edição de acampamento
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Filtro de Grupo */}
          <div className="space-y-2">
            <label className="text-sm text-gray-600">Selecione o Acampamento / Grupo</label>
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Escolha um grupo de acampamento" />
              </SelectTrigger>
              <SelectContent>
                {uniqueGroups.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Nome do Acampamento Selecionado */}
          {selectedGroup && (
            <div className="border-t pt-6">
              <div className="mb-4">
                <h3 className="text-gray-900">{selectedGroup}</h3>
                <p className="text-sm text-gray-600">
                  {groupParticipants.length} participante(s) | {groupForms.length} edição(ões)
                </p>
              </div>

              {groupParticipants.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <ClipboardList className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">Nenhum participante cadastrado neste grupo</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Tabela de Presença */}
                  <div className="border rounded-lg overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="bg-gray-100 sticky left-0 z-10 min-w-[200px]">
                            Nome
                          </TableHead>
                          {groupForms.map((form, index) => (
                            <TableHead key={form.id} className="bg-gray-100 text-center min-w-[120px]">
                              <div className="flex flex-col">
                                <span>Edição {form.editionNumber || index + 1}</span>
                                <span className="text-xs text-gray-500">
                                  {new Date(form.createdAt).toLocaleDateString("pt-BR")}
                                </span>
                              </div>
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {groupParticipants.map((participant) => (
                          <TableRow
                            key={participant.id}
                            className={
                              expandedParticipant === participant.id ? "bg-blue-50" : ""
                            }
                          >
                            <TableCell className={`sticky left-0 z-10 ${expandedParticipant === participant.id ? "bg-blue-50" : "bg-white"}`}>
                              <button
                                onClick={() => handleParticipantClick(participant)}
                                className="text-left w-full hover:text-blue-600 transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  {expandedParticipant === participant.id ? (
                                    <ChevronUp className="w-4 h-4 text-blue-600" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                  <div>
                                    <p className="font-medium">
                                      {getParticipantName(participant)}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {participant.participantCode}
                                    </p>
                                  </div>
                                </div>
                              </button>
                            </TableCell>
                            {groupForms.map((form) => {
                              const attendance = getAttendanceStatus(participant.id, form.id);
                              return (
                                <TableCell key={form.id} className="text-center">
                                  <div className="flex flex-col items-center gap-1">
                                    <Checkbox
                                      checked={attendance?.checked || false}
                                      onCheckedChange={(checked) =>
                                        handleAttendanceToggle(
                                          participant.id,
                                          form.id,
                                          checked as boolean
                                        )
                                      }
                                    />
                                    {attendance?.checked && attendance.timestamp && (
                                      <span className="text-xs text-gray-500">
                                        {new Date(attendance.timestamp).toLocaleDateString("pt-BR", {
                                          day: "2-digit",
                                          month: "2-digit",
                                        })}{" "}
                                        {new Date(attendance.timestamp).toLocaleTimeString("pt-BR", {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </span>
                                    )}
                                  </div>
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Detalhes do Participante Expandido */}
                  {expandedParticipant && (
                    <Card className="border-2 border-blue-500 bg-blue-50/50">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">
                              Dados do Participante
                            </CardTitle>
                            <CardDescription>
                              {getParticipantName(
                                groupParticipants.find((p) => p.id === expandedParticipant)!
                              )}
                            </CardDescription>
                          </div>
                          {qrCodeUrl && (
                            <Button onClick={printQRCode} variant="outline" size="sm">
                              <Printer className="w-4 h-4 mr-2" />
                              Imprimir QR Code
                            </Button>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          {/* Dados do Formulário */}
                          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* CPF - Primeiro e destacado */}
                            <div className="bg-blue-50 p-3 rounded-lg border-2 border-blue-200 space-y-1">
                              <p className="text-sm text-gray-600">CPF</p>
                              <p className="text-gray-900">
                                {groupParticipants.find((p) => p.id === expandedParticipant)?.cpf || "-"}
                              </p>
                            </div>
                            
                            {Object.entries(
                              groupParticipants.find((p) => p.id === expandedParticipant)?.data || {}
                            ).map(([key, value]) => (
                              <div
                                key={key}
                                className="bg-white p-3 rounded-lg border space-y-1"
                              >
                                <p className="text-sm text-gray-600">
                                  {getFieldLabel(
                                    groupParticipants.find((p) => p.id === expandedParticipant)!,
                                    key
                                  )}
                                </p>
                                <p className="text-gray-900">{formatFieldValue(value)}</p>
                              </div>
                            ))}
                            <div className="bg-white p-3 rounded-lg border space-y-1">
                              <p className="text-sm text-gray-600">Status de Pagamento</p>
                              <Badge className="bg-green-600">PAGO</Badge>
                            </div>
                            <div className="bg-white p-3 rounded-lg border space-y-1">
                              <p className="text-sm text-gray-600">Data de Cadastro</p>
                              <p className="text-gray-900">
                                {new Date(
                                  groupParticipants.find((p) => p.id === expandedParticipant)?.createdAt || ""
                                ).toLocaleString("pt-BR")}
                              </p>
                            </div>
                          </div>

                          {/* QR Code */}
                          <div className="flex flex-col items-center justify-center bg-white p-6 rounded-lg border">
                            <p className="text-sm text-gray-600 mb-3">Código do Participante</p>
                            {qrCodeUrl && (
                              <img
                                src={qrCodeUrl}
                                alt="QR Code"
                                className="w-48 h-48 border-2 border-gray-300 rounded-lg"
                              />
                            )}
                            <p className="text-2xl text-indigo-600 mt-3">
                              {
                                groupParticipants.find((p) => p.id === expandedParticipant)
                                  ?.participantCode
                              }
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          )}

          {!selectedGroup && (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <ClipboardList className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">Selecione um grupo de acampamento para começar</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
