import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { ArabicText } from '@/components/ui/arabic-text';
import { useToast } from '@/hooks/use-toast';
import { supabaseMain, supabaseSecond } from '@/lib/supabaseClients';

interface RejectOrderButtonProps {
  orderId: string;
  orderStatus?: string;
  onRejectComplete?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  project?: 'pc' | 'beauty';
}

export const RejectOrderButton: React.FC<RejectOrderButtonProps> = ({
  orderId,
  orderStatus,
  onRejectComplete,
  disabled = false,
  size = 'default',
  variant = 'destructive',
  project = 'pc'
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();

  // إظهار الزر فقط للطلبات المعلقة
  const shouldShowButton = () => {
    return orderStatus === 'pending';
  };

  if (!shouldShowButton()) {
    return null;
  }

  const handleRejectOrder = async () => {
    if (!rejectionReason.trim()) {
      toast({
        title: "يرجى كتابة سبب الرفض",
        description: "يجب إدخال سبب لرفض الطلب",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsLoading(true);

      console.log('❌ بدء عملية رفض الطلب:', {
        orderId: orderId,
        orderIdType: typeof orderId,
        rejectionReason: rejectionReason,
        project: project
      });

      // Select correct client based on project
      const client = project === 'pc' ? supabaseMain : supabaseSecond;

      // تحديث حالة الطلب إلى مرفوض
      const { data: updateData, error: updateError } = await client
        .from('orders')
        .update({
          order_status: 'rejected',
          customer_notes: `[مرفوض من المدير] ${rejectionReason}`,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId)
        .select();

      console.log('نتيجة تحديث الطلب:', { data: updateData, error: updateError });

      if (updateError) {
        console.error('خطأ في تحديث الطلب - التفاصيل الكاملة:', {
          error: updateError,
          message: updateError.message,
          code: updateError.code,
          details: updateError.details,
          hint: updateError.hint
        });
        throw updateError;
      }

      console.log('✅ تم رفض الطلب بنجاح');

      toast({
        title: "تم رفض الطلب",
        description: "تم رفض الطلب وحفظ سبب الرفض بنجاح.",
        variant: "default",
      });

      setOpen(false);
      setRejectionReason('');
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          disabled={disabled || isLoading}
          size={size}
          variant={variant}
          className="reject-order-btn gap-2"
        >
          <X className="w-4 h-4" />
          <ArabicText>رفض الطلب</ArabicText>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <X className="w-5 h-5 text-red-600" />
            <ArabicText>رفض الطلب</ArabicText>
          </DialogTitle>
          <DialogDescription className="text-right">
            <ArabicText>يرجى إدخال سبب رفض هذا الطلب</ArabicText>
          </DialogDescription>
        </DialogHeader>

        <div className="reject-reason-section space-y-4 my-4">
          <div className="reject-reason-input">
            <label htmlFor="reason" className="text-sm font-medium text-right block mb-2">
              <ArabicText>سبب الرفض:</ArabicText>
            </label>
            <Textarea
              id="reason"
              placeholder="اكتب سبب الرفض هنا..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              disabled={isLoading}
              className="min-h-[100px]"
              dir="rtl"
            />
          </div>

          <div className="reject-warning bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-800">
              <strong><ArabicText>تحذير:</ArabicText></strong> <ArabicText>سيتم رفض هذا الطلب وسيُعتبر محفوظاً في قائمة الطلبات المرفوضة.</ArabicText>
            </p>
          </div>
        </div>

        <DialogFooter className="reject-dialog-footer gap-2">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            <ArabicText>إلغاء</ArabicText>
          </Button>
          <Button
            onClick={handleRejectOrder}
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
                <X className="w-4 h-4 ml-2" />
                <ArabicText>تأكيد الرفض</ArabicText>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
