import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { supabaseMain, supabaseSecond } from "@/lib/supabaseClients";
import { useToast } from "@/hooks/use-toast";
import { useEnhancedEdgeFunctions } from "@/hooks/useEnhancedEdgeFunctions";
import OrderDetails from "@/components/OrderDetails";
import {
  LogOut,
  Plus,
  Users,
  Package,
  Settings,
  Lock,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  RefreshCw,
  Target,
  UserX,
  ArrowRight,
} from "lucide-react";
import { Tables } from "@/integrations/supabase/types";
import { ArabicText } from "@/components/ui/arabic-text";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { OrderCard } from "@/components/orders/OrderCard";
import { orderNotificationService } from "@/services/orderNotificationService";
import { adminNotificationService } from "@/services/adminNotificationService";
import { AdminNotificationBell } from "@/components/ui/admin-notification-bell";
import { EnhancedOrderCard } from "@/components/orders/EnhancedOrderCard";
import { OrderStatusDashboard } from "@/components/orders/OrderStatusDashboard";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { realtimeService, subscribeToOrderChanges } from "@/services/realtimeService";
import { realtimeDebugger } from "@/utils/realtimeDebugger";
import { useRealtimeChannels } from "@/hooks/useRealtimeChannels";

import { AutoAssignButton } from "@/components/orders/AutoAssignButton";
import { EdgeFunctionStatus } from "@/components/debug/EdgeFunctionStatus";
import { EdgeFunctionFilter } from "@/components/admin/EdgeFunctionFilter";
import { RejectedOrdersPanel } from "@/components/admin/RejectedOrdersPanel";

import { Order } from "@/types/order";
import { OrderService } from "@/services/orderService";
import { formatCurrency, calculateFinalPrice } from "@/utils/currency";
import { deleteFakeOrders, checkForFakeOrders } from "@/utils/cleanupFakeOrders";
import {
  filterOrdersByStatus,
  calculateOrderStats,
  getOrderStatusLabel,
  isValidOrderStatus
} from "@/utils/orderFilters";
import { handleError, logError } from "@/utils/errorHandling";
import { StoreInventoryStatus } from "@/components/admin/StoreInventoryStatus";
import { StoreResponseNotification } from "@/components/admin/StoreResponseNotification";
import { RejectedOrdersManagement } from "@/components/admin/RejectedOrdersManagement";
import { OrderDivisionPanelUpdated } from "@/components/admin/OrderDivisionPanelUpdated";
import { extractStoreError, extractSupabaseError } from "@/utils/errorMessageExtractor";
import debugErrorExtraction from "@/utils/debugErrorExtraction";
import { useMergedOrders } from "@/hooks/useMergedOrders";
import { normalizeItems } from "@/utils/itemsNormalization";

const EDGE_FUNCTIONS_BASE = import.meta.env.VITE_SUPABASE_EDGE_FUNCTIONS_BASE || 'https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1';

// ✅ Beauty Project Configuration
const BEAUTY_BASE_URL = import.meta.env.VITE_SUPABASE_BEAUTY_URL || 'https://ykyzviqwscrjjkucorlp.supabase.co';
const BEAUTY_AUTO_ASSIGN_URL = `${BEAUTY_BASE_URL}/functions/v1/auto-assign-orders`;

type Order = Tables<"orders">;
type Store = Tables<"stores">;

type OrderWithProduct = {
  order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_city: string;
  product_name: string;
  product_price: number;
  store_name: string;
  assigned_store_name: string;
  main_store_name: string;
  created_at: string;
  order_code: string;
  order_status: string;
  assigned_store_id: string;
  store_response_status?: string;
  store_response_at?: string;
  rejection_reason?: string;
  total_amount: number;
  order_details: string;
  customer_notes: string;
  return_reason?: string;
  returned_at?: string;
  project?: 'pc' | 'beauty';
  items: {
    name?: string;
    price?: number;
    quantity?: number;
    product_id?: number;
  }[] | null;
  order_items?: {
    id: string;
    product_name: string;
    quantity: number;
    price: number;
    discounted_price?: number;
    availability_status?: string;
    product_id?: string;
    products?: {
      id: string;
      name: string;
    };
  }[] | null;
  stores?: {
    name: string;
  };
};

const AdminBeautyDashboard = () => {
  const [orders, setOrders] = useState<OrderWithProduct[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [newStoreName, setNewStoreName] = useState("");
  const [newStorePassword, setNewStorePassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState<string | null>(null);
  const [isToggleLoading, setIsToggleLoading] = useState(false);
  const [isAutoAssigning, setIsAutoAssigning] = useState(false);

  const { mergedOrders, loading: mergedOrdersLoading, refreshMergedOrders } = useMergedOrders();

  const {
    assignOrder: enhancedAssignOrder,
    autoAssignOrders: enhancedAutoAssignOrders,
    isAssigningOrder: isEnhancedAssigning,
    isAutoAssigning: isEnhancedAutoAssigning,
    autoAssignResults,
    clearAutoAssignResults,
    setAutoAssignResults
  } = useEnhancedEdgeFunctions();
  
  const [isCreatingStore, setIsCreatingStore] = useState(false);
  const [userSession, setUserSession] = useState<any>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrderProject, setSelectedOrderProject] = useState<'main' | 'second' | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, dir } = useLanguage();

  const { sendOrderUpdate, sendNotificationUpdate, isConnected } = useRealtimeChannels({
    onOrderUpdate: (payload) => {
      console.log('📦 تحديث طلب مباشر (Beauty):', payload);
      if (payload.type === 'new_order') {
        fetchOrders();
        toast({
          title: "📦 طلب جديد!",
          description: `طلب جديد من ${payload.customer_name || 'عميل غير محدد'}`,
        });
      } else if (payload.type === 'assignment') {
        setOrders(prev => prev.map(order =>
          order.order_id === payload.orderId
            ? { ...order, order_status: 'assigned', assigned_store_id: payload.storeId }
            : order
        ));
      }
    },
    onNotificationUpdate: (payload) => {
      console.log('🔔 إشعار مباشر (Beauty):', payload);
      if (payload.recipient_type === 'admin') {
        toast({
          title: "🔔 إشعار جديد",
          description: payload.message,
        });
      }
    },
    enableLogging: true
  });

  React.useEffect(() => {
    if (mergedOrders && mergedOrders.length > 0) {
      // Filter only Beauty orders (project === 'beauty')
      const beautyOrders = mergedOrders.filter(o => o.project === 'beauty' || o.project === 'second');
      
      console.log('📦 [AdminBeautyDashboard] Syncing Beauty orders to state:', {
        totalMergedOrders: mergedOrders.length,
        beautyOrders: beautyOrders.length,
        byStatus: beautyOrders.reduce((acc, order) => {
          const status = order.order_status || 'unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
      });

      const convertedOrders = beautyOrders.map(order => ({
        ...order,
        order_id: order.order_id || order.id,
        assigned_store_name: order.assigned_store_name || order.stores?.name,
        project: 'beauty'
      })) as OrderWithProduct[];

      setOrders(convertedOrders);
    } else if (mergedOrders && mergedOrders.length === 0) {
      console.log('📦 [AdminBeautyDashboard] No Beauty orders found');
      setOrders([]);
    }
  }, [mergedOrders]);

  useEffect(() => {
    const adminAuth = localStorage.getItem("adminAuth");
    const adminProject = localStorage.getItem("adminProject");

    if (!adminAuth || adminProject !== 'beauty') {
      console.warn("⚠️ [AdminBeautyDashboard] Unauthorized access or wrong project");
      navigate("/admin-login?project=beauty");
      return;
    }

    let isSubscribed = true;

    const loadingTimeout = setTimeout(() => {
      if (isSubscribed) {
        console.warn("⚠️ [AdminBeautyDashboard] Loading timeout reached");
        setIsLoading(false);
      }
    }, 10000);

    console.log("✅ [AdminBeautyDashboard] Authenticated, loading data");
    setUserSession({ user: { email: 'admin@beauty' } });

    Promise.all([
      fetchOrders().catch(e => console.error("❌ fetchOrders failed:", e)),
      refreshMergedOrders().catch(e => console.error("❌ refreshMergedOrders failed:", e)),
      fetchStores().catch(e => console.error("❌ fetchStores failed:", e))
    ]).finally(() => {
      if (isSubscribed) {
        clearTimeout(loadingTimeout);
        setIsLoading(false);
        console.log("✅ [AdminBeautyDashboard] Data loading completed");
      }
    });

    orderNotificationService.startListening();
    adminNotificationService.startListening();

    return () => {
      isSubscribed = false;
      realtimeService.unsubscribeAll();
    };
  }, [navigate]);

  const fetchOrders = async () => {
    try {
      setIsOrdersLoading(true);
      const { data, error } = await supabaseSecond
        .from('orders')
        .select(`*`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error("❌ Error fetching Beauty orders:", error);
        setOrders([]);
        return;
      }

      const normalizedData = data?.map(order => ({
        ...order,
        order_id: order.id,
        order_status: order.order_status || order.status || 'pending',
        customer_name: order.customer_name || 'غير محدد',
        total_amount: Number(order.total_amount) || 0
      })) || [];

      const processedOrders = normalizedData.length > 0 ? OrderService.processOrderData(normalizedData) : [];
      setOrders(processedOrders);
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      setOrders([]);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const fetchStores = async () => {
    try {
      const { data, error } = await supabaseSecond
        .from("stores")
        .select("id, name, password, created_at, owner_email")
        .order("name", { ascending: true });

      if (error) {
        console.error("❌ Error fetching stores:", error);
        throw error;
      }

      setStores(data || []);
    } catch (error) {
      console.error("❌ Error fetching stores:", error);
      toast({
        title: "خطأ في تحميل المتاجر",
        description: "فشل في تحميل متاجر نظام الجمال",
        variant: "destructive",
      });
    }
  };


  const handleAssignOrder = async (orderId: string, storeId: string) => {
    try {
      setIsAssigning(orderId);

      // ✅ Get API key from environment variables
      const anonKey = import.meta.env.VITE_SUPABASE_BEAUTY_ANON_KEY ||
                      import.meta.env.VITE_SUPABASE_ANON_KEY_SECOND ||
                      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps';

      if (!anonKey) {
        throw new Error("مفتاح المصادقة غير متوفر");
      }

      // ✅ Use environment variables for URL construction
      console.log(`🔵 [Beauty] Calling auto-assign-orders at: ${BEAUTY_AUTO_ASSIGN_URL}`);

      const response = await fetch(
        BEAUTY_AUTO_ASSIGN_URL,
        {
          method: 'POST',
          mode: 'cors',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${anonKey}`
          },
          body: JSON.stringify({
            order_id: orderId,
            store_id: storeId,
            mode: 'manual'
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error?.message ||
          errorData.message ||
          `خطأ في الخادم: ${response.status}`
        );
      }

      const data = await response.json();

      if (data?.success) {
        toast({
          title: "تم التعيين بنجاح",
          description: data.message || `تم تعيين الطلب إلى متجر`
        });

        setOrders(prev => prev.map(order =>
          order.order_id === orderId
            ? {
                ...order,
                order_status: 'assigned',
                assigned_store_id: storeId,
                assigned_store_name: data.store_name
              }
            : order
        ));

        await fetchOrders();
      } else {
        throw new Error(data?.error || "فشل في تعيين الطلب");
      }
    } catch (error) {
      console.error('🔴 Error in handleAssignOrder:', error);
      const errorMessage = error instanceof Error ? error.message : "فشل في تعيين الطلب";
      toast({
        title: "خطأ في التعيين",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsAssigning(null);
    }
  };

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreName.trim() || !newStorePassword.trim()) return;

    try {
      setIsCreatingStore(true);

      const { error } = await supabaseSecond.from("stores").insert([
        {
          name: newStoreName.trim(),
          password: newStorePassword.trim(),
          store_category: 'Beauty',
        },
      ]);

      if (error) throw error;

      toast({
        title: "تم إنشاء المتجر",
        description: `تم إنشاء متجر جمال "${newStoreName}" بنجاح`,
      });

      setNewStoreName("");
      setNewStorePassword("");
      fetchStores();
    } catch (error) {
      console.error("Error creating store:", error);
      toast({
        title: "خطأ في إنشاء المتجر",
        description: error instanceof Error ? error.message : "فشل في إنشاء المتجر",
        variant: "destructive",
      });
    } finally {
      setIsCreatingStore(false);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem("adminAuth");
    localStorage.removeItem("adminProject");
    await supabaseSecond.auth.signOut();
    navigate("/admin-login?project=beauty");
  };

  const handleSwitchProject = () => {
    navigate("/admin-selector");
  };

  const getOrdersByStatus = (status: string) => {
    if (status === "pending") {
      return orders.filter(order =>
        order.order_status === "pending" ||
        order.order_status === "قيد الانتظار" ||
        order.order_status === null ||
        order.order_status === undefined ||
        order.order_status === ""
      );
    }

    if (isValidOrderStatus(status)) {
      return filterOrdersByStatus(orders, status);
    }

    return [];
  };

  const stats = calculateOrderStats(orders);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir={dir}>
      <div className="container mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">
              نظام إدارة طلبات الجمال
            </h1>
            <p className="text-muted-foreground">
              إدارة جميع طلبات منتجات الجمال والعناية الشخصية
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-card border">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-xs text-muted-foreground">
                {isConnected ? 'متصل' : 'غير متصل'}
              </span>
            </div>

            <div className="flex gap-2">
              <AdminNotificationBell />
              <ThemeToggle />
              <LanguageToggle />
            </div>

            <Button
              onClick={() => fetchOrders()}
              variant="outline"
              className="gap-2"
              disabled={isOrdersLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isOrdersLoading ? 'animate-spin' : ''}`} />
              تحديث
            </Button>

            <Button
              onClick={() => navigate('/admin/beauty/create-store')}
              variant="outline"
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              إنشاء متجر
            </Button>

            <Button
              onClick={handleSwitchProject}
              variant="outline"
              className="gap-2"
              title="الذهاب إلى اختيار المشروع"
            >
              <ArrowRight className="w-4 h-4" />
              تبديل المشروع
            </Button>

            <Button onClick={handleLogout} variant="outline" className="gap-2">
              <LogOut className="w-4 h-4" />
              تسجيل الخروج
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Package className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-muted-foreground">إجمالي الطلبات</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Clock className="w-8 h-8 text-yellow-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.pending}</p>
                  <p className="text-muted-foreground">طلبات معلقة</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Package className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.assigned}</p>
                  <p className="text-muted-foreground">طلبات معينة</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.delivered}</p>
                  <p className="text-muted-foreground">مسلمة</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <XCircle className="w-8 h-8 text-red-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.rejected || 0}</p>
                  <p className="text-muted-foreground">مرفوضة</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending">معلقة ({getOrdersByStatus('pending').length})</TabsTrigger>
            <TabsTrigger value="assigned">معينة ({getOrdersByStatus('assigned').length})</TabsTrigger>
            <TabsTrigger value="delivered">مسلمة ({getOrdersByStatus('delivered').length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {getOrdersByStatus('pending').length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">لا توجد طلبات معلقة</p>
                </CardContent>
              </Card>
            ) : (
              getOrdersByStatus('pending').map(order => (
                <OrderCard
                  key={order.order_id}
                  order={order as any}
                  stores={stores}
                  onAssign={(storeId) => handleAssignOrder(order.order_id, storeId)}
                  isAssigning={isAssigning === order.order_id}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="assigned" className="space-y-4">
            {getOrdersByStatus('assigned').length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">لا توجد طلبات معينة</p>
                </CardContent>
              </Card>
            ) : (
              getOrdersByStatus('assigned').map(order => (
                <OrderCard
                  key={order.order_id}
                  order={order as any}
                  stores={stores}
                  onAssign={(storeId) => handleAssignOrder(order.order_id, storeId)}
                  isAssigning={isAssigning === order.order_id}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="delivered" className="space-y-4">
            {getOrdersByStatus('delivered').length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">لا توجد طلبات مسلمة</p>
                </CardContent>
              </Card>
            ) : (
              getOrdersByStatus('delivered').map(order => (
                <OrderCard
                  key={order.order_id}
                  order={order as any}
                  stores={stores}
                  onAssign={(storeId) => handleAssignOrder(order.order_id, storeId)}
                  isAssigning={isAssigning === order.order_id}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminBeautyDashboard;
