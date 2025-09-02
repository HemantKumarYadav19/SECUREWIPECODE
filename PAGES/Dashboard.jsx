
import React, { useState, useEffect } from 'react';
import { Device, WipeCertificate, User, UserLogin } from '@/entities/all';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Plus, 
  Settings, 
  Zap,
  HardDrive,
  Smartphone,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

import DeviceCard from "../components/dashboard/DeviceCard";
import WipeProgress from "../components/dashboard/WipeProgress";
import CertificatePreview from "../components/dashboard/CertificatePreview";

export default function Dashboard() {
  const [devices, setDevices] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [technicianMode, setTechnicianMode] = useState(false);
  const [isWiping, setIsWiping] = useState(false);
  const [activeWipe, setActiveWipe] = useState(null);
  const [completedWipe, setCompletedWipe] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const initialize = async () => {
      loadDevices();
      loadCertificates();
      try {
        const user = await User.me();
        setCurrentUser(user);
        recordLogin(user);
      } catch (e) {
        console.log("User not logged in");
      }
    };
    initialize();
  }, []);

  const recordLogin = async (user) => {
    if (sessionStorage.getItem('login_recorded')) {
      return;
    }
    try {
      await UserLogin.create({
        user_email: user.email,
        user_full_name: user.full_name,
        login_timestamp: new Date().toISOString(),
        ip_address: '192.168.1.1',
        user_agent: 'Chrome on Windows'
      });
      await User.update(user.id, { last_login_timestamp: new Date().toISOString() });
      sessionStorage.setItem('login_recorded', 'true');
    } catch (error) {
      console.error("Failed to record login:", error);
    }
  };

  const loadDevices = async () => {
    try {
      const deviceList = await Device.list('-created_date');
      setDevices(deviceList);
    } catch (error) {
      console.error('Error loading devices:', error);
    }
  };

  const loadCertificates = async () => {
    try {
      const certList = await WipeCertificate.list('-created_date');
      setCertificates(certList);
    } catch (error) {
      console.error('Error loading certificates:', error);
    }
  };

  const startWipe = async (device) => {
    setIsWiping(true);
    setActiveWipe(device);
    
    try {
      // Update device status to wiping
      await Device.update(device.id, {
        status: 'wiping',
        progress: 0,
        wipe_started: new Date().toISOString(),
        wipe_method: 'nist_sp800_88',
        wiped_by_email: currentUser?.email,
        wiped_by_name: currentUser?.full_name
      });

      // Simulate wiping progress
      simulateWipeProgress(device, currentUser);
    } catch (error) {
      console.error('Error starting wipe:', error);
      setIsWiping(false);
      setActiveWipe(null);
    }
  };

  const simulateWipeProgress = async (device, user) => {
    for (let progress = 0; progress <= 100; progress += 5) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second per 5%
      
      try {
        const updatedDevice = await Device.update(device.id, {
          progress,
          ...(progress === 100 && {
            status: 'completed',
            wipe_completed: new Date().toISOString()
          })
        });

        if (progress === 100) {
          // Generate certificate
          const certificate = await WipeCertificate.create({
            certificate_id: `SWP-${Date.now()}`,
            device_id: device.id,
            device_name: device.name,
            device_serial: device.serial_number,
            wipe_method: 'nist_sp800_88',
            compliance_standard: 'NIST_SP800_88',
            verification_hash: generateHash(),
            qr_code_data: `verify:${Date.now()}`,
            wiped_by_email: user?.email,
            wiped_by_name: user?.full_name,
            organization: 'SecureWipe Pro Facility',
            wipe_duration: 20,
            passes_completed: 3
          });
          
          if (user) {
              const updatedWipeCount = (user.total_wipes_completed || 0) + 1;
              await User.update(user.id, { total_wipes_completed: updatedWipeCount });
          }

          setCompletedWipe({ device: updatedDevice, certificate });
          setIsWiping(false);
          setActiveWipe(null);
          loadDevices();
          loadCertificates();
        }
      } catch (error) {
        console.error('Error updating progress:', error);
      }
    }
  };

  const generateHash = () => {
    return Array.from({length: 64}, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  };

  const addMockDevice = async () => {
    const mockDevices = [
      {
        name: "Dell Latitude 7420",
        type: "laptop",
        capacity: "512GB SSD",
        serial_number: `DL${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        status: "connected"
      },
      {
        name: "iPhone 13 Pro",
        type: "smartphone", 
        capacity: "256GB",
        serial_number: `IP${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        status: "connected"
      },
      {
        name: "Samsung External SSD",
        type: "external_drive",
        capacity: "1TB",
        serial_number: `SM${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        status: "connected"
      }
    ];

    const randomDevice = mockDevices[Math.floor(Math.random() * mockDevices.length)];
    await Device.create(randomDevice);
    loadDevices();
  };

  const wipingDevice = devices.find(d => d.status === 'wiping');
  const connectedDevices = devices.filter(d => d.status === 'connected');
  const completedDevices = devices.filter(d => d.status === 'completed');

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">SecureWipe Pro</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Secure data wiping for IT asset recycling</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch 
              id="technician-mode" 
              checked={technicianMode}
              onCheckedChange={setTechnicianMode}
            />
            <Label htmlFor="technician-mode" className="text-sm font-medium">
              Technician Mode
            </Label>
          </div>
          
          <Button 
            onClick={addMockDevice}
            variant="outline" 
            className="flex items-center gap-2 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            Add Device
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-md bg-blue-50 dark:bg-blue-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">Connected Devices</p>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">{connectedDevices.length}</p>
              </div>
              <HardDrive className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-orange-50 dark:bg-orange-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 dark:text-orange-400">In Progress</p>
                <p className="text-3xl font-bold text-orange-700 dark:text-orange-300">
                  {devices.filter(d => d.status === 'wiping').length}
                </p>
              </div>
              <Zap className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-green-50 dark:bg-green-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 dark:text-green-400">Completed</p>
                <p className="text-3xl font-bold text-green-700 dark:text-green-300">{completedDevices.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-purple-50 dark:bg-purple-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 dark:text-purple-400">Certificates</p>
                <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">{certificates.length}</p>
              </div>
              <Shield className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Wipe Progress */}
      {wipingDevice && (
        <WipeProgress device={wipingDevice} technician_mode={technicianMode} />
      )}

      {/* Certificate Preview */}
      {completedWipe && (
        <CertificatePreview 
          certificate={completedWipe.certificate} 
          device={completedWipe.device} 
        />
      )}

      {/* Connected Devices */}
      {connectedDevices.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Connected Devices ({connectedDevices.length})
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connectedDevices.map((device) => (
              <DeviceCard 
                key={device.id} 
                device={device}
                onWipe={startWipe}
                isWiping={isWiping}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {devices.length === 0 && (
        <Card className="border-2 border-dashed border-gray-200 dark:border-gray-700">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 trust-gradient rounded-full flex items-center justify-center mb-6">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Devices Connected</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Connect devices via USB or network to begin secure wiping
            </p>
            <Button 
              onClick={addMockDevice}
              className="trust-gradient text-white rounded-xl shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Sample Device
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
