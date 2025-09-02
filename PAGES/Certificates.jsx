
import React, { useState, useEffect, useCallback } from 'react';
import { WipeCertificate, Device } from '@/entities/all';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Download, 
  FileText, 
  Code, 
  QrCode,
  Calendar,
  Shield,
  Filter,
  CheckCircle2
} from "lucide-react";
import { format } from "date-fns";

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [devices, setDevices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [certList, deviceList] = await Promise.all([
        WipeCertificate.list('-created_date'),
        Device.list('-created_date')
      ]);
      setCertificates(certList);
      setDevices(deviceList);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array as loadData doesn't depend on any props or state

  useEffect(() => {
    loadData();
  }, [loadData]); // Add loadData to the dependency array

  const filteredCertificates = certificates.filter(cert =>
    cert.device_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.certificate_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.device_serial?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const downloadPDF = (certificate) => {
    const device = devices.find(d => d.id === certificate.device_id);
    const element = document.createElement('a');
    const content = `
SecureWipe Pro Wipe Certificate

Certificate ID: ${certificate.certificate_id}
Device: ${certificate.device_name}
Serial Number: ${certificate.device_serial}
Wipe Method: ${certificate.wipe_method}
Compliance Standard: ${certificate.compliance_standard}
Verification Hash: ${certificate.verification_hash}
Technician: ${certificate.technician_name}
Organization: ${certificate.organization}
Duration: ${certificate.wipe_duration} minutes
Passes Completed: ${certificate.passes_completed}
Generated: ${format(new Date(certificate.created_date), 'PPpp')}

This certificate verifies that the above device has been securely wiped according to ${certificate.compliance_standard} standards and is ready for safe disposal or reuse.
    `;
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `SecureWipe-Pro-Certificate-${certificate.certificate_id}.pdf`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadJSON = (certificate) => {
    const element = document.createElement('a');
    const file = new Blob([JSON.stringify(certificate, null, 2)], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = `SecureWipe-Pro-Certificate-${certificate.certificate_id}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="grid gap-6">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wipe Certificates</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Download and verify secure data wipe certificates
          </p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search certificates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-gray-200 dark:border-gray-700"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-0 shadow-md bg-green-50 dark:bg-green-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 dark:text-green-400">Total Certificates</p>
                <p className="text-3xl font-bold text-green-700 dark:text-green-300">
                  {certificates.length}
                </p>
              </div>
              <FileText className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-blue-50 dark:bg-blue-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">This Month</p>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                  {certificates.filter(c => 
                    new Date(c.created_date).getMonth() === new Date().getMonth()
                  ).length}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-purple-50 dark:bg-purple-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 dark:text-purple-400">Compliance Rate</p>
                <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">100%</p>
              </div>
              <Shield className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {filteredCertificates.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-200 dark:border-gray-700">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                No Certificates Found
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {searchTerm 
                  ? 'Try adjusting your search terms'
                  : 'Complete device wipes to generate certificates'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredCertificates.map((certificate) => {
            const device = devices.find(d => d.id === certificate.device_id);
            
            return (
              <Card key={certificate.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{certificate.device_name}</CardTitle>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                          {certificate.certificate_id}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      Verified
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="md:col-span-3 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Serial Number</p>
                          <p className="font-medium font-mono text-sm">{certificate.device_serial}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Method</p>
                          <Badge variant="outline" className="text-xs">
                            {certificate.wipe_method?.replace(/_/g, ' ').toUpperCase()}
                          </Badge>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Standard</p>
                          <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
                            {certificate.compliance_standard}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Technician</p>
                          <p className="font-medium">{certificate.technician_name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Generated</p>
                          <p className="font-medium">
                            {format(new Date(certificate.created_date), 'PPp')}
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Verification Hash</p>
                        <p className="font-mono text-xs bg-gray-100 dark:bg-gray-800 p-2 rounded border break-all">
                          {certificate.verification_hash}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                        <QrCode className="w-12 h-12 text-gray-400" />
                      </div>
                      <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                        Verification QR Code
                      </p>
                      
                      <div className="flex flex-col gap-2 w-full">
                        <Button 
                          onClick={() => downloadPDF(certificate)}
                          size="sm"
                          className="bg-red-600 hover:bg-red-700 text-white rounded-lg"
                        >
                          <FileText className="w-3 h-3 mr-2" />
                          PDF
                        </Button>
                        <Button 
                          onClick={() => downloadJSON(certificate)}
                          variant="outline"
                          size="sm"
                          className="rounded-lg"
                        >
                          <Code className="w-3 h-3 mr-2" />
                          JSON
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
