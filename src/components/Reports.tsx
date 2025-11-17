import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { BarChart3, DollarSign, Users, Search, Download, CheckCircle2, Clock, UserCheck, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";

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

interface FormTemplate {
  id: string;
  name: string;
  description: string;
  groupName?: string;
  requirePayment?: boolean;
  paymentAmount?: number;
  paymentMethods?: string[];
  editionNumber?: number;
}

interface AttendanceRecord {
  participantId: string;
  formId: string;
  checked: boolean;
  timestamp?: string;
}

interface ParticipantGroup {
  cpf: string;
  name: string;
  participations: Participant[];
  totalPaid: number;
  totalPending: number;
  totalAmount: number;
}

export function Reports() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [forms, setForms] = useState<FormTemplate[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterForm, setFilterForm] = useState<string>("all");
  const [expandedParticipant, setExpandedParticipant] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedParticipants = localStorage.getItem("participants");
    const savedForms = localStorage.getItem("formTemplates");
    const savedAttendance = localStorage.getItem("attendanceRecords");
    
    if (savedParticipants) {
      setParticipants(JSON.parse(savedParticipants));
    }
    
    if (savedForms) {
      setForms(JSON.parse(savedForms));
    }

    if (savedAttendance) {
      setAttendanceRecords(JSON.parse(savedAttendance));
    }
  };

  const getParticipantName = (participant: Participant) => {
    const nameEntry = Object.entries(participant.data).find(([key]) =>
      key.toLowerCase().includes("nome")
    );
    return nameEntry ? nameEntry[1] : "Sem nome";
  };

  const getAttendanceStatus = (participantId: string, formId: string) => {
    return attendanceRecords.find(
      (r) => r.participantId === participantId && r.formId === formId
    );
  };

  const groupParticipantsByCPF = (): ParticipantGroup[] => {
    const grouped = new Map<string, ParticipantGroup>();

    participants.forEach(participant => {
      const cpf = participant.cpf;
      const name = getParticipantName(participant);

      if (!grouped.has(cpf)) {
        grouped.set(cpf, {
          cpf,
          name,
          participations: [],
          totalPaid: 0,
          totalPending: 0,
          totalAmount: 0,
        });
      }

      const group = grouped.get(cpf)!;
      group.participations.push(participant);

      const form = forms.find(f => f.id === participant.formId);
      const amount = form?.paymentAmount || 0;

      if (participant.paymentStatus === "paid") {
        group.totalPaid += amount;
      } else {
        group.totalPending += amount;
      }
      group.totalAmount += amount;
    });

    return Array.from(grouped.values());
  };

  const getStatistics = () => {
    const total = participants.length;
    const paid = participants.filter(p => p.paymentStatus === "paid").length;
    const pending = participants.filter(p => p.paymentStatus === "pending").length;
    
    const totalRevenue = participants
      .filter(p => p.paymentStatus === "paid")
      .reduce((sum, p) => {
        const form = forms.find(f => f.id === p.formId);
        return sum + (form?.paymentAmount || 0);
      }, 0);
    
    const pendingRevenue = participants
      .filter(p => p.paymentStatus === "pending")
      .reduce((sum, p) => {
        const form = forms.find(f => f.id === p.formId);
        return sum + (form?.paymentAmount || 0);
      }, 0);

    return {
      total,
      paid,
      pending,
      totalRevenue,
      pendingRevenue,
      paymentRate: total > 0 ? (paid / total) * 100 : 0,
    };
  };

  const getFormStatistics = () => {
    return forms.map(form => {
      const formParticipants = participants.filter(p => p.formId === form.id);
      const paid = formParticipants.filter(p => p.paymentStatus === "paid").length;
      const pending = formParticipants.filter(p => p.paymentStatus === "pending").length;
      const revenue = formParticipants
        .filter(p => p.paymentStatus === "paid")
        .reduce((sum) => sum + (form.paymentAmount || 0), 0);

      return {
        formName: form.name,
        groupName: form.groupName,
        total: formParticipants.length,
        paid,
        pending,
        revenue,
        requirePayment: form.requirePayment,
      };
    }).filter(stat => stat.total > 0);
  };

  const getPaymentMethodStats = () => {
    const methods: Record<string, number> = {};
    participants
      .filter(p => p.paymentStatus === "paid" && p.paymentMethod)
      .forEach(p => {
        methods[p.paymentMethod!] = (methods[p.paymentMethod!] || 0) + 1;
      });
    
    const labels: Record<string, string> = {
      pix: "PIX",
      card: "Cartão",
      boleto: "Boleto",
      cash: "Dinheiro",
    };

    return Object.entries(methods).map(([method, count]) => ({
      method: labels[method] || method,
      count,
      percentage: (count / participants.filter(p => p.paymentStatus === "paid").length) * 100,
    }));
  };

  const participantGroups = groupParticipantsByCPF();

  const filteredParticipantGroups = participantGroups.filter(group => {
    const matchesSearch = searchTerm === "" || 
      (group.cpf || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (group.name || "").toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtrar por status de pagamento
    if (filterStatus !== "all") {
      const hasMatchingStatus = group.participations.some(p => p.paymentStatus === filterStatus);
      if (!hasMatchingStatus) return false;
    }

    // Filtrar por formulário
    if (filterForm !== "all") {
      const hasMatchingForm = group.participations.some(p => p.formId === filterForm);
      if (!hasMatchingForm) return false;
    }

    return matchesSearch;
  });

  const stats = getStatistics();
  const formStats = getFormStatistics();
  const paymentMethodStats = getPaymentMethodStats();

  const exportToCSV = () => {
    const headers = ["CPF", "Nome", "Formulário", "Edição", "Grupo", "Status Pagamento", "Método", "Valor", "Presença", "Data Cadastro"];
    const rows: string[][] = [];

    filteredParticipantGroups.forEach(group => {
      group.participations.forEach(p => {
        const form = forms.find(f => f.id === p.formId);
        const attendance = getAttendanceStatus(p.id, p.formId);
        rows.push([
          group.cpf,
          group.name,
          p.formName,
          form?.editionNumber?.toString() || "1",
          form?.groupName || "",
          p.paymentStatus === "paid" ? "Pago" : "Pendente",
          p.paymentMethod || "-",
          form?.paymentAmount?.toFixed(2) || "0.00",
          attendance?.checked ? "Presente" : "Ausente",
          new Date(p.createdAt).toLocaleDateString(),
        ]);
      });
    });

    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-participantes-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Participantes Únicos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{participantGroups.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.total} inscrições totais
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Taxa de Pagamento</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.paymentRate.toFixed(1)}%</div>
            <Progress value={stats.paymentRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Receita Confirmada</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">R$ {stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Pagamentos recebidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Receita Pendente</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-orange-600">R$ {stats.pendingRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Aguardando pagamento
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs de Relatórios */}
      <Tabs defaultValue="participants" className="w-full">
        <TabsList>
          <TabsTrigger value="participants">
            <UserCheck className="w-4 h-4 mr-2" />
            Por Participante
          </TabsTrigger>
          <TabsTrigger value="forms">Por Formulário</TabsTrigger>
          <TabsTrigger value="payments">Métodos de Pagamento</TabsTrigger>
        </TabsList>

        {/* Lista de Participantes Agrupados por CPF */}
        <TabsContent value="participants" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <CardTitle>Relatório por Participante</CardTitle>
                  <CardDescription>
                    Visualize o histórico completo de cada participante (agrupado por CPF)
                  </CardDescription>
                </div>
                <Button onClick={exportToCSV} variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filtros */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por CPF ou nome..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status do Pagamento" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os Status</SelectItem>
                    <SelectItem value="paid">Pagos</SelectItem>
                    <SelectItem value="pending">Pendentes</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterForm} onValueChange={setFilterForm}>
                  <SelectTrigger>
                    <SelectValue placeholder="Formulário" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os Formulários</SelectItem>
                    {forms.map(form => (
                      <SelectItem key={form.id} value={form.id}>{form.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Lista de Participantes */}
              <div className="space-y-3">
                {filteredParticipantGroups.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 border rounded-lg">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>Nenhum participante encontrado</p>
                  </div>
                ) : (
                  filteredParticipantGroups.map((group, index) => (
                    <Collapsible
                      key={`${group.cpf}-${index}`}
                      open={expandedParticipant === group.cpf}
                      onOpenChange={(open) => setExpandedParticipant(open ? group.cpf : null)}
                    >
                      <Card className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-3">
                          <CollapsibleTrigger asChild>
                            <div className="flex items-center justify-between cursor-pointer hover:bg-gray-50 -m-6 p-6 rounded-lg transition-colors">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="text-gray-900">{group.name}</h4>
                                  <Badge variant="outline" className="bg-blue-50">
                                    {group.cpf}
                                  </Badge>
                                  <Badge variant="secondary">
                                    {group.participations.length} {group.participations.length === 1 ? "inscrição" : "inscrições"}
                                  </Badge>
                                </div>
                                <div className="flex gap-3 text-sm">
                                  <span className="text-gray-600">
                                    Total pago: <span className="text-green-600">R$ {group.totalPaid.toFixed(2)}</span>
                                  </span>
                                  {group.totalPending > 0 && (
                                    <span className="text-gray-600">
                                      • Pendente: <span className="text-orange-600">R$ {group.totalPending.toFixed(2)}</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {expandedParticipant === group.cpf ? (
                                  <ChevronUp className="w-5 h-5 text-gray-400" />
                                ) : (
                                  <ChevronDown className="w-5 h-5 text-gray-400" />
                                )}
                              </div>
                            </div>
                          </CollapsibleTrigger>
                        </CardHeader>

                        <CollapsibleContent>
                          <CardContent className="pt-0">
                            <div className="border rounded-lg overflow-hidden">
                              <Table>
                                <TableHeader>
                                  <TableRow className="bg-gray-50">
                                    <TableHead>Formulário/Edição</TableHead>
                                    <TableHead>Grupo</TableHead>
                                    <TableHead className="text-center">Status Pagamento</TableHead>
                                    <TableHead className="text-center">Método</TableHead>
                                    <TableHead className="text-center">Valor</TableHead>
                                    <TableHead className="text-center">Presença</TableHead>
                                    <TableHead>Data Cadastro</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {group.participations.map(participation => {
                                    const form = forms.find(f => f.id === participation.formId);
                                    const attendance = getAttendanceStatus(participation.id, participation.formId);
                                    return (
                                      <TableRow key={participation.id}>
                                        <TableCell>
                                          <div className="flex flex-col">
                                            <span className="text-gray-900">{participation.formName}</span>
                                            {form?.editionNumber && (
                                              <span className="text-xs text-gray-500">Edição {form.editionNumber}</span>
                                            )}
                                          </div>
                                        </TableCell>
                                        <TableCell>
                                          <Badge variant="outline">{form?.groupName || "-"}</Badge>
                                        </TableCell>
                                        <TableCell className="text-center">
                                          {participation.paymentStatus === "paid" ? (
                                            <Badge className="bg-green-600">Pago</Badge>
                                          ) : (
                                            <Badge variant="secondary">Pendente</Badge>
                                          )}
                                        </TableCell>
                                        <TableCell className="text-center">
                                          <span className="text-sm text-gray-600">
                                            {participation.paymentMethod ? (
                                              participation.paymentMethod === "pix" ? "PIX" :
                                              participation.paymentMethod === "card" ? "Cartão" :
                                              participation.paymentMethod === "boleto" ? "Boleto" :
                                              participation.paymentMethod === "cash" ? "Dinheiro" :
                                              participation.paymentMethod
                                            ) : "-"}
                                          </span>
                                        </TableCell>
                                        <TableCell className="text-center">
                                          <span className="text-gray-900">
                                            R$ {form?.paymentAmount?.toFixed(2) || "0.00"}
                                          </span>
                                        </TableCell>
                                        <TableCell className="text-center">
                                          {attendance?.checked ? (
                                            <Badge className="bg-blue-600">
                                              <CheckCircle2 className="w-3 h-3 mr-1" />
                                              Presente
                                            </Badge>
                                          ) : (
                                            <Badge variant="outline" className="text-gray-500">
                                              Ausente
                                            </Badge>
                                          )}
                                        </TableCell>
                                        <TableCell>
                                          <span className="text-sm text-gray-600">
                                            {new Date(participation.createdAt).toLocaleDateString("pt-BR")}
                                          </span>
                                        </TableCell>
                                      </TableRow>
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            </div>
                          </CardContent>
                        </CollapsibleContent>
                      </Card>
                    </Collapsible>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Estatísticas por Formulário */}
        <TabsContent value="forms">
          <Card>
            <CardHeader>
              <CardTitle>Estatísticas por Formulário</CardTitle>
              <CardDescription>Desempenho de cada formulário criado</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formStats.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    Nenhum participante cadastrado ainda
                  </p>
                ) : (
                  formStats.map((stat, index) => (
                    <Card key={index}>
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-gray-900">{stat.formName}</h4>
                              {stat.groupName && (
                                <Badge variant="outline" className="mt-1">{stat.groupName}</Badge>
                              )}
                            </div>
                            {stat.requirePayment && (
                              <Badge className="bg-green-600">R$ {stat.revenue.toFixed(2)}</Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-gray-600">Total</p>
                              <p className="text-xl">{stat.total}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Pagos</p>
                              <p className="text-xl text-green-600">{stat.paid}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Pendentes</p>
                              <p className="text-xl text-orange-600">{stat.pending}</p>
                            </div>
                          </div>

                          {stat.requirePayment && (
                            <Progress value={(stat.paid / stat.total) * 100} />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Métodos de Pagamento */}
        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Métodos de Pagamento</CardTitle>
              <CardDescription>Distribuição dos pagamentos recebidos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethodStats.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    Nenhum pagamento confirmado ainda
                  </p>
                ) : (
                  paymentMethodStats.map((stat, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-900">{stat.method}</span>
                          <span className="text-sm text-gray-600">{stat.count} pagamentos</span>
                        </div>
                        <Progress value={stat.percentage} />
                      </div>
                      <div className="ml-4">
                        <Badge>{stat.percentage.toFixed(0)}%</Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
