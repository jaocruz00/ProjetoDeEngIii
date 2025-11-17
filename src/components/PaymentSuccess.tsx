import { useEffect, useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { CheckCircle2, Mail, Download, X } from "lucide-react";
import { motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { Badge } from "./ui/badge";

interface PaymentSuccessProps {
  participant: any;
  participantCode: string;
  participantName: string;
  paymentMethod: string;
  amount: number;
  onClose: () => void;
}

export function PaymentSuccess({
  participant,
  participantCode,
  participantName,
  paymentMethod,
  amount,
  onClose,
}: PaymentSuccessProps) {
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    // Simular envio de e-mail após 2 segundos
    const timer = setTimeout(() => {
      setEmailSent(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      pix: "PIX",
      card: "Cartão de Crédito/Débito",
      boleto: "Boleto Bancário",
      cash: "Dinheiro",
    };
    return labels[method] || method;
  };

  const qrData = JSON.stringify({
    code: participantCode,
    participantId: participant.id,
    name: participantName,
    status: "paid",
  });

  const handleDownload = () => {
    const svg = document.getElementById("participant-qr-code");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");

      const downloadLink = document.createElement("a");
      downloadLink.download = `participante-${participantCode}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-lg max-w-2xl w-full"
      >
        <div className="p-6 space-y-6">
          {/* Animação de Sucesso */}
          <div className="text-center space-y-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.2,
                type: "spring",
                stiffness: 260,
                damping: 20,
              }}
              className="mx-auto w-24 h-24 bg-green-100 rounded-full flex items-center justify-center"
            >
              <CheckCircle2 className="w-16 h-16 text-green-600" />
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <h2 className="text-2xl text-gray-900">Participante Cadastrado com Sucesso!</h2>
              <p className="text-gray-600 mt-2">
                A inscrição foi confirmada e o pagamento foi processado.
              </p>
            </motion.div>
          </div>

          {/* Detalhes do Pagamento */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Participante</p>
                    <p className="text-gray-900">{participantName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Código</p>
                    <Badge className="bg-green-600">{participantCode}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Forma de Pagamento</p>
                    <p className="text-gray-900">{getPaymentMethodLabel(paymentMethod)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Valor Pago</p>
                    <p className="text-gray-900">R$ {amount.toFixed(2)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">Status</p>
                    <Badge className="bg-green-600">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      PAGO
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* QR Code do Participante */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <h3 className="text-gray-900">QR Code de Validação</h3>
                  <p className="text-sm text-gray-600">
                    Use este código para validar a entrada do participante
                  </p>
                  <div className="flex justify-center">
                    <div className="bg-white p-4 rounded-lg border">
                      <QRCodeSVG
                        id="participant-qr-code"
                        value={qrData}
                        size={180}
                        level="H"
                        includeMargin
                      />
                    </div>
                  </div>
                  <Button onClick={handleDownload} variant="outline" className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Baixar QR Code
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Confirmação de E-mail */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1 }}
          >
            {!emailSent ? (
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                <span className="text-sm">Enviando confirmação por e-mail...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-green-600">
                <Mail className="w-4 h-4" />
                <span className="text-sm">E-mail de confirmação enviado com sucesso!</span>
              </div>
            )}
          </motion.div>

          {/* Botão de Fechar */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <Button onClick={onClose} className="w-full" size="lg">
              Cadastrar Novo Participante
            </Button>
          </motion.div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
