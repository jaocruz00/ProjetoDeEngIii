import { QRCodeSVG } from "qrcode.react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Download } from "lucide-react";
import { Button } from "./ui/button";

interface Coordinator {
  id: string;
  name: string;
  document: string;
  age: string;
  camp: string;
  validationCode: string;
  createdAt: string;
}

interface QRCodeDisplayProps {
  coordinator: Coordinator;
}

export function QRCodeDisplay({ coordinator }: QRCodeDisplayProps) {
  const qrData = JSON.stringify({
    code: coordinator.validationCode,
    coordinatorId: coordinator.id,
    name: coordinator.name,
    camp: coordinator.camp,
  });

  const handleDownload = () => {
    const svg = document.getElementById("qr-code-svg");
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
      downloadLink.download = `qrcode-${coordinator.validationCode}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-lg">
        <div className="text-center space-y-3">
          <div>
            <p className="text-sm text-gray-600">Nome do Coordenador</p>
            <p className="text-gray-900">{coordinator.name}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-600">Acampamento</p>
            <p className="text-gray-900">{coordinator.camp}</p>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-2">Código de Validação</p>
            <Badge className="text-lg px-4 py-2 bg-indigo-600">
              {coordinator.validationCode}
            </Badge>
          </div>
        </div>
      </div>

      <Card className="p-6 bg-white">
        <div className="flex justify-center mb-4">
          <div className="bg-white p-4 rounded-lg">
            <QRCodeSVG
              id="qr-code-svg"
              value={qrData}
              size={200}
              level="H"
              includeMargin={true}
            />
          </div>
        </div>
        
        <Button onClick={handleDownload} className="w-full" variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Baixar QR Code
        </Button>
      </Card>

      <div className="text-sm text-gray-600 text-center space-y-1">
        <p>Este QR Code contém o código de validação do coordenador.</p>
        <p>Guarde-o com segurança para validação futura.</p>
      </div>
    </div>
  );
}
