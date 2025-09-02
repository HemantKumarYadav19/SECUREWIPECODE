import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Laptop, 
  Smartphone, 
  HardDrive, 
  Usb, 
  Tablet,
  Monitor,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Shield
} from "lucide-react";

const deviceIcons = {
  laptop: Laptop,
  desktop: Monitor,
  smartphone: Smartphone,
  tablet: Tablet,
  external_drive: HardDrive,
  usb: Usb
};

const statusConfig = {
  connected: { 
    color: 'bg-blue-100 text-blue-800 border-blue-200', 
    icon: Shield,
    label: 'Ready to Wipe'
  },
  wiping: { 
    color: 'bg-orange-100 text-orange-800 border-orange-200', 
    icon: Loader2,
    label: 'Wiping in Progress'
  },
  completed: { 
    color: 'bg-green-100 text-green-800 border-green-200', 
    icon: CheckCircle,
    label: 'Wipe Complete'
  },
  error: { 
    color: 'bg-red-100 text-red-800 border-red-200', 
    icon: AlertTriangle,
    label: 'Error'
  },
  disconnected: { 
    color: 'bg-gray-100 text-gray-800 border-gray-200', 
    icon: Shield,
    label: 'Disconnected'
  }
};

export default function DeviceCard({ device, onWipe, isWiping }) {
  const DeviceIcon = deviceIcons[device.type] || HardDrive;
  const statusInfo = statusConfig[device.status];
  const StatusIcon = statusInfo.icon;

  return (
    <Card className="hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-white dark:bg-gray-800">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 trust-gradient rounded-xl flex items-center justify-center shadow-lg">
              <DeviceIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">{device.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{device.capacity}</p>
              {device.serial_number && (
                <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                  SN: {device.serial_number}
                </p>
              )}
            </div>
          </div>
          
          <Badge className={`${statusInfo.color} border flex items-center gap-1.5 px-3 py-1.5`}>
            <StatusIcon className={`w-3.5 h-3.5 ${device.status === 'wiping' ? 'animate-spin' : ''}`} />
            {statusInfo.label}
          </Badge>
        </div>

        {device.status === 'wiping' && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Progress: {device.progress}%
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Method: {device.wipe_method?.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>
            <Progress 
              value={device.progress} 
              className="h-2 bg-gray-200 dark:bg-gray-700"
            />
          </div>
        )}

        {device.status === 'connected' && (
          <Button 
            onClick={() => onWipe(device)}
            disabled={isWiping}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
          >
            {isWiping ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Starting Secure Wipe...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 mr-2" />
                Wipe Device Safely
              </>
            )}
          </Button>
        )}

        {device.status === 'completed' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Secure wipe completed successfully</span>
            </div>
            <Button 
              variant="outline" 
              className="w-full border-green-200 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-xl"
            >
              Download Certificate
            </Button>
          </div>
        )}

        {device.status === 'error' && (
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">Wipe failed. Please retry or contact support.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}