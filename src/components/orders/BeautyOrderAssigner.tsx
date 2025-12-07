/**
 * Beauty Project Order Assigner Component
 * 
 * This component handles order assignment ONLY for Beauty project.
 * It calls the Beauty-specific Edge Function.
 * 
 * Usage in AdminBeautyDashboard:
 * <BeautyOrderAssigner order={order} stores={stores} />
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProjectAssignment } from '@/hooks/useProjectAssignment';
import { Zap, Store, AlertCircle, CheckCircle } from 'lucide-react';
import { ArabicText } from '@/components/ui/arabic-text';

interface BeautyOrderAssignerProps {
  order: any;
  stores: any[];
  onAssignmentSuccess?: () => void;
}

export const BeautyOrderAssigner: React.FC<BeautyOrderAssignerProps> = ({
  order,
  stores,
  onAssignmentSuccess,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const { assignOrder, isAssigning, error, clearError } = useProjectAssignment('beauty');

  // Filter active Beauty stores only
  const activeBeautyStores = stores.filter(
    (store) =>
      store.status === 'active' &&
      (store.store_category === 'beauty' || store.store_category === undefined)
  );

  const handleAssign = async () => {
    if (!selectedStoreId) {
      return;
    }

    const result = await assignOrder(order.id, selectedStoreId);

    if (result.success) {
      setIsOpen(false);
      setSelectedStoreId('');
      onAssignmentSuccess?.();
    }
  };

  // Show warning if no matching stores
  if (activeBeautyStores.length === 0) {
    return (
      <div className="flex items-center gap-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
        <AlertCircle className="w-4 h-4 text-yellow-600" />
        <span className="text-xs text-yellow-700">
          <ArabicText>لا توجد متاجر نشطة في فئة الجمال</ArabicText>
        </span>
      </div>
    );
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        disabled={order.order_status === 'assigned'}
        className="gap-2 bg-beauty-500 hover:bg-beauty-600"
        size="sm"
      >
        <Zap className="w-4 h-4" />
        <ArabicText>تعيين لمتجر جمال</ArabicText>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Store className="w-5 h-5" />
              <ArabicText>تعيين الطلب إلى متجر</ArabicText>
            </DialogTitle>
            <DialogDescription>
              <ArabicText>اختر متجر من متاجر الجمال النشطة</ArabicText>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Order Info */}
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  <ArabicText>رقم الطلب:</ArabicText>
                </span>
                <Badge variant="outline">{order.id}</Badge>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-gray-600">
                  <ArabicText>المبلغ:</ArabicText>
                </span>
                <span className="font-semibold">{order.total_amount} ر.س</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-gray-600">
                  <ArabicText>العميل:</ArabicText>
                </span>
                <span>{order.customer_name}</span>
              </div>
            </div>

            {/* Store Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium">
                <ArabicText>اختر المتجر</ArabicText>
              </label>
              <Select value={selectedStoreId} onValueChange={setSelectedStoreId}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر متجراً..." />
                </SelectTrigger>
                <SelectContent>
                  {activeBeautyStores.map((store) => (
                    <SelectItem key={store.id} value={store.id}>
                      {store.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Error Display */}
            {error && (
              <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span className="text-xs text-red-700">{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  setSelectedStoreId('');
                  clearError();
                }}
                disabled={isAssigning}
              >
                <ArabicText>إلغاء</ArabicText>
              </Button>
              <Button
                onClick={handleAssign}
                disabled={isAssigning || !selectedStoreId}
                className="gap-2"
              >
                {isAssigning ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    <ArabicText>جاري التعيين...</ArabicText>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <ArabicText>تعيين الطلب</ArabicText>
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BeautyOrderAssigner;
