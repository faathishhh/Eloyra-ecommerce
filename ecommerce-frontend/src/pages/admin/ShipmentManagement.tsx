import { useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Truck,
  Store,
  Menu,
  X,
  Search,
  RefreshCw,
  Plus,
  MapPin,
  Clock,
  CheckCircle2,
  LoaderCircle,
  Eye,
  Send,
  ChevronRight,
  PackageCheck,
  Hash,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import API from "../../api/axios";

interface ApiList<T> {
  results?: T[];
}

interface ApiErrorData {
  detail?: string;
  message?: string;
}

type Id = number | string;

interface Order {
  id: Id;
  status?: string | null;
  total_amount?: number | string | null;
}

interface Shipment {
  id: Id;
  order: Id;
  courier_name: string;
  tracking_number: string;
  shipment_status: string;
  [key: string]: unknown;
}

interface TrackingUpdate {
  id: Id;
  shipment: Id;
  status: string;
  location: string;
  description: string;
  updated_at: string;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

interface StatItem {
  label: string;
  value: number;
  icon: LucideIcon;
  color: string;
  description: string;
}



interface TrackingFormValues {
  shipment: string;
  status: string;
  location: string;
  description: string;
}

interface UpdateShipmentVariables {
  shipmentId: Id;
  status: string;
}

interface UpdateShipmentContext {
  previousShipments?: Shipment[];
}

const getList = <T,>(data: T[] | ApiList<T> | null | undefined): T[] => {
  if (Array.isArray(data)) return data;

  return Array.isArray(data?.results) ? data.results : [];
};

const formatDate = (
  date: string | null | undefined,
): string => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not available";
  }

  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  shipped: "bg-blue-50 text-blue-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

const navigation: NavigationItem[] = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Products",
    path: "/admin/products",
    icon: Package,
  },
  {
    label: "Customers",
    path: "/admin/customers",
    icon: Users,
  },
  {
    label: "Shipments",
    path: "/admin/shipments",
    icon: Truck,
  },
];

const shipmentSchema = z.object({
  order: z.string().min(1, "Please select an order."),
  courier_name: z
    .string()
    .trim()
    .min(2, "Courier name must contain at least 2 characters."),
  tracking_number: z
    .string()
    .trim()
    .min(3, "Enter a valid tracking number."),
});

const trackingSchema = z.object({
  shipment: z.string().min(1, "Please select a shipment."),
  status: z.string().min(1, "Please select a tracking status."),
  location: z.string().trim().min(2, "Enter the current location."),
  description: z.string().trim().min(3, "Enter a tracking description."),
});

type ShipmentFormValues = z.infer<typeof shipmentSchema>;

function ShipmentManagement() {
  const queryClient = useQueryClient();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [selectedShipment, setSelectedShipment] =
    useState<Shipment | null>(null);

  const {
    data: shipments = [],
    isPending: shipmentsLoading,
    isFetching: shipmentsRefreshing,
    isError: shipmentsError,
    refetch: refetchShipments,
  } = useQuery<Shipment[], AxiosError<ApiErrorData>>({
    queryKey: ["admin-shipments"],
    queryFn: async () => {
      const response = await API.get<
        Shipment[] | ApiList<Shipment>
      >("shipments/");

      return getList(response.data);
    },
  });

  const {
    data: orders = [],
    isPending: ordersLoading,
    isError: ordersError,
    refetch: refetchOrders,
  } = useQuery<Order[], AxiosError<ApiErrorData>>({
    queryKey: ["admin-shipment-orders"],
    queryFn: async () => {
      const response = await API.get<
        Order[] | ApiList<Order>
      >("dashboard/orders/");

      return getList(response.data);
    },
  });

  const {
    data: tracking = [],
    isPending: trackingLoading,
    isError: trackingError,
    refetch: refetchTracking,
  } = useQuery<TrackingUpdate[], AxiosError<ApiErrorData>>({
    queryKey: ["admin-shipment-tracking"],
    queryFn: async () => {
      const response = await API.get<
        TrackingUpdate[] | ApiList<TrackingUpdate>
      >("shipment-tracking/");

      return getList(response.data);
    },
  });

  const createForm = useForm<ShipmentFormValues>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      order: "",
      courier_name: "",
      tracking_number: "",
    },
  });

  const trackingForm = useForm<TrackingFormValues>({
    resolver: zodResolver(trackingSchema),
    defaultValues: {
      shipment: "",
      status: "shipped",
      location: "",
      description: "",
    },
  });

  const createMutation = useMutation<
    Shipment,
    AxiosError<ApiErrorData>,
    ShipmentFormValues
  >({
    mutationFn: async (values) => {
      const response = await API.post<Shipment>("shipments/", {
        order: Number(values.order),
        courier_name: values.courier_name.trim(),
        tracking_number: values.tracking_number.trim(),
      });

      return response.data;
    },

    onSuccess: (newShipment) => {
      queryClient.setQueryData<Shipment[]>(
        ["admin-shipments"],
        (current = []) => [newShipment, ...current],
      );

      queryClient.invalidateQueries({
        queryKey: ["admin-shipments"],
      });

      toast.success("Shipment created successfully!");
      createForm.reset();
      setShowCreate(false);
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Unable to create shipment.",
      );
    },
  });

  const updateStatusMutation = useMutation<
    Shipment,
    AxiosError<ApiErrorData>,
    UpdateShipmentVariables,
    UpdateShipmentContext
  >({
    mutationFn: async ({ shipmentId, status }) => {
      const response = await API.patch<Shipment>(
        `shipments/${shipmentId}/`,
        {
          shipment_status: status,
        },
      );

      return response.data;
    },

    onMutate: async ({ shipmentId, status }) => {
      await queryClient.cancelQueries({
        queryKey: ["admin-shipments"],
      });

      const previousShipments =
        queryClient.getQueryData<Shipment[]>([
          "admin-shipments",
        ]);

      queryClient.setQueryData<Shipment[]>(
        ["admin-shipments"],
        (current = []) =>
          current.map((shipment) =>
            Number(shipment.id) === Number(shipmentId)
              ? { ...shipment, shipment_status: status }
              : shipment,
          ),
      );

      return { previousShipments };
    },

    onError: (error, _variables, context) => {
      if (context?.previousShipments) {
        queryClient.setQueryData(
          ["admin-shipments"],
          context.previousShipments,
        );
      }

      toast.error(
        error.response?.data?.detail ||
          "Unable to update shipment status.",
      );
    },

    onSuccess: () => {
      toast.success("Shipment status updated.");
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-shipments"],
      });
    },
  });

  const trackingMutation = useMutation<
    TrackingUpdate,
    AxiosError<ApiErrorData>,
    TrackingFormValues
  >({
    mutationFn: async (values) => {
      const response = await API.post<TrackingUpdate>(
        "shipment-tracking/",
        {
          shipment: Number(values.shipment),
          status: values.status,
          location: values.location.trim(),
          description: values.description.trim(),
        },
      );

      return response.data;
    },

    onSuccess: (newUpdate) => {
      queryClient.setQueryData<TrackingUpdate[]>(
        ["admin-shipment-tracking"],
        (current = []) => [newUpdate, ...current],
      );

      queryClient.invalidateQueries({
        queryKey: ["admin-shipment-tracking"],
      });

      toast.success("Tracking update added!");
      trackingForm.reset();
      setShowTracking(false);
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Unable to add tracking update.",
      );
    },
  });

 

  const availableOrders = useMemo(() => {
    return orders.filter((order) => {
      const alreadyHasShipment = shipments.some(
        (shipment) =>
          Number(shipment.order) === Number(order.id),
      );

      return (
        !alreadyHasShipment &&
        String(order.status).toLowerCase() === "confirmed"
      );
    });
  }, [orders, shipments]);

  const filteredShipments = useMemo(() => {
    return shipments.filter((shipment) => {
      const query = search.toLowerCase();

      const matchesSearch =
        String(shipment.order || "").includes(query) ||
        String(shipment.courier_name || "")
          .toLowerCase()
          .includes(query) ||
        String(shipment.tracking_number || "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        shipment.shipment_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [shipments, search, statusFilter]);

  const stats: StatItem[] = [
    {
      label: "Total Shipments",
      value: shipments.length,
      icon: Package,
      color: "bg-violet-50 text-violet-600",
      description: "All shipment records",
    },
    {
      label: "Pending",
      value: shipments.filter(
        (item) => item.shipment_status === "pending",
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      description: "Awaiting dispatch",
    },
    {
      label: "Shipped",
      value: shipments.filter(
        (item) => item.shipment_status === "shipped",
      ).length,
      icon: Truck,
      color: "bg-blue-50 text-blue-600",
      description: "Currently in delivery",
    },
    {
      label: "Delivered",
      value: shipments.filter(
        (item) => item.shipment_status === "delivered",
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      description: "Successfully delivered",
    },
  ];

  const selectedTracking = tracking
    .filter(
      (item) =>
        Number(item.shipment) ===
        Number(selectedShipment?.id),
    )
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() -
        new Date(a.updated_at).getTime(),
    );

  const refreshAll = () => {
    refetchShipments();
    refetchOrders();
    refetchTracking();
  };

  const openTrackingForm = (shipment: Shipment) => {
    trackingForm.reset({
      shipment: String(shipment.id),
      status:
        shipment.shipment_status === "pending"
          ? "shipped"
          : shipment.shipment_status,
      location: "",
      description: "",
    });

    setShowTracking(true);
  };

  const handleCreateShipment: SubmitHandler<
    ShipmentFormValues
  > = (values) => {
    createMutation.mutate(values);
  };

  const handleTrackingSubmit: SubmitHandler<
    TrackingFormValues
  > = (values) => {
    trackingMutation.mutate(values);
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#142435] text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
        <Link to="/admin" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1f5c46]">
            <ShoppingBag size={22} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-[0.15em]">
              ELYORA
            </h1>
            <p className="text-[10px] tracking-[0.22em] text-slate-400">
              ADMINISTRATION
            </p>
          </div>
        </Link>

        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-5 pt-8">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#1f5c46] text-white shadow-lg shadow-[#1f5c46]/10"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}

                {item.label === "Shipments" && (
                  <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
                    {shipments.length}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-5">
        <div className="mb-4 rounded-xl bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f5c46] font-bold">
              A
            </div>

            <div>
              <p className="text-sm font-semibold">
                Administrator
              </p>
              <p className="text-xs text-slate-400">
                Store Management
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <Store size={18} />
          Visit Store
        </Link>
      </div>
    </div>
  );

  const loading =
    shipmentsLoading || ordersLoading || trackingLoading;

  return (
    <div className="min-h-screen bg-[#F4F7FA]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] lg:block">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <main className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-400">
                ELYORA / ADMIN / SHIPMENTS
              </p>
              <h2 className="text-lg font-bold text-[#142435]">
                Shipment Management
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={refreshAll}
              disabled={shipmentsRefreshing}
              title="Refresh shipments"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={
                  shipmentsRefreshing ? "animate-spin" : ""
                }
              />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142435] text-sm font-bold text-white">
              A
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-8">
          <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold text-[#1f5c46]">
                DELIVERY OPERATIONS
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-[#142435] sm:text-3xl">
                Shipments Overview
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Track deliveries, manage couriers and update shipment
                progress.
              </p>
            </div>

            <button
              onClick={() => {
                createForm.reset();
                setShowCreate(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#174936]"
            >
              <Plus size={19} />
              Create Shipment
            </button>
          </section>

          {loading ? (
            <div className="flex min-h-[350px] items-center justify-center">
              <LoaderCircle
                size={38}
                className="animate-spin text-[#1f5c46]"
              />
            </div>
          ) : shipmentsError || ordersError || trackingError ? (
            <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
              <p className="font-semibold text-slate-700">
                Some shipment information could not be loaded.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Refresh the page data and try again.
              </p>

              <button
                onClick={refreshAll}
                className="mt-5 rounded-xl bg-[#142435] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-500">
                            {stat.label}
                          </p>

                          <h3 className="mt-3 text-3xl font-bold text-[#142435]">
                            {stat.value}
                          </h3>
                        </div>

                        <div className={`rounded-xl p-3 ${stat.color}`}>
                          <Icon size={22} />
                        </div>
                      </div>

                      <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </section>

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="font-bold text-[#142435]">
                      All Shipments
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {filteredShipments.length} shipment records found
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search shipments..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1f5c46] sm:w-64"
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(e.target.value)
                      }
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1f5c46]"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {filteredShipments.length === 0 ? (
                  <div className="px-5 py-20 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f4efe4] text-[#1f5c46]">
                      <Truck size={30} />
                    </div>

                    <h3 className="font-bold text-[#142435]">
                      No shipments found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      No shipments are currently returned for this account.
                    </p>

                    <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-slate-400">
                      Your current backend shipment-list endpoint may only
                      return shipments linked to the logged-in user's orders.
                      Newly created shipments are added to this page's cache
                      until the list is refreshed.
                    </p>

                    <button
                      onClick={() => setShowCreate(true)}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1f5c46] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      <Plus size={17} />
                      Create Shipment
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-4">Order</th>
                          <th className="px-6 py-4">Courier Details</th>
                          <th className="px-6 py-4">Tracking Number</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {filteredShipments.map((shipment) => (
                          <tr
                            key={shipment.id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                  <Package size={19} />
                                </div>

                                <div>
                                  <p className="font-bold text-[#142435]">
                                    #{shipment.order}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-400">
                                    Shipment #{shipment.id}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-5">
                              <p className="text-sm font-semibold text-slate-700">
                                {shipment.courier_name}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                Courier service
                              </p>
                            </td>

                            <td className="px-6 py-5">
                              <div className="flex items-center gap-2">
                                <Hash
                                  size={15}
                                  className="text-slate-400"
                                />

                                <span className="text-sm font-medium text-slate-600">
                                  {shipment.tracking_number}
                                </span>
                              </div>
                            </td>

                            <td className="px-6 py-5">
                              <span
                                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                                  statusStyles[
                                    shipment.shipment_status
                                  ] || "bg-slate-100 text-slate-600"
                                }`}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                {shipment.shipment_status}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() =>
                                    setSelectedShipment(shipment)
                                  }
                                  title="View tracking history"
                                  className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-[#1f5c46] hover:bg-[#f4efe4] hover:text-[#1f5c46]"
                                >
                                  <Eye size={17} />
                                </button>

                                <button
                                  onClick={() =>
                                    openTrackingForm(shipment)
                                  }
                                  title="Add tracking update"
                                  className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-[#1f5c46] hover:bg-[#f4efe4] hover:text-[#1f5c46]"
                                >
                                  <MapPin size={17} />
                                </button>

                                <select
                                  value={shipment.shipment_status}
                                  disabled={
                                    updateStatusMutation.isPending
                                  }
                                  onChange={(e) =>
                                    updateStatusMutation.mutate({
                                      shipmentId: shipment.id,
                                      status: e.target.value,
                                    })
                                  }
                                  className="max-w-32 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#1f5c46] disabled:opacity-50"
                                >
                                  <option value="pending">
                                    Pending
                                  </option>
                                  <option value="shipped">
                                    Shipped
                                  </option>
                                  <option value="delivered">
                                    Delivered
                                  </option>
                                  <option value="cancelled">
                                    Cancelled
                                  </option>
                                </select>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#dfe5d6] bg-[#f4efe4] p-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-white p-3 text-[#1f5c46] shadow-sm">
                    <PackageCheck size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#142435]">
                      Orders Ready for Shipment
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      {availableOrders.length} confirmed order(s) do not
                      have a shipment yet.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowCreate(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white"
                >
                  Create Shipment
                  <ChevronRight size={17} />
                </button>
              </section>
            </>
          )}

          <footer className="py-8 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} ELYORA. Admin Panel.
          </footer>
        </div>
      </main>

      {/* CREATE SHIPMENT MODAL */}
      {showCreate && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142435]/60 p-4 backdrop-blur-sm"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1f5c46]">
                  Delivery Operations
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#142435]">
                  Create Shipment
                </h2>
              </div>

              <button
                onClick={() => setShowCreate(false)}
                className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={createForm.handleSubmit(handleCreateShipment)}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select Confirmed Order
                </label>

                <select
                  {...createForm.register("order")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                >
                  <option value="">Choose an order</option>

                  {availableOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      Order #{order.id} — ₹{order.total_amount}
                    </option>
                  ))}
                </select>

                {createForm.formState.errors.order && (
                  <p className="mt-1 text-xs text-red-600">
                    {createForm.formState.errors.order.message}
                  </p>
                )}

                {availableOrders.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No confirmed orders are currently available.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Courier Name
                </label>

                <input
                  {...createForm.register("courier_name")}
                  placeholder="e.g. Blue Dart, DTDC"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                />

                {createForm.formState.errors.courier_name && (
                  <p className="mt-1 text-xs text-red-600">
                    {createForm.formState.errors.courier_name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Tracking Number
                </label>

                <input
                  {...createForm.register("tracking_number")}
                  placeholder="Enter courier tracking number"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                />

                {createForm.formState.errors.tracking_number && (
                  <p className="mt-1 text-xs text-red-600">
                    {createForm.formState.errors.tracking_number.message}
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    createMutation.isPending ||
                    availableOrders.length === 0
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1f5c46] py-3 text-sm font-semibold text-white hover:bg-[#174936] disabled:opacity-50"
                >
                  {createMutation.isPending ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Plus size={18} />
                  )}

                  Create Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD TRACKING UPDATE MODAL */}
      {showTracking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142435]/60 p-4 backdrop-blur-sm"
          onClick={() => setShowTracking(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1f5c46]">
                  Delivery Updates
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#142435]">
                  Add Tracking Update
                </h2>
              </div>

              <button
                onClick={() => setShowTracking(false)}
                className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={trackingForm.handleSubmit(
                handleTrackingSubmit,
              )}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Shipment
                </label>

                <select
                  {...trackingForm.register("shipment")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                >
                  <option value="">Select shipment</option>

                  {shipments.map((shipment) => (
                    <option key={shipment.id} value={shipment.id}>
                      Order #{shipment.order} —{" "}
                      {shipment.tracking_number}
                    </option>
                  ))}
                </select>

                {trackingForm.formState.errors.shipment && (
                  <p className="mt-1 text-xs text-red-600">
                    {trackingForm.formState.errors.shipment.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Tracking Status
                </label>

                <select
                  {...trackingForm.register("status")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                >
                  <option value="pending">Pending</option>
                  <option value="shipped">Shipped</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Out for Delivery">
                    Out for Delivery
                  </option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                {trackingForm.formState.errors.status && (
                  <p className="mt-1 text-xs text-red-600">
                    {trackingForm.formState.errors.status.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Current Location
                </label>

                <input
                  {...trackingForm.register("location")}
                  placeholder="e.g. Kozhikode Sorting Center"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                />

                {trackingForm.formState.errors.location && (
                  <p className="mt-1 text-xs text-red-600">
                    {trackingForm.formState.errors.location.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  {...trackingForm.register("description")}
                  rows={3}
                  placeholder="Describe the shipment progress..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                />

                {trackingForm.formState.errors.description && (
                  <p className="mt-1 text-xs text-red-600">
                    {trackingForm.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTracking(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={trackingMutation.isPending}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1f5c46] py-3 text-sm font-semibold text-white hover:bg-[#174936] disabled:opacity-50"
                >
                  {trackingMutation.isPending ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Send size={17} />
                  )}

                  Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TRACKING HISTORY MODAL */}
      {selectedShipment && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142435]/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedShipment(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1f5c46]">
                  Shipment Details
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#142435]">
                  Tracking History
                </h2>
              </div>

              <button
                onClick={() => setSelectedShipment(null)}
                className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 rounded-2xl bg-[#142435] p-5 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">
                    Order Number
                  </p>

                  <h3 className="mt-1 text-2xl font-bold">
                    #{selectedShipment.order}
                  </h3>
                </div>

                <div className="rounded-xl bg-white/10 p-3">
                  <Truck
                    size={24}
                    className="text-[#35D1BB]"
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="text-xs text-slate-400">Courier</p>
                  <p className="mt-1 text-sm font-semibold">
                    {selectedShipment.courier_name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Tracking Number
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold">
                    {selectedShipment.tracking_number}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                    statusStyles[
                      selectedShipment.shipment_status
                    ] || "bg-slate-100 text-slate-600"
                  }`}
                >
                  {selectedShipment.shipment_status}
                </span>
              </div>
            </div>

            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-[#142435]">
                Tracking Updates
              </h3>

              <span className="text-xs text-slate-400">
                {selectedTracking.length} updates
              </span>
            </div>

            {selectedTracking.length === 0 ? (
              <div className="rounded-xl bg-slate-50 px-4 py-10 text-center">
                <MapPin
                  size={30}
                  className="mx-auto mb-3 text-slate-300"
                />

                <p className="text-sm font-medium text-slate-600">
                  No tracking updates yet.
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Add an update to show delivery progress.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {selectedTracking.map((item) => (
                  <div
                    key={item.id}
                    className="relative border-l-2 border-[#dfe5d6] pl-6"
                  >
                    <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-[#1f5c46] ring-4 ring-[#f4efe4]" />

                    <p className="font-semibold capitalize text-[#142435]">
                      {String(item.status).replaceAll("_", " ")}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                      <MapPin
                        size={15}
                        className="text-[#1f5c46]"
                      />
                      {item.location}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                      <Clock size={13} />
                      {formatDate(item.updated_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setSelectedShipment(null)}
              className="mt-7 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShipmentManagement;