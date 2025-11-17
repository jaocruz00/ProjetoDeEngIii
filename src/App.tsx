import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Button } from "./components/ui/button";
import { CoordinatorManagement } from "./components/CoordinatorManagement";
import { FormBuilder } from "./components/FormBuilder";
import { LoginScreen } from "./components/LoginScreen";
import { CoordinatorDashboard } from "./components/CoordinatorDashboard";
import { Reports } from "./components/Reports";
import { Toaster } from "./components/ui/sonner";
import { DemoGuide } from "./components/DemoGuide";
import { DataMigration } from "./components/DataMigration";

type UserRole = "superior" | "coordenador" | null;

export default function App() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [userEmail, setUserEmail] = useState("");

  const handleLogin = (role: "superior" | "coordenador", email: string) => {
    setUserRole(role);
    setUserEmail(email);
  };

  const handleLogout = () => {
    setUserRole(null);
    setUserEmail("");
  };

  // Tela de Login
  if (!userRole) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  // Painel do Coordenador
  if (userRole === "coordenador") {
    return (
      <>
        <CoordinatorDashboard userEmail={userEmail} onLogout={handleLogout} />
        <Toaster />
      </>
    );
  }

  // Painel do Superior (Administrador)
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-gray-900">Painel do Administrador</h1>
                <p className="text-gray-600">Gerenciamento de acampamentos e coordenadores</p>
                <p className="text-sm text-gray-500 mt-1">Logado como: {userEmail}</p>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Sair
              </Button>
            </div>
          </div>

          <Tabs defaultValue="coordinators" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="coordinators">Gerenciamento de Coordenador</TabsTrigger>
              <TabsTrigger value="forms">Cadastro de Formulário</TabsTrigger>
              <TabsTrigger value="reports">Relatórios</TabsTrigger>
              <TabsTrigger value="migration">Migração</TabsTrigger>
            </TabsList>

            <TabsContent value="coordinators" className="mt-6">
              <CoordinatorManagement />
            </TabsContent>

            <TabsContent value="forms" className="mt-6">
              <DemoGuide />
              <FormBuilder />
            </TabsContent>

            <TabsContent value="reports" className="mt-6">
              <Reports />
            </TabsContent>

            <TabsContent value="migration" className="mt-6">
              <DataMigration />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Toaster />
    </>
  );
}
