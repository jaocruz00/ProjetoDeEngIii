import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { CreditCard, QrCode, FileText, Banknote, X, CheckCircle2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner@2.0.3";

interface PaymentPageProps {
  participant: any;
  formData: any;
  amount: number;
  paymentMethods: string[];
  onPaymentComplete: (paymentMethod: string) => void;
  onClose: () => void;
}

export function PaymentPage({
  participant,
  formData,
  amount,
  paymentMethods,
  onPaymentComplete,
  onClose,
}: PaymentPageProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [processingPayment, setProcessingPayment] = useState(false);

  const pixCode = `00020126580014br.gov.bcb.pix0136${Math.random().toString(36).substring(7)}520400005303986540${amount.toFixed(2)}5802BR5925ACAMPAMENTO6009SAO PAULO62070503***6304`;

  const boletoCode = `${Math.floor(Math.random() * 99999)}.${Math.floor(Math.random() * 99999)} ${Math.floor(Math.random() * 99999)}.${Math.floor(Math.random() * 999999)} ${Math.floor(Math.random() * 99999)}.${Math.floor(Math.random() * 999999)} ${Math.floor(Math.random() * 9)} ${Math.floor(10000000000000 + Math.random() * 90000000000000)}`;

  const handlePixPayment = () => {
    setProcessingPayment(true);
    // Simular processamento
    setTimeout(() => {
      setProcessingPayment(false);
      toast.success("Pagamento PIX processado!");
      onPaymentComplete("pix");
    }, 2000);
  };

  const handleCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
      toast.error("Por favor, preencha todos os dados do cartão");
      return;
    }
    setProcessingPayment(true);
    // Simular processamento
    setTimeout(() => {
      setProcessingPayment(false);
      toast.success("Pagamento com cartão aprovado!");
      onPaymentComplete("card");
    }, 2500);
  };

  const handleBoletoGenerate = () => {
    toast.success("Boleto gerado! (Simulação)");
    onPaymentComplete("boleto");
  };

  const handleCashPayment = () => {
    onPaymentComplete("cash");
  };

  const getParticipantName = () => {
    // Tentar encontrar campo de nome
    const nameField = Object.entries(formData).find(
      ([key, value]) =>
        key.toLowerCase().includes("nome") ||
        key.toLowerCase().includes("name")
    );
    return nameField ? nameField[1] as string : "Participante";
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl">Pagamento da Inscrição</h2>
            <p className="text-sm text-gray-600">Confirme os dados e escolha a forma de pagamento</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Dados do Participante */}
          <Card>
            <CardHeader>
              <CardTitle>Dados da Inscrição</CardTitle>
              <CardDescription>Confirme se os dados estão corretos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(formData).map(([key, value]) => (
                  <div key={key} className="space-y-1">
                    <p className="text-sm text-gray-600">{key}</p>
                    <p className="text-gray-900">
                      {Array.isArray(value)
                        ? value.join(", ")
                        : typeof value === "object"
                        ? `${value.min || ""} - ${value.max || ""}`
                        : value || "-"}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Valor do Pagamento */}
          <Card className="border-green-500 border-2">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Valor Total</p>
                <p className="text-4xl text-green-600">
                  R$ {amount.toFixed(2)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Métodos de Pagamento */}
          <Card>
            <CardHeader>
              <CardTitle>Forma de Pagamento</CardTitle>
              <CardDescription>Escolha como deseja realizar o pagamento</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={paymentMethods[0]} className="w-full">
                <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${paymentMethods.length}, 1fr)` }}>
                  {paymentMethods.includes("pix") && (
                    <TabsTrigger value="pix">
                      <QrCode className="w-4 h-4 mr-2" />
                      PIX
                    </TabsTrigger>
                  )}
                  {paymentMethods.includes("card") && (
                    <TabsTrigger value="card">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Cartão
                    </TabsTrigger>
                  )}
                  {paymentMethods.includes("boleto") && (
                    <TabsTrigger value="boleto">
                      <FileText className="w-4 h-4 mr-2" />
                      Boleto
                    </TabsTrigger>
                  )}
                  {paymentMethods.includes("cash") && (
                    <TabsTrigger value="cash">
                      <Banknote className="w-4 h-4 mr-2" />
                      Dinheiro
                    </TabsTrigger>
                  )}
                </TabsList>

                {/* PIX */}
                {paymentMethods.includes("pix") && (
                  <TabsContent value="pix" className="space-y-4">
                    <div className="text-center space-y-4">
                      <p className="text-sm text-gray-600">
                        Escaneie o QR Code abaixo com o app do seu banco
                      </p>
                      <div className="flex justify-center">
                        <div className="bg-white p-4 rounded-lg border">
                          <QRCodeSVG value={pixCode} size={200} level="H" includeMargin />
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">Ou copie o código PIX:</p>
                        <div className="flex gap-2">
                          <Input
                            value={pixCode}
                            readOnly
                            className="font-mono text-xs"
                          />
                          <Button
                            variant="outline"
                            onClick={() => {
                              navigator.clipboard.writeText(pixCode);
                              toast.success("Código PIX copiado!");
                            }}
                          >
                            Copiar
                          </Button>
                        </div>
                      </div>
                      <Button
                        onClick={handlePixPayment}
                        disabled={processingPayment}
                        className="w-full"
                      >
                        {processingPayment ? "Processando..." : "Confirmar Pagamento PIX"}
                      </Button>
                      <p className="text-xs text-gray-500">
                        * Após realizar o pagamento, clique em confirmar
                      </p>
                    </div>
                  </TabsContent>
                )}

                {/* Cartão */}
                {paymentMethods.includes("card") && (
                  <TabsContent value="card">
                    <form onSubmit={handleCardPayment} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="cardNumber">Número do Cartão</Label>
                        <Input
                          id="cardNumber"
                          placeholder="0000 0000 0000 0000"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cardName">Nome no Cartão</Label>
                        <Input
                          id="cardName"
                          placeholder="NOME COMO ESTÁ NO CARTÃO"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value.toUpperCase())}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="cardExpiry">Validade</Label>
                          <Input
                            id="cardExpiry"
                            placeholder="MM/AA"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="cardCvv">CVV</Label>
                          <Input
                            id="cardCvv"
                            placeholder="000"
                            maxLength={4}
                            type="password"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                          />
                        </div>
                      </div>
                      <Button type="submit" disabled={processingPayment} className="w-full">
                        {processingPayment ? "Processando..." : `Pagar R$ ${amount.toFixed(2)}`}
                      </Button>
                      <p className="text-xs text-gray-500 text-center">
                        * Seus dados estão protegidos com criptografia
                      </p>
                    </form>
                  </TabsContent>
                )}

                {/* Boleto */}
                {paymentMethods.includes("boleto") && (
                  <TabsContent value="boleto" className="space-y-4">
                    <div className="bg-amber-50 p-4 rounded-lg space-y-3">
                      <p className="text-sm text-gray-700">
                        ℹ️ O boleto será gerado e poderá ser pago em qualquer banco, lotérica ou app bancário.
                      </p>
                      <p className="text-sm text-gray-700">
                        Prazo de vencimento: 3 dias úteis
                      </p>
                    </div>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <p className="text-sm text-gray-600 mb-2">Código de Barras:</p>
                      <p className="font-mono text-sm">{boletoCode}</p>
                    </div>
                    <Button onClick={handleBoletoGenerate} className="w-full">
                      <FileText className="w-4 h-4 mr-2" />
                      Gerar e Baixar Boleto
                    </Button>
                    <p className="text-xs text-gray-500 text-center">
                      * O boleto será enviado para o e-mail cadastrado
                    </p>
                  </TabsContent>
                )}

                {/* Dinheiro */}
                {paymentMethods.includes("cash") && (
                  <TabsContent value="cash" className="space-y-4">
                    <div className="bg-blue-50 p-6 rounded-lg space-y-4 text-center">
                      <Banknote className="w-16 h-16 mx-auto text-blue-600" />
                      <div>
                        <h3 className="text-lg text-gray-900 mb-2">Pagamento em Dinheiro</h3>
                        <p className="text-sm text-gray-600">
                          O participante deve realizar o pagamento presencialmente no valor de:
                        </p>
                        <p className="text-3xl text-blue-600 mt-3">R$ {amount.toFixed(2)}</p>
                      </div>
                      <div className="bg-white p-4 rounded border">
                        <p className="text-sm text-gray-700">
                          Após receber o pagamento em dinheiro, clique no botão abaixo para validar a inscrição.
                        </p>
                      </div>
                    </div>
                    <Button onClick={handleCashPayment} className="w-full bg-blue-600 hover:bg-blue-700">
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Validar Pagamento Recebido
                    </Button>
                  </TabsContent>
                )}
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
