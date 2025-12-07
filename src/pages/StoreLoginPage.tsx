import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Lock, Store, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { supabaseMain, supabaseSecond } from '@/lib/supabaseClients';

const StoreLoginPage = () => {
  const [storeName, setStoreName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const project = searchParams.get('project') || 'pc';

  const projectConfig = {
    pc: {
      name: 'نظام الحواسيب',
      supabaseClient: supabaseMain,
      storeCategory: 'PC',
    },
    beauty: {
      name: 'نظام الجمال',
      supabaseClient: supabaseSecond,
      storeCategory: 'Beauty',
    },
  };

  const config = projectConfig[project as keyof typeof projectConfig] || projectConfig.pc;

  useEffect(() => {
    if (!projectConfig[project as keyof typeof projectConfig]) {
      toast({
        title: "خطأ",
        description: "مشروع غير صحيح",
        variant: "destructive",
      });
      navigate('/store-project-selector');
    }
  }, [project, navigate, toast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !password.trim()) return;

    setIsLoading(true);
    console.log('🔵 Attempting store login for project:', project);

    try {
      // Query the stores table with the project-specific client
      const { data: stores, error } = await config.supabaseClient
        .from('stores')
        .select('id, name, password, created_at, owner_email')
        .eq('name', storeName.trim());

      console.log('🔵 Store query response:', { storesCount: stores?.length, error });

      if (error) {
        console.error('Store login error:', error);
        toast({
          title: "خطأ في تسجيل الدخول",
          description: "اسم المتجر أو كلمة المرور غير صحيحة",
          variant: "destructive",
        });
        return;
      }

      if (!stores || stores.length === 0) {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: "المتجر غير موجود في هذا المشروع",
          variant: "destructive",
        });
        return;
      }

      const store = stores[0];

      // Verify password (simple comparison - in production should use bcrypt)
      if (password !== store.password) {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: "اسم المتجر أو كلمة المرور غير صحيحة",
          variant: "destructive",
        });
        return;
      }

      const storeData = {
        id: store.id,
        name: store.name,
        project: project,
      };

      localStorage.setItem('storeAuth', JSON.stringify(storeData));
      console.log('✅ Store auth saved to localStorage:', storeData);

      toast({
        title: "تسجيل دخول ناجح",
        description: `مرحباً بك في متجر ${store.name}`,
      });

      console.log('🔄 Navigating to /store-dashboard...');
      navigate('/store-dashboard');
    } catch (error) {
      console.error('Store login error:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تسجيل الدخول",
        variant: "destructive",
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
          onClick={() => navigate('/store-project-selector')}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          رجوع
        </Button>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary">
            {config.name}
          </CardTitle>
          <CardDescription>
            أدخل بيانات حسابك للوصول إلى طلباتك
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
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
                placeholder="اسم متجرك"
                required
                className="text-right"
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
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || !storeName.trim() || !password.trim()}
            >
              {isLoading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default StoreLoginPage;
