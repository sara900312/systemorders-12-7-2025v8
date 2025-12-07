import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { UserX, AlertTriangle } from 'lucide-react';
import { ArabicText } from '@/components/ui/arabic-text';
import { supabaseMain, supabaseSecond } from '@/lib/supabaseClients';
import { useLanguage } from '@/contexts/LanguageContext';

interface CustomerRejectionButtonProps {
  orderId: string;
  orderStatus?: string;
  storeResponseStatus?: string;
  adminMode?: boolean;
  onRejectComplete?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'default' | 'outline' | 'destructive' | 'secondary' | 'ghost' | 'link';
  project?: 'pc' | 'beauty';
}

export const CustomerRejectionButton: React.FC<CustomerRejectionButtonProps> = ({
  orderId,
  orderStatus,
  storeResponseStatus,
  adminMode = false,
  onRejectComplete,
  disabled = false,
  size = 'sm',
  variant = 'destructive',
  project = 'pc'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();

  // تحديد ما إذا كان يجب إظهار الزر
  const shouldShowButton = () => {
    // إخفاء الزر إذا كان الطلب معلق أو مسلم أو مسترجع أو مرفوض من الزبون (حتى للمدير)
    if (orderStatus === 'pending' ||
        orderStatus === 'delivered' ||
        orderStatus === 'returned' ||
        orderStatus === 'customer_rejected' ||
        storeResponseStatus === 'customer_rejected') {
      return false;
    }

    // في جميع الحالات الأخرى، الزر متاح (للمدير والمستخدمين العاديين)
    return true;
  };

  // إذا كان الزر يجب إخفاؤه، لا نعرض شيء
  if (!shouldShowButton()) {
    return null;
  }

  const handleCustomerReject = async () => {
    try {
      setIsLoading(true);

      console.log('🚫 بدء عملية رفض الزبون للطلب:', { orderId, project });

      // Select correct client based on project
      const client = project === 'pc' ? supabaseMain : supabaseSecond;

      console.log('📋 جلب بيانات الطلب...');

      const { data: order, error: orderError } = await client
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (orderError || !order) {
        throw new Error('لم يتم العثور على الطلب');
      }

      console.log('📝 تحديث حالة الطلب...');

      // تحديث حالة الطلب إلى customer_rejected
      const { error: updateError } = await client
        .from('orders')
        .update({
          store_response_status: 'customer_rejected',
          store_response_at: new Date().toISOString(),
          order_status: 'customer_rejected',
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (updateError) {
        throw new Error(`فشل في تحديث الطلب: ${updateError.message}`);
      }

      // لا حاجة لتحديث جدول منفصل - المعلومات محفوظة في جدول orders
      console.log('✅ تم رفض الطلب من قبل الزبون بنجاح');

      toast({
        title: "تم رفض الطلب",
        description: "تم رفض الطلب من قبل الزبون بنجاح.",
        variant: "default",
      });

      setIsOpen(false);
      onRejectComplete?.();

    } catch (error) {
      console.error('❌ خطأ في رفض الطلب:', error);

      const errorMessage = error instanceof Error ? error.message : 'حدث خطأ غير متوقع';

      toast({
        title: "خطأ في رفض الطلب",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        disabled={disabled || isLoading}
        size={size}
        variant={variant}
        className="customer-reject-btn gap-2"
      >
        <UserX className="w-4 h-4" />
        <ArabicText>رفض من الزبون</ArabicText>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[400px]" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <ArabicText>تأكيد رفض الزبون</ArabicText>
            </DialogTitle>
            <DialogDescription className="text-right mt-2">
              <ArabicText>هل تريد وضع علامة على هذا الطلب كمرفوض من قبل الزبون؟</ArabicText>
            </DialogDescription>
          </DialogHeader>

          <div className="customer-reject-warning bg-red-50 border border-red-200 rounded-lg p-4 my-4">
            <p className="text-sm text-red-800">
              <strong><ArabicText>تحذير:</ArabicText></strong> <ArabicText>سيتم وضع علامة على الطلب كمرفوض من قبل الزبون ولن تتمكن من إعادة معالجته.</ArabicText>
            </p>
          </div>

          <DialogFooter className="customer-reject-footer gap-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              <ArabicText>إلغاء</ArabicText>
            </Button>
            <Button
              onClick={handleCustomerReject}
              disabled={isLoading}
              variant="destructive"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
                  <ArabicText>جاري المعالجة...</ArabicText>
                </>
              ) : (
                <>
                  <UserX className="w-4 h-4 ml-2" />
                  <ArabicText>تأكيد الرفض</ArabicText>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
