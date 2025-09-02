
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  FileText, 
  Code, 
  QrCode,
  CheckCircle,
  Shield,
  Calendar,
  User
} from "lucide-react";
import { format } from "date-fns";

export default function CertificatePreview({ certificate, device }) {
  if (!certificate || !device) return null;

  const handleDownloadPDF = () => {
    // Simulate PDF generation
    const element = document.createElement('a');
    const file = new Blob([
      `SecureWipe Pro Wipe Certificate\n\n` +
      `Certificate ID: ${certificate.certificate_id}\n` +
      `Device: ${device.name}\n` +
      `Serial: ${device.serial_number}\n` +
      `Method: ${certificate.wipe_method}\n` +
      `Standard: ${certificate.compliance_standard}\n` +
      `Completed: ${format(new Date(device.wipe_completed), 'PPP p')}\n` +
      `Verification Hash: ${certificate.verification_hash}\n` +
      `\nThis certificate verifies that the above device has been securely wiped according to ${certificate.compliance_standard} standards.`
    ], { type: 'application/pdf' });
    element.href = URL.createObjectURL(file);
    element.download = `SecureWipe-Pro-Certificate-${certificate.certificate_id}.pdf`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadJSON = () => {
    const jsonData = {
      certificate_id: certificate.certificate_id,
      device_name: device.name,
      device_serial: device.serial_number,
      wipe_method: certificate.wipe_method,
      compliance_standard: certificate.compliance_standard,
      verification_hash: certificate.verification_hash,
      wipe_completed: device.wipe_completed,
      technician: certificate.technician_name,
      organization: certificate.organization
    };
    
    const element = document.createElement('a');
    const file = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = `SecureWipe-Pro-Certificate-${certificate.certificate_id}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-800 dark:to-gray-900">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <CheckCircle className="w-4 h-4 text-white" />
          </div>
          Wipe Certificate Generated
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Device</p>
              <p className="font-bold text-lg">{device.name}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                SN: {device.serial_number}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Certificate ID</p>
              <p className="font-mono text-sm bg-white dark:bg-gray-800 px-3 py-2 rounded-lg border">
                {certificate.certificate_id}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Method</p>
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                  {certificate.wipe_method?.replace(/_/g, ' ')}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Standard</p>
                <Badge className="bg-green-100 text-green-800 border-green-200">
                  {certificate.compliance_standard}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center mb-4">
              <QrCode className="w-12 h-12 text-gray-400" />
            </div>
            <p className="text-sm text-center text-gray-600 dark:text-gray-400">
              Verification QR Code
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 text-center mt-1">
              Scan to verify certificate authenticity
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Calendar className="w-4 h-4" />
            <span>Completed: {format(new Date(device.wipe_completed), 'PPP p')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Shield className="w-4 h-4" />
            <span>Verification Hash: {certificate.verification_hash?.substring(0, 16)}...</span>
          </div>
          {certificate.technician_name && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <User className="w-4 h-4" />
              <span>Technician: {certificate.technician_name}</span>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button 
            onClick={handleDownloadPDF}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <FileText className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
          <Button 
            onClick={handleDownloadJSON}
            variant="outline"
            className="flex-1 border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl"
          >
            <Code className="w-4 h-4 mr-2" />
            Download JSON
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
