import React, { useEffect } from 'react';
import { User } from '@/entities/all';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, ShieldCheck, LogIn } from 'lucide-react';
import UserManagementTab from '../components/admin/UserManagementTab';
import WipeActivityTab from '../components/admin/WipeActivityTab';
import LoginHistoryTab from '../components/admin/LoginHistoryTab';

export default function AdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const currentUser = await User.me();
        if (currentUser.role !== 'admin') {
          navigate(createPageUrl('Dashboard'));
        }
      } catch (error) {
        navigate(createPageUrl('Dashboard'));
      }
    };
    checkAdmin();
  }, [navigate]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Control Center</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">System-wide monitoring and management</p>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            User Management
          </TabsTrigger>
          <TabsTrigger value="wipes" className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            Wipe Activity
          </TabsTrigger>
          <TabsTrigger value="logins" className="flex items-center gap-2">
            <LogIn className="w-4 h-4" />
            Login History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="users">
          <UserManagementTab />
        </TabsContent>
        <TabsContent value="wipes">
          <WipeActivityTab />
        </TabsContent>
        <TabsContent value="logins">
          <LoginHistoryTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}