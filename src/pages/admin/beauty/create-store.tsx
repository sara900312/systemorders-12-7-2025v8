import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Lock, Store, ArrowLeft, Loader2 } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';

const BEAUTY_EDGE_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_BEAUTY_URL || 'https://ykyzviqwscrjjkucorlp.supabase.co'}/functions/v1/create-store`;
const BEAUTY_ANON_KEY = import.meta.env.VITE_SUPABASE_BEAUTY_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps';

const CreateBeautyStore = () => {
  const [storeName, setStoreName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const validateForm = (): boolean => {
    if (!storeName.trim()) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال اسم المتجر',
        variant: 'destructive',
      });
      return false;
    }

    if (!password.trim()) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال كلمة المرور',
        variant: 'destructive',
      });
      return false;
    }

    if (password.length < 4) {
      toast({
        title: 'تنبيه',
        description: 'يجب أن تكون كلمة المرور على الأقل 4 أحرف',
        variant: 'destructive',
      });
      return false;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'تنبيه',
        description: 'كلمات المرور غير متطابقة',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      console.log('🔵 Creating Beauty store...');

      const response = await fetch(BEAUTY_EDGE_FUNCTION_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${BEAUTY_ANON_KEY}`,
        },
        body: JSON.stringify({
          name: storeName.trim(),
          password: password.trim(),
          owner_email: null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ Error creating store:', data);
        toast({
          title: 'خطأ في الإنشاء',
          description: data.error || 'فشل في إنشاء المتجر',
          variant: 'destructive',
        });
        return;
      }

      console.log('✅ Store created successfully:', data);

      toast({
        title: 'تم بنجاح',
        description: `تم إنشاء المتجر "${storeName}" بنجاح. رقم المتجر: ${data.store_id}`,
      });

      setTimeout(() => {
        navigate('/admin-beauty-dashboard');
      }, 1500);
    } catch (error) {
      console.error('❌ Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'حدث خطأ أثناء إنشاء المتجر';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 p-4" dir="rtl">
      {/* Theme and Language Controls */}
      <div className="fixed top-4 left-4 z-50 flex gap-2">
        <ThemeToggle />
        <LanguageToggle />
      </div>

      {/* Back Button */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/admin-beauty-dashboard')}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          رجوع
        </Button>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary flex items-center justify-center gap-2">
            <Store className="w-6 h-6" />
            إنشاء متجر جديد
          </CardTitle>
          <CardDescription>
            نظام الجمال والعناية الشخصية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateStore} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="store-name" className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                اسم المتجر
              </Label>
              <Input
                id="store-name"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="أدخل اسم متجرك"
                required
                className="text-right"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                كلمة المرور
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="text-right"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                تأكيد كلمة المرور
              </Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="text-right"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full gap-2"
              disabled={isLoading || !storeName.trim() || !password.trim() || !confirmPassword.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  جاري الإنشاء...
                </>
              ) : (
                'إنشاء المتجر'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateBeautyStore;
