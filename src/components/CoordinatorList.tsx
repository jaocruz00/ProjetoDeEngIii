import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Users, Search, QrCode, Trash2, Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { QRCodeDisplay } from "./QRCodeDisplay";
import { toast } from "sonner@2.0.3";

interface Coordinator {
  id: string;
  name: string;
  document: string;
  age: string;
  camp: string;
  email?: string;
  validationCode: string;
  createdAt: string;
}

export function CoordinatorList() {
  const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
  const [filteredCoordinators, setFilteredCoordinators] = useState<Coordinator[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCoordinator, setSelectedCoordinator] = useState<Coordinator | null>(null);
  const [showQRCode, setShowQRCode] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingCoordinator, setEditingCoordinator] = useState<Coordinator | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    document: "",
    age: "",
    camp: "",
    email: "",
  });

  useEffect(() => {
    loadCoordinators();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = coordinators.filter(
        (coord) =>
          coord.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          coord.validationCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          coord.camp.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCoordinators(filtered);
    } else {
      setFilteredCoordinators(coordinators);
    }
  }, [searchTerm, coordinators]);

  const loadCoordinators = () => {
    const saved = localStorage.getItem("coordinators");
    if (saved) {
      setCoordinators(JSON.parse(saved));
    }
  };

  const deleteCoordinator = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este coordenador?")) {
      const updated = coordinators.filter((coord) => coord.id !== id);
      setCoordinators(updated);
      localStorage.setItem("coordinators", JSON.stringify(updated));
      toast.success("Coordenador excluído com sucesso");
    }
  };

  const viewQRCode = (coordinator: Coordinator) => {
    setSelectedCoordinator(coordinator);
    setShowQRCode(true);
  };

  const openEditDialog = (coordinator: Coordinator) => {
    setEditingCoordinator(coordinator);
    setEditForm({
      name: coordinator.name,
      document: coordinator.document,
      age: coordinator.age,
      camp: coordinator.camp,
      email: coordinator.email || "",
    });
    setShowEditDialog(true);
  };

  const handleEditSubmit = () => {
    if (!editingCoordinator) return;

    if (!editForm.name || !editForm.document || !editForm.age || !editForm.camp) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const updated = coordinators.map((coord) =>
      coord.id === editingCoordinator.id
        ? {
            ...coord,
            name: editForm.name,
            document: editForm.document,
            age: editForm.age,
            camp: editForm.camp,
            email: editForm.email,
          }
        : coord
    );

    setCoordinators(updated);
    localStorage.setItem("coordinators", JSON.stringify(updated));
    toast.success("Coordenador atualizado com sucesso");
    setShowEditDialog(false);
    setEditingCoordinator(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Gerenciamento de Coordenadores
          </CardTitle>
          <CardDescription>
            Visualize e gerencie todos os coordenadores cadastrados
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar por nome, código ou acampamento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {filteredCoordinators.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">
                {searchTerm
                  ? "Nenhum coordenador encontrado"
                  : "Nenhum coordenador cadastrado ainda"}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Documento</TableHead>
                    <TableHead>Idade</TableHead>
                    <TableHead>Acampamento</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Data Cadastro</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCoordinators.map((coordinator) => (
                    <TableRow key={coordinator.id}>
                      <TableCell>{coordinator.name}</TableCell>
                      <TableCell>{coordinator.document}</TableCell>
                      <TableCell>{coordinator.age} anos</TableCell>
                      <TableCell>{coordinator.camp}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{coordinator.validationCode}</Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(coordinator.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(coordinator)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => viewQRCode(coordinator)}
                          >
                            <QrCode className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCoordinator(coordinator.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <p className="text-sm text-gray-600">
              Total de coordenadores: {filteredCoordinators.length}
            </p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code do Coordenador</DialogTitle>
            <DialogDescription>
              Código de validação para acesso
            </DialogDescription>
          </DialogHeader>
          {selectedCoordinator && <QRCodeDisplay coordinator={selectedCoordinator} />}
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Coordenador</DialogTitle>
            <DialogDescription>
              Atualize as informações do coordenador
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome Completo *</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Digite o nome completo"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-document">CPF/Documento *</Label>
              <Input
                id="edit-document"
                value={editForm.document}
                onChange={(e) => setEditForm({ ...editForm, document: e.target.value })}
                placeholder="000.000.000-00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-age">Idade *</Label>
              <Input
                id="edit-age"
                type="number"
                value={editForm.age}
                onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                placeholder="Digite a idade"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-camp">Acampamento *</Label>
              <Input
                id="edit-camp"
                value={editForm.camp}
                onChange={(e) => setEditForm({ ...editForm, camp: e.target.value })}
                placeholder="Nome do acampamento"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email">E-mail</Label>
              <Input
                id="edit-email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                placeholder="email@exemplo.com"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditSubmit}>
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
