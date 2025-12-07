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
import { ArrowRight, Store } from 'lucide-react';
import { supabaseMain, supabaseSecond } from '@/lib/supabaseClients';
import { transferOrderToStore } from '@/services/storeResponseService';

interface TransferOrderButtonProps {
  orderId: string;
  orderItems: any[]; // items array from order
  currentStoreId?: string; // current assigned store ID
  storeId: string; // target store ID
  storeName: string; // target store name for display
  project: 'pc' | 'beauty'; // which Supabase project this order belongs to
  onTransferComplete?: () => void;
  disabled?: boolean;
}

export const TransferOrderButton: React.FC<TransferOrderButtonProps> = ({
  orderId,
  orderItems,
  currentStoreId = '',
  storeId,
  storeName,
  project,
  onTransferComplete,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleTransferOrder = async () => {
    try {
      setIsLoading(true);

      console.log('🔁 بدء تحويل الطلب:', { orderId, from: currentStoreId, to: storeId, storeName, project });

      // Select the correct client based on project
      const client = project === 'pc' ? supabaseMain : supabaseSecond;

      let targetStoreId = storeId;

      // التحقق من وجود المتجر باستخدام الـ ID فقط
      const { data: storeData, error: storeError } = await client
        .from('stores')
        .select('id, name')
        .eq('id', targetStoreId)
        .single();

      if (storeError || !storeData) {
        console.error('❌ Store lookup error:', storeError);
        throw new Error(`المتجر غير موجود في قاعدة البيانات`);
      }

      console.log('✅ Store verified:', storeData);

      // استدعاء الخدمة للتحويل مع تمرير project parameter
      const result = await transferOrderToStore(
        orderId,
        currentStoreId,
        targetStoreId,
        'تحويل يدوي من المشرف',
        'admin',
        project
      );

      if (!result.success) {
        throw new Error(result.error || 'فشل التحويل');
      }

      toast({
        title: "تم تحويل الطلب بنجاح",
        description: `تم تحويل الطلب إلى متجر "${storeName}"`,
      });

      setIsOpen(false);
      onTransferComplete?.();

    } catch (error) {
      console.error('❌ خطأ في تحويل الطلب:', error);

      let errorMessage = "حدث خطأ غير متوقع";

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: "خطأ في تحويل الطلب",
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
        variant="outline"
        size="sm"
        className="transfer-btn gap-2 text-green-600 border-green-200 hover:bg-green-50"
      >
        <ArrowRight className="w-4 h-4" />
        تحويل إلى متجر آخر
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[500px]" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Store className="w-5 h-5 text-green-600" />
              تحويل الطلب إلى متجر آخر
            </DialogTitle>
            <DialogDescription className="text-right">
              سيتم تحويل هذا الطلب إلى متجر "{storeName}".
            </DialogDescription>
          </DialogHeader>

          <div className="dialog-body space-y-4 my-4">
            <div className="transfer-details-section bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                <Store className="w-4 h-4" />
                تفاصيل التحويل:
              </h4>
              <div className="transfer-details-list space-y-2">
                <div className="transfer-detail-item flex justify-between items-center bg-white rounded p-2">
                  <span className="font-medium text-green-700">المتجر المستهدف:</span>
                  <span className="text-sm text-gray-600">{storeName}</span>
                </div>
                <div className="transfer-detail-item flex justify-between items-center bg-white rounded p-2">
                  <span className="font-medium text-green-700">عدد المنتجات:</span>
                  <span className="text-sm text-gray-600">{orderItems?.length || 0} منتج</span>
                </div>
              </div>
            </div>

            <div className="transfer-note-section bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>ملاحظة:</strong> بعد التحويل، سيتم نقل الطلب للمتجر الجديد وسيكون جاهزاً للمعالجة.
              </p>
            </div>
          </div>

          <DialogFooter className="dialog-footer gap-2">
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              إلغاء
            </Button>
            <Button 
              onClick={handleTransferOrder}
              disabled={isLoading}
              className="transfer-confirm-btn bg-green-600 hover:bg-green-700"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
                  جاري التحويل...
                </>
              ) : (
                <>
                  <ArrowRight className="w-4 h-4 ml-2" />
                  تأكيد التحويل
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
