import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { AlertCircle } from "lucide-react";

export function DemoGuide() {
  return (
    <Card className="border-blue-500 border-2 mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-blue-600" />
          Como Testar o Sistema de Edição e Notificação
        </CardTitle>
        <CardDescription>Siga os passos abaixo para ver todas as funcionalidades</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3 text-sm">
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">1</span>
            <span>Faça login como <strong>Superior</strong> e crie um formulário com grupo e configurações de pagamento</span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">2</span>
            <span>Faça logout e entre como <strong>Coordenador</strong> usando um dos códigos gerados</span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">3</span>
            <span>Cadastre pelo menos 1 participante usando o formulário criado</span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">4</span>
            <span>Faça logout e entre novamente como <strong>Superior</strong></span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">5</span>
            <span>Vá em "Cadastro de Formulário", encontre o formulário nos "Formulários Salvos" e clique no ícone de <strong>Editar</strong></span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">6</span>
            <span>Um alerta aparecerá informando que o formulário tem participantes. Confirme a edição</span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">7</span>
            <span>Faça alterações no formulário e clique em <strong>"Atualizar Formulário"</strong></span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">8</span>
            <span>Uma mensagem confirmará que os coordenadores foram notificados (simulação de e-mail no console)</span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">9</span>
            <span>Faça logout e entre como <strong>Coordenador</strong> novamente</span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0 bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center">10</span>
            <span>🎉 Um <strong>pop-up de notificação</strong> aparecerá automaticamente informando sobre a atualização do formulário!</span>
          </li>
        </ol>

        <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
          <p className="text-sm text-amber-800">
            <strong>💡 Dica:</strong> Você também pode clicar no botão "Notificações" no cabeçalho do Coordenador para ver as notificações a qualquer momento.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
