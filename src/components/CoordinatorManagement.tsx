import { CoordinatorRegistration } from "./CoordinatorRegistration";
import { CoordinatorList } from "./CoordinatorList";

export function CoordinatorManagement() {
  return (
    <div className="space-y-6">
      {/* Bloco 1: Cadastro de Novo Coordenador */}
      <CoordinatorRegistration />
      
      {/* Bloco 2: Lista e Gerenciamento de Coordenadores */}
      <CoordinatorList />
    </div>
  );
}
