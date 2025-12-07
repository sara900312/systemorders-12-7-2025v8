import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Monitor, Sparkles, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';

const StoreProjectSelector = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10 p-6" dir="rtl">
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
          onClick={() => navigate('/')}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          العودة
        </Button>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 mt-8">
          <h1 className="text-4xl font-bold text-primary mb-4">اختر المشروع</h1>
          <p className="text-xl text-muted-foreground">اختر المشروع الذي تنتمي إليه</p>
        </div>

        {/* Project Selection Cards */}
        <div className="flex flex-col md:flex-row gap-8 justify-center max-w-3xl mx-auto">
          {/* PC Project Card */}
          <Card
            className="hover:shadow-lg transition-shadow cursor-pointer flex-1"
            onClick={() => navigate('/store-login?project=pc')}
          >
            <CardHeader className="text-center">
              <Monitor className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <CardTitle className="text-2xl">نظام الحواسيب</CardTitle>
              <CardDescription>
                متاجر نظام الحواسيب والملحقات
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                size="lg"
                variant="default"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/store-login?project=pc');
                }}
              >
                تسجيل دخول
              </Button>
            </CardContent>
          </Card>

          {/* Beauty Project Card */}
          <Card
            className="hover:shadow-lg transition-shadow cursor-pointer flex-1"
            onClick={() => navigate('/store-login?project=beauty')}
          >
            <CardHeader className="text-center">
              <Sparkles className="w-16 h-16 text-pink-600 mx-auto mb-4" />
              <CardTitle className="text-2xl">نظام الجمال</CardTitle>
              <CardDescription>
                متاجر نظام الجمال والعناية الشخصية
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                size="lg"
                variant="default"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/store-login?project=beauty');
                }}
              >
                تسجيل دخول
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StoreProjectSelector;
