import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Mail, Lock } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface LoginScreenProps {
  onLogin: (role: "superior" | "coordenador", email: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"coordenador" | "superior">("coordenador");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Por favor, preencha todos os campos");
      return;
    }

    // Validação simples - em produção, use autenticação real
    if (role === "superior" && password === "admin123") {
      onLogin("superior", email);
      toast.success("Login realizado com sucesso!");
    } else if (role === "coordenador" && password === "coord123") {
      onLogin("coordenador", email);
      toast.success("Login realizado com sucesso!");
    } else {
      toast.error("Email ou senha incorretos");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl">Bem-vindo</CardTitle>
          <CardDescription>
            Faça login para acessar sua conta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Cargo</Label>
              <RadioGroup value={role} onValueChange={(value) => setRole(value as "coordenador" | "superior")}>
                <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <RadioGroupItem value="coordenador" id="coordenador" />
                  <Label htmlFor="coordenador" className="cursor-pointer flex-1">
                    Coordenador
                  </Label>
                </div>
                <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <RadioGroupItem value="superior" id="superior" />
                  <Label htmlFor="superior" className="cursor-pointer flex-1">
                    Superior
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Button type="submit" className="w-full bg-slate-800 hover:bg-slate-700">
              Entrar
            </Button>

            <div className="text-center">
              <button
                type="button"
                className="text-sm text-blue-600 hover:underline"
                onClick={() => toast.info("Funcionalidade de recuperação de senha ainda não implementada")}
              >
                Esqueceu sua senha?
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">OU</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => toast.info("Funcionalidade de criação de conta ainda não implementada")}
            >
              Criar conta
            </Button>

            <div className="mt-4 p-3 bg-blue-50 rounded-md text-xs text-gray-600 space-y-1">
              <p><strong>Credenciais de teste:</strong></p>
              <p>Superior: qualquer email + senha: admin123</p>
              <p>Coordenador: qualquer email + senha: coord123</p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
