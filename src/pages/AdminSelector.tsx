import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { Cpu, Sparkles, LogOut } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const AdminSelector = () => {
  const navigate = useNavigate();
  const { dir } = useLanguage();

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminProject');
    navigate('/admin-login');
  };

  const handleSelectPC = () => {
    localStorage.setItem('adminProject', 'pc');
    navigate('/admin-pc-dashboard');
  };

  const handleSelectBeauty = () => {
    localStorage.setItem('adminProject', 'beauty');
    navigate('/admin-beauty-dashboard');
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 p-4"
      dir={dir}
    >
      {/* Theme and Language Controls */}
      <div className="fixed top-4 left-4 z-50 flex gap-2">
        <ThemeToggle />
        <LanguageToggle />
      </div>

      {/* Logout Button */}
      <div className="fixed top-4 right-4 z-50">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleLogout}
          className="flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          {dir === 'rtl' ? 'تسجيل الخروج' : 'Logout'}
        </Button>
      </div>

      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-primary">
          {dir === 'rtl' ? 'نظام تتبع الطلبات' : 'Order Tracking System'}
        </h1>
        <p className="text-muted-foreground text-lg">
          {dir === 'rtl' ? 'منصة إدارة وتتبع الطلبات' : 'Order Management & Tracking Platform'}
        </p>
      </div>

      {/* Project Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
        {/* PC System Card */}
        <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer border-2 hover:border-primary/50">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-3">
              <div className="p-3 bg-blue-100 rounded-full">
                <Cpu className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <CardTitle className="text-2xl">
              {dir === 'rtl' ? 'نظام الحواسيب' : 'PC System'}
            </CardTitle>
            <CardDescription>
              {dir === 'rtl' ? 'إدارة طلبات نظام الحواسيب والملحقات' : 'Manage PC orders and accessories'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-6 text-center">
              {dir === 'rtl' ? 'تتبع وإدارة جميع طلبات نظام الحواسيب والمكونات' : 'Track and manage all PC system orders and components'}
            </p>
            <Button
              onClick={handleSelectPC}
              className="w-full"
              size="lg"
            >
              {dir === 'rtl' ? 'الدخول' : 'Enter'}
            </Button>
          </CardContent>
        </Card>

        {/* Beauty System Card */}
        <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer border-2 hover:border-primary/50">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-3">
              <div className="p-3 bg-pink-100 rounded-full">
                <Sparkles className="w-8 h-8 text-pink-600" />
              </div>
            </div>
            <CardTitle className="text-2xl">
              {dir === 'rtl' ? 'نظام الجمال' : 'Beauty System'}
            </CardTitle>
            <CardDescription>
              {dir === 'rtl' ? 'إدارة طلبات منتجات الجمال والعناية' : 'Manage beauty products and care orders'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-6 text-center">
              {dir === 'rtl' ? 'تتبع وإدارة جميع طلبات منتجات الجمال والعناية الشخصية' : 'Track and manage all beauty and personal care product orders'}
            </p>
            <Button
              onClick={handleSelectBeauty}
              className="w-full"
              size="lg"
            >
              {dir === 'rtl' ? 'الدخول' : 'Enter'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminSelector;
