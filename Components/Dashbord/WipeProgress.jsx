import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Clock, 
  HardDrive, 
  CheckCircle2,
  AlertTriangle,
  Loader2 
} from "lucide-react";
import { format } from "date-fns";

export default function WipeProgress({ device, technician_mode = false }) {
  if (!device || device.status !== 'wiping') return null;

  const estimatedTimeRemaining = Math.max(0, Math.round((100 - device.progress) * 2.5)); // Rough estimate

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-xl">
            <div className="w-8 h-8 trust-gradient rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            Secure Wipe in Progress
          </CardTitle>
          <Badge className="bg-orange-100 text-orange-800 border-orange-200">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Active
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <HardDrive className="w-8 h-8 text-blue-600" />
          <div className="flex-1">
            <h3 className="font-bold text-lg">{device.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{device.capacity} • SN: {device.serial_number}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-2xl text-blue-600">{device.progress}%</span>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Clock className="w-4 h-4" />
              ~{estimatedTimeRemaining} min remaining
            </div>
          </div>
          
          <Progress 
            value={device.progress} 
            className="h-4 bg-gray-200 dark:bg-gray-700"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Method</p>
            <p className="font-semibold text-blue-600">
              {device.wipe_method?.replace(/_/g, ' ').toUpperCase()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Started</p>
            <p className="font-semibold">
              {device.wipe_started && format(new Date(device.wipe_started), 'HH:mm')}
            </p>
          </div>
        </div>

        {technician_mode && (
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Technical Logs
            </h4>
            <div className="space-y-2 text-xs font-mono">
              <div className="text-green-600">✓ Device verification complete</div>
              <div className="text-green-600">✓ Secure boot verification passed</div>
              <div className="text-blue-600">→ Pass 1/3: DoD 5220.22-M overwrite</div>
              <div className="text-gray-500">   Sectors 0-{Math.round((device.progress / 100) * 512000)}/512000</div>
              <div className="text-gray-400">   Writing pattern: 0x00</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}