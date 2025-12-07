import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Lock, Mail, Store, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { supabaseMain, supabaseSecond } from '@/lib/supabaseClients';

const StoreRegistrationPage = () => {
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
      redirectPath: '/store-dashboard',
    },
    beauty: {
      name: 'نظام الجمال',
      supabaseClient: supabaseSecond,
      storeCategory: 'Beauty',
      redirectPath: '/store-dashboard',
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        title: "خطأ",
        description: "كلمات المرور غير متطابقة",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "خطأ",
        description: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    console.log("🔵 Attempting store registration for project:", project);

    try {
      console.log("🔵 Creating store account in", config.name);
      
      // Insert store into the appropriate database
      const { data, error } = await config.supabaseClient.from('stores').insert([
        {
          name: storeName.trim(),
          email: email.trim(),
          password: password,
        },
      ]);

      if (error) {
        console.error("❌ Store creation error:", error);
        toast({
          title: "خطأ في إنشاء الحساب",
          description: error.message || "فشل في إنشاء حساب المتجر",
          variant: "destructive",
        });
        return;
      }

      console.log("✅ Store account created successfully");
      toast({
        title: "تم إنشاء الحساب بنجاح",
        description: `تم إنشاء حساب المتجر في ${config.name}. يمكنك الآن تسجيل الدخول.`,
      });

      // Redirect to login
      navigate(`/store-login?project=${project}`);
    } catch (error) {
      console.error('❌ Registration error caught:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إنشاء الحساب",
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
            إنشاء حساب - {config.name}
          </CardTitle>
          <CardDescription>
            أنشئ حساباً جديداً لمتجرك
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="storeName" className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                اسم المتجر
              </Label>
              <Input
                id="storeName"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="اسم متجرك"
                required
                className="text-right"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                البريد الإلكتروني
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="store@example.com"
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

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                تأكيد كلمة المرور
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="text-right"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب'}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            <p className="text-muted-foreground">
              هل لديك حساب بالفعل؟
              <Button
                variant="link"
                onClick={() => navigate(`/store-login?project=${project}`)}
                className="text-primary p-0 h-auto"
              >
                تسجيل دخول
              </Button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StoreRegistrationPage;
