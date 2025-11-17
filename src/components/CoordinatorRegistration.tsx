import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { QRCodeDisplay } from "./QRCodeDisplay";
import { UserPlus, Check } from "lucide-react";
import { toast } from "sonner@2.0.3";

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

const CAMPS = [
  "Acampamento Aventura",
  "Acampamento Natureza",
  "Acampamento Estrelas",
  "Acampamento Horizonte",
  "Acampamento Vila Verde",
];

export function CoordinatorRegistration() {
  const [formData, setFormData] = useState({
    name: "",
    document: "",
    age: "",
    camp: "",
    event: "",
    team: "",
    location: "",
    email: "",
  });
  const [showQRCode, setShowQRCode] = useState(false);
  const [currentCoordinator, setCurrentCoordinator] = useState<Coordinator | null>(null);

  const generateValidationCode = () => {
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
    
    if (!formData.name || !formData.document || !formData.age || !formData.camp) {
      toast.error("Por favor, preencha todos os campos");
      return;
    }

    const validationCode = generateValidationCode();
    const newCoordinator: Coordinator = {
      id: Date.now().toString(),
      name: formData.name,
      document: formData.document,
      age: formData.age,
      camp: formData.camp,
      validationCode,
      createdAt: new Date().toISOString(),
      event: formData.event || undefined,
      team: formData.team || undefined,
      location: formData.location || undefined,
      email: formData.email || undefined,
    };

    // Salvar no localStorage
    const existing = JSON.parse(localStorage.getItem("coordinators") || "[]");
    existing.push(newCoordinator);
    localStorage.setItem("coordinators", JSON.stringify(existing));

    setCurrentCoordinator(newCoordinator);
    setShowQRCode(true);
    toast.success("Coordenador cadastrado com sucesso!");
    
    // Limpar formulário
    setFormData({ name: "", document: "", age: "", camp: "", event: "", team: "", location: "", email: "" });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Cadastro de Coordenador
          </CardTitle>
          <CardDescription>
            Preencha os dados do coordenador para gerar um código de validação
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo</Label>
                <Input
                  id="name"
                  placeholder="Digite o nome completo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="document">Documento de Identidade</Label>
                <Input
                  id="document"
                  placeholder="RG ou CPF"
                  value={formData.document}
                  onChange={(e) => setFormData({ ...formData, document: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Idade</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Digite a idade"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-mail (Opcional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@exemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="camp">Acampamento</Label>
                <Select value={formData.camp} onValueChange={(value) => setFormData({ ...formData, camp: value })}>
                  <SelectTrigger id="camp">
                    <SelectValue placeholder="Selecione o acampamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {CAMPS.map((camp) => (
                      <SelectItem key={camp} value={camp}>
                        {camp}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="event">Evento (Opcional)</Label>
                <Input
                  id="event"
                  placeholder="Ex: Retiro de Jovens 2025"
                  value={formData.event}
                  onChange={(e) => setFormData({ ...formData, event: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="team">Equipe (Opcional)</Label>
                <Input
                  id="team"
                  placeholder="Ex: Equipe Alpha"
                  value={formData.team}
                  onChange={(e) => setFormData({ ...formData, team: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Local (Opcional)</Label>
                <Input
                  id="location"
                  placeholder="Ex: Cidade, Estado"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
            </div>

            <Button type="submit" className="w-full md:w-auto">
              <Check className="w-4 h-4 mr-2" />
              Cadastrar Coordenador
            </Button>
          </form>
        </CardContent>
      </Card>

      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Coordenador Cadastrado!</DialogTitle>
            <DialogDescription>
              Código de validação gerado com sucesso
            </DialogDescription>
          </DialogHeader>
          {currentCoordinator && (
            <QRCodeDisplay coordinator={currentCoordinator} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
