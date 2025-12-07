import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { supabaseMain, supabaseSecond } from "@/lib/supabaseClients";
import { useToast } from "@/hooks/use-toast";
import {
  LogOut,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { Tables } from "@/integrations/supabase/types";
import { OrderCard } from "@/components/orders/OrderCard";
import { AdminNotificationBell } from "@/components/ui/admin-notification-bell";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { orderNotificationService } from "@/services/orderNotificationService";
import { adminNotificationService } from "@/services/adminNotificationService";
import { useRealtimeChannels } from "@/hooks/useRealtimeChannels";
import { realtimeService } from "@/services/realtimeService";
import {
  calculateOrderStats,
  filterOrdersByStatus,
  isValidOrderStatus,
} from "@/utils/orderFilters";
import { OrderService } from "@/services/orderService";

type Store = Tables<"stores">;

type OrderWithProduct = {
  order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_city: string;
  product_name?: string;
  product_price?: number;
  store_name?: string;
  assigned_store_name?: string;
  main_store_name?: string;
  created_at: string;
  order_code: string;
  order_status: string;
  assigned_store_id?: string;
  store_response_status?: string;
  store_response_at?: string;
  rejection_reason?: string;
  total_amount: number;
  order_details?: string;
  customer_notes?: string;
  items?: any;
  order_items?: any;
  stores?: { name: string };
};

interface DashboardSectionProps {
  title: string;
  subtitle: string;
  project: "PC" | "Beauty";
  supabaseClient: any;
  storeCategory: string;
}

const DashboardSection: React.FC<DashboardSectionProps> = ({
  title,
  subtitle,
  project,
  supabaseClient,
  storeCategory,
}) => {
  const [orders, setOrders] = useState<OrderWithProduct[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState<string | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  // Fetch orders for this section
  const fetchOrders = async () => {
    try {
      setIsOrdersLoading(true);
      const { data, error } = await supabaseClient
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(`❌ Error fetching ${project} orders:`, error);
        setOrders([]);
        return;
      }

      const normalizedData = data?.map((order) => ({
        ...order,
        order_id: order.id,
        order_status: order.order_status || order.status || "pending",
        customer_name: order.customer_name || "غير محدد",
        total_amount: Number(order.total_amount) || 0,
      })) || [];

      const processedOrders =
        normalizedData.length > 0
          ? OrderService.processOrderData(normalizedData)
          : [];
      setOrders(processedOrders);

      console.log(`📦 [${project} Section] Orders fetched:`, processedOrders.length);
    } catch (error) {
      console.error(`❌ Error fetching ${project} orders:`, error);
      setOrders([]);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  // Fetch stores for this section
  const fetchStores = async () => {
    try {
      const { data, error } = await supabaseClient
        .from("stores")
        .select("id, name, password, created_at, owner_email")
        .order("name", { ascending: true });

      if (error) {
        console.error(`❌ Error fetching ${project} stores:`, error);
        throw error;
      }

      setStores(data || []);
      console.log(`🏪 [${project} Section] Stores fetched:`, data?.length || 0);
    } catch (error) {
      console.error(`❌ Error fetching ${project} stores:`, error);
      toast({
        title: `خطأ في تحميل متاجر ${project}`,
        description: `فشل في تحميل متاجر ${title}`,
        variant: "destructive",
      });
    }
  };

  // Initialize on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([fetchOrders(), fetchStores()]);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [project]);

  // Handle order assignment
  const handleAssignOrder = async (orderId: string, storeId: string) => {
    try {
      setIsAssigning(orderId);
      const result = await import("@/services/orderAssignmentService").then(
        (m) =>
          m.OrderAssignmentService.assignOrderToStore({
            orderId,
            storeId,
            assignedBy: "admin",
            mode: "manual",
          })
      );

      if (result.success) {
        toast({
          title: "تم التعيين بنجاح",
          description: result.message || `تم تعيين الطلب إلى متجر`,
        });

        setOrders((prev) =>
          prev.map((order) =>
            order.order_id === orderId
              ? {
                  ...order,
                  order_status: "assigned",
                  assigned_store_id: storeId,
                  assigned_store_name: result.store_name,
                }
              : order
          )
        );

        await fetchOrders();
      } else {
        throw new Error(result.error || "فشل في تعيين الطلب");
      }
    } catch (error) {
      console.error("🔴 Error in handleAssignOrder:", error);
      toast({
        title: "خطأ في الاتصال",
        description:
          error instanceof Error ? error.message : "فشل في تعيين الطلب",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(null);
    }
  };

  // Get orders by status
  const getOrdersByStatus = (status: string) => {
    if (status === "pending") {
      return orders.filter(
        (order) =>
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
    <div>
      {/* Section Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-primary">{title}</h2>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>

      {/* Stats Grid - Exact same as AdminPCDashboard */}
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

      {/* Orders Tabs - Exact same as AdminPCDashboard */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">معلقة ({getOrdersByStatus('pending').length})</TabsTrigger>
          <TabsTrigger value="assigned">معينة ({getOrdersByStatus('assigned').length})</TabsTrigger>
          <TabsTrigger value="delivered">مسلمة ({getOrdersByStatus('delivered').length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {getOrdersByStatus("pending").length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">لا توجد طلبات معلقة</p>
              </CardContent>
            </Card>
          ) : (
            getOrdersByStatus("pending").map((order) => (
              <OrderCard
                key={order.order_id}
                order={order as any}
                stores={stores}
                onAssign={(storeId) =>
                  handleAssignOrder(order.order_id, storeId)
                }
                isAssigning={isAssigning === order.order_id}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="assigned" className="space-y-4">
          {getOrdersByStatus("assigned").length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">لا توجد طلبات معينة</p>
              </CardContent>
            </Card>
          ) : (
            getOrdersByStatus("assigned").map((order) => (
              <OrderCard
                key={order.order_id}
                order={order as any}
                stores={stores}
                onAssign={(storeId) =>
                  handleAssignOrder(order.order_id, storeId)
                }
                isAssigning={isAssigning === order.order_id}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="delivered" className="space-y-4">
          {getOrdersByStatus("delivered").length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">لا توجد طلبات مسلمة</p>
              </CardContent>
            </Card>
          ) : (
            getOrdersByStatus("delivered").map((order) => (
              <OrderCard
                key={order.order_id}
                order={order as any}
                stores={stores}
                onAssign={(storeId) =>
                  handleAssignOrder(order.order_id, storeId)
                }
                isAssigning={isAssigning === order.order_id}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { dir } = useLanguage();
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const { isConnected } = useRealtimeChannels({
    onOrderUpdate: () => {},
    onNotificationUpdate: () => {},
    enableLogging: false
  });

  useEffect(() => {
    const adminAuth = localStorage.getItem("adminAuth");
    if (!adminAuth) {
      navigate("/admin-login");
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/admin-login");
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT") {
          localStorage.removeItem("adminAuth");
          navigate("/admin-login");
        }
      }
    );

    orderNotificationService.startListening();
    adminNotificationService.startListening();

    return () => {
      subscription.unsubscribe();
      realtimeService.unsubscribeAll();
    };
  }, [navigate]);

  const handleLogout = async () => {
    localStorage.removeItem("adminAuth");
    await supabase.auth.signOut();
    navigate("/admin-login");
  };

  const handleSwitchProject = () => {
    navigate("/admin-selector");
  };

  return (
    <div className="min-h-screen bg-background" dir={dir}>
      <div className="container mx-auto p-6">
        {/* Main Header - Exact same layout as AdminPCDashboard */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">
              لوحة الإدارة المركزية
            </h1>
            <p className="text-muted-foreground">
              إدارة موحدة لجميع المشاريع - نظام الحواسيب والجمال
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
              onClick={() => window.location.reload()}
              variant="outline"
              className="gap-2"
              disabled={isOrdersLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isOrdersLoading ? 'animate-spin' : ''}`} />
              تحديث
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

        {/* PC Section */}
        <div className="mb-16">
          <DashboardSection
            title="نظام إدارة طلبات الحواسيب"
            subtitle="إدارة جميع طلبات أنظمة الحواسيب والملحقات"
            project="PC"
            supabaseClient={supabaseMain}
            storeCategory="PC"
          />
        </div>

        {/* Divider */}
        <div className="my-12 border-t border-muted"></div>

        {/* Beauty Section */}
        <div>
          <DashboardSection
            title="نظام إدارة طلبات الجمال"
            subtitle="إدارة جميع طلبات منتجات الجمال والعناية الشخصية"
            project="Beauty"
            supabaseClient={supabaseSecond}
            storeCategory="Beauty"
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
