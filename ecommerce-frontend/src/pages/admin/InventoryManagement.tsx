
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
    Search,
    RefreshCw,
    LoaderCircle,
    Package,
    Boxes,
    AlertTriangle,
    Plus,
    ArrowDownToLine,
    ArrowUpFromLine,
    History,
    X,
    Pencil,
    Warehouse,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    useAdminInventory,
    useAdminProductVariants,
    useAdminInventoryProducts,
    useAdminStockMovements,
    useCreateInventory,
    useUpdateInventory,
    useCreateStockMovement,
} from "../../service/admin/inventory/useInventory";

import type {
    InventoryRow,
    MovementForm,
} from "../../service/admin/inventory/types";

// =====================================
// HELPERS
// =====================================

function dateTime(value: string): string {
    if (!value) return "N/A";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

const getErrorMessage = (
    detail: unknown,
    fallback: string,
): string => {
    if (detail && typeof detail === "object") {
        const messages = Object.values(
            detail as Record<string, unknown>,
        )
            .flatMap((value) => Array.isArray(value) ? value : [value])
            .filter(
                (value): value is string => typeof value === "string",
            );

        if (messages.length > 0) {
            return messages.join(" ");
        }
    }

    return fallback;
};

// =====================================
// MAIN COMPONENT
// =====================================

function InventoryManagement() {
    // =====================================
    // LOCAL STATE
    // =====================================

    const [search, setSearch] = useState("");
    const [stockFilter, setStockFilter] = useState("all");

    const [movementOpen, setMovementOpen] = useState(false);
    const [inventoryOpen, setInventoryOpen] = useState(false);

    const [historyItem, setHistoryItem] =
        useState<InventoryRow | null>(null);

    const [editingItem, setEditingItem] =
        useState<InventoryRow | null>(null);

    const [reorderLevel, setReorderLevel] = useState("5");

    const [newInventory, setNewInventory] = useState({
        variant: "",
        quantity: "0",
        reorder_level: "5",
    });

    const [movementForm, setMovementForm] =
        useState<MovementForm>({
            inventory: "",
            movement_type: "in",
            quantity: "",
            reference: "",
            note: "",
        });

    // =====================================
    // QUERIES
    // =====================================

    const inventoryQuery = useAdminInventory();
    const variantsQuery = useAdminProductVariants();
    const productsQuery = useAdminInventoryProducts();
    const movementsQuery = useAdminStockMovements();

    // =====================================
    // MUTATIONS
    // =====================================

    const createInventoryMutation = useCreateInventory();
    const updateInventoryMutation = useUpdateInventory();
    const movementMutation = useCreateStockMovement();

    // =====================================
    // QUERY DATA
    // =====================================

    const inventories = inventoryQuery.data || [];
    const variants = variantsQuery.data || [];
    const products = productsQuery.data || [];
    const movements = movementsQuery.data || [];

    // =====================================
    // INVENTORY ROWS
    // =====================================

    const rows: InventoryRow[] = useMemo(() => {
        return inventories.map((item) => {
            const variantInfo = variants.find(
                (variant) => variant.id === item.variant,
            );

            const product = products.find(
                (entry) => entry.id === variantInfo?.product,
            );

            return {
                ...item,
                variantInfo,
                productName:
                    product?.name ||
                    `Product #${variantInfo?.product ?? "Unknown"}`,
            };
        });
    }, [inventories, variants, products]);

    // =====================================
    // FILTERING
    // =====================================

    const filteredRows = useMemo(() => {
        return rows.filter((row) => {
            const term = search.toLowerCase();

            const matchesSearch =
                row.productName.toLowerCase().includes(term) ||
                (row.variantInfo?.name || "").toLowerCase().includes(term) ||
                (row.variantInfo?.sku || "").toLowerCase().includes(term);

            const matchesFilter =
                stockFilter === "all" ||
                (stockFilter === "low" &&
                    row.quantity > 0 &&
                    row.quantity <= row.reorder_level) ||
                (stockFilter === "available" &&
                    row.quantity > row.reorder_level) ||
                (stockFilter === "out" && row.quantity === 0);

            return matchesSearch && matchesFilter;
        });
    }, [rows, search, stockFilter]);

    // =====================================
    // REFRESH
    // =====================================

    const refreshAll = async () => {
        await Promise.all([
            inventoryQuery.refetch(),
            variantsQuery.refetch(),
            productsQuery.refetch(),
            movementsQuery.refetch(),
        ]);
    };

    // =====================================
    // CREATE INVENTORY
    // =====================================

    const handleCreateInventory = () => {
        createInventoryMutation.mutate(
            {
                variant: Number(newInventory.variant),
                quantity: Number(newInventory.quantity),
                reorder_level: Number(newInventory.reorder_level),
            },
            {
                onSuccess: () => {
                    toast.success("Inventory item created.");
                    setInventoryOpen(false);

                    setNewInventory({
                        variant: "",
                        quantity: "0",
                        reorder_level: "5",
                    });
                },

                onError: (error) => {
                    const detail = (
                        error as { response?: { data?: unknown } }
                    )?.response?.data;

                    toast.error(
                        getErrorMessage(
                            detail,
                            "Unable to create inventory item.",
                        ),
                    );
                },
            },
        );
    };

    // =====================================
    // UPDATE REORDER LEVEL
    // =====================================

    const handleUpdateInventory = () => {
        if (!editingItem) return;

        updateInventoryMutation.mutate(
            {
                id: editingItem.id,
                reorder_level: Number(reorderLevel),
            },
            {
                onSuccess: () => {
                    toast.success("Reorder level updated.");
                    setEditingItem(null);
                },

                onError: () => {
                    toast.error("Unable to update inventory.");
                },
            },
        );
    };

    // =====================================
    // STOCK MOVEMENT
    // =====================================

    const handleCreateMovement = () => {
        movementMutation.mutate(
            {
                inventory: Number(movementForm.inventory),
                movement_type: movementForm.movement_type,
                quantity: Number(movementForm.quantity),
                reference: movementForm.reference,
                note: movementForm.note,
            },
            {
                onSuccess: () => {
                    toast.success(
                        movementForm.movement_type === "in"
                            ? "Stock added successfully."
                            : "Stock removed successfully.",
                    );

                    setMovementOpen(false);

                    setMovementForm({
                        inventory: "",
                        movement_type: "in",
                        quantity: "",
                        reference: "",
                        note: "",
                    });
                },

                onError: (error) => {
                    const detail = (
                        error as { response?: { data?: unknown } }
                    )?.response?.data;

                    toast.error(
                        getErrorMessage(
                            detail,
                            "Unable to record stock movement.",
                        ),
                    );
                },
            },
        );
    };

    // =====================================
    // STATISTICS
    // =====================================

    const lowStockCount = rows.filter(
        (item) =>
            item.quantity > 0 &&
            item.quantity <= item.reorder_level,
    ).length;

    const outOfStockCount = rows.filter(
        (item) => item.quantity === 0,
    ).length;

    const totalUnits = rows.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    const loading =
        inventoryQuery.isLoading ||
        variantsQuery.isLoading ||
        productsQuery.isLoading;

    const allLoading = loading || movementsQuery.isLoading;

    // =====================================
    // OPEN MOVEMENT MODAL
    // =====================================

    const openMovement = (
        item?: InventoryRow,
        type: "in" | "out" = "in",
    ) => {
        setMovementForm({
            inventory: item ? String(item.id) : "",
            movement_type: type,
            quantity: "",
            reference: "",
            note: "",
        });

        setMovementOpen(true);
    };

    // =====================================
    // SUBMIT MOVEMENT
    // =====================================

    const submitMovement = (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (
            !movementForm.inventory ||
            Number(movementForm.quantity) < 1
        ) {
            toast.error(
                "Select inventory and enter a quantity of at least one.",
            );
            return;
        }

        const selected = rows.find(
            (item) => item.id === Number(movementForm.inventory),
        );

        if (
            movementForm.movement_type === "out" &&
            selected &&
            Number(movementForm.quantity) > selected.quantity
        ) {
            toast.error(
                "Stock Out quantity exceeds available stock.",
            );
            return;
        }

        handleCreateMovement();
    };

    // =====================================
    // UI
    // =====================================

    return (
        <div className="min-h-screen bg-[#F4F7FA]">
            <div className="min-h-screen lg:ml-[260px]">
                {/* HEADER */}

                <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
                    <div>
                        <p className="text-xs text-slate-400">
                            ELYORA / ADMIN
                        </p>

                        <h1 className="text-xl font-bold text-[#142435]">
                            Inventory Management
                        </h1>
                    </div>

                    <button
                        type="button"
                        onClick={refreshAll}
                        title="Refresh inventory"
                        className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50"
                    >
                        <RefreshCw size={18} />
                    </button>
                </header>

                <main className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-8">
                    {/* PAGE HEADING */}

                    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-semibold text-[#1f5c46]">
                                STOCK CONTROL
                            </p>

                            <h2 className="mt-1 text-2xl font-bold text-[#142435]">
                                Inventory & Stock
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Monitor product stock and record stock movements.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setInventoryOpen(true)}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#142435] hover:bg-slate-50"
                            >
                                <Plus size={17} />
                                Add Inventory
                            </button>

                            <button
                                type="button"
                                onClick={() => openMovement()}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#1f5c46] px-4 py-3 text-sm font-semibold text-white hover:bg-[#174b39]"
                            >
                                <Boxes size={17} />
                                Record Movement
                            </button>
                        </div>
                    </section>

                    {/* STATISTICS */}

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {[
                            {
                                label: "Inventory Items",
                                value: rows.length,
                                icon: Warehouse,
                                style: "bg-blue-50 text-blue-600",
                            },
                            {
                                label: "Total Units",
                                value: totalUnits,
                                icon: Package,
                                style: "bg-emerald-50 text-emerald-600",
                            },
                            {
                                label: "Low Stock",
                                value: lowStockCount,
                                icon: AlertTriangle,
                                style: "bg-amber-50 text-amber-600",
                            },
                            {
                                label: "Out of Stock",
                                value: outOfStockCount,
                                icon: Boxes,
                                style: "bg-red-50 text-red-600",
                            },
                        ].map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-slate-500">
                                            {stat.label}
                                        </p>

                                        <span className={`rounded-xl p-3 ${stat.style}`}>
                                            <Icon size={20} />
                                        </span>
                                    </div>

                                    <p className="mt-3 text-3xl font-bold text-[#142435]">
                                        {stat.value.toLocaleString("en-IN")}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

                    {/* INVENTORY TABLE */}

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
                            <div className="relative w-full md:max-w-sm">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search product, variant or SKU..."
                                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1f5c46]"
                                />
                            </div>

                            <select
                                value={stockFilter}
                                onChange={(e) => setStockFilter(e.target.value)}
                                className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                            >
                                <option value="all">All stock</option>
                                <option value="available">Available</option>
                                <option value="low">Low stock</option>
                                <option value="out">Out of stock</option>
                            </select>
                        </div>

                        {allLoading ? (
                            <div className="flex min-h-64 items-center justify-center">
                                <LoaderCircle
                                    size={32}
                                    className="animate-spin text-[#1f5c46]"
                                />
                            </div>
                        ) : inventoryQuery.isError ||
                            variantsQuery.isError ||
                            productsQuery.isError ? (
                            <div className="py-16 text-center">
                                <AlertTriangle
                                    size={34}
                                    className="mx-auto mb-3 text-amber-500"
                                />

                                <p className="font-semibold text-[#142435]">
                                    Unable to load inventory
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                    Check your admin access and API connection.
                                </p>

                                <button
                                    type="button"
                                    onClick={refreshAll}
                                    className="mt-4 rounded-xl bg-[#1f5c46] px-5 py-2.5 text-sm font-semibold text-white"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : filteredRows.length === 0 ? (
                            <div className="py-16 text-center">
                                <Package
                                    size={36}
                                    className="mx-auto mb-3 text-slate-300"
                                />

                                <p className="font-semibold text-[#142435]">
                                    No inventory items found
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                    Add inventory for an existing product variant.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[950px] text-left">
                                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">
                                                Product / Variant
                                            </th>
                                            <th className="px-5 py-4">SKU</th>
                                            <th className="px-5 py-4">
                                                Available Stock
                                            </th>
                                            <th className="px-5 py-4">
                                                Reorder Level
                                            </th>
                                            <th className="px-5 py-4">
                                                Stock Status
                                            </th>
                                            <th className="px-5 py-4">Updated</th>
                                            <th className="px-5 py-4 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredRows.map((item) => {
                                            const isOut = item.quantity === 0;
                                            const isLow =
                                                !isOut &&
                                                item.quantity <= item.reorder_level;

                                            return (
                                                <tr
                                                    key={item.id}
                                                    className="hover:bg-slate-50"
                                                >
                                                    <td className="px-5 py-4">
                                                        <p className="font-semibold text-[#142435]">
                                                            {item.productName}
                                                        </p>

                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {item.variantInfo?.name ||
                                                                `Variant #${item.variant}`}
                                                        </p>
                                                    </td>

                                                    <td className="px-5 py-4 text-sm text-slate-600">
                                                        {item.variantInfo?.sku || "N/A"}
                                                    </td>

                                                    <td className="px-5 py-4 text-lg font-bold text-[#142435]">
                                                        {item.quantity}
                                                    </td>

                                                    <td className="px-5 py-4 text-sm text-slate-600">
                                                        {item.reorder_level}
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <span
                                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${isOut
                                                                    ? "bg-red-50 text-red-700"
                                                                    : isLow
                                                                        ? "bg-amber-50 text-amber-700"
                                                                        : "bg-emerald-50 text-emerald-700"
                                                                }`}
                                                        >
                                                            {isOut
                                                                ? "Out of Stock"
                                                                : isLow
                                                                    ? "Low Stock"
                                                                    : "In Stock"}
                                                        </span>
                                                    </td>

                                                    <td className="px-5 py-4 text-xs text-slate-500">
                                                        {dateTime(item.updated_at)}
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                title="Stock In"
                                                                onClick={() =>
                                                                    openMovement(item, "in")
                                                                }
                                                                className="rounded-lg border border-emerald-100 p-2 text-emerald-700 hover:bg-emerald-50"
                                                            >
                                                                <ArrowDownToLine size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="Stock Out"
                                                                onClick={() =>
                                                                    openMovement(item, "out")
                                                                }
                                                                className="rounded-lg border border-amber-100 p-2 text-amber-700 hover:bg-amber-50"
                                                            >
                                                                <ArrowUpFromLine size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="Edit reorder level"
                                                                onClick={() => {
                                                                    setEditingItem(item);
                                                                    setReorderLevel(
                                                                        String(item.reorder_level),
                                                                    );
                                                                }}
                                                                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                                                            >
                                                                <Pencil size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="View movement history"
                                                                onClick={() => setHistoryItem(item)}
                                                                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                                                            >
                                                                <History size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    {/* RECENT STOCK MOVEMENTS */}

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 p-5">
                            <h3 className="font-bold text-[#142435]">
                                Recent Stock Movements
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                Latest stock additions and removals recorded by admins.
                            </p>
                        </div>

                        {movementsQuery.isLoading ? (
                            <div className="flex justify-center py-10">
                                <LoaderCircle className="animate-spin text-[#1f5c46]" />
                            </div>
                        ) : movementsQuery.isError ? (
                            <div className="py-10 text-center">
                                <p className="text-sm text-slate-500">
                                    Unable to load stock movements.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => movementsQuery.refetch()}
                                    className="mt-3 text-sm font-semibold text-[#1f5c46]"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : movements.length === 0 ? (
                            <p className="py-10 text-center text-sm text-slate-500">
                                No stock movements recorded yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[700px] text-left">
                                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3">Movement</th>
                                            <th className="px-5 py-3">Inventory ID</th>
                                            <th className="px-5 py-3">Quantity</th>
                                            <th className="px-5 py-3">Reference</th>
                                            <th className="px-5 py-3">Date</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {movements.slice(0, 8).map((movement) => (
                                            <tr key={movement.id}>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${movement.movement_type === "in"
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-amber-50 text-amber-700"
                                                            }`}
                                                    >
                                                        {movement.movement_type === "in"
                                                            ? "Stock In"
                                                            : "Stock Out"}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    #{movement.inventory}
                                                </td>

                                                <td
                                                    className={`px-5 py-4 text-sm font-bold ${movement.movement_type === "in"
                                                            ? "text-emerald-700"
                                                            : "text-amber-700"
                                                        }`}
                                                >
                                                    {movement.movement_type === "in" ? "+" : "-"}
                                                    {movement.quantity}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {movement.reference || movement.note || "—"}
                                                </td>

                                                <td className="px-5 py-4 text-xs text-slate-500">
                                                    {dateTime(movement.created_at)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </main>
            </div>

            {/* RECORD MOVEMENT MODAL */}

            {movementOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#142435]/60 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="font-bold text-[#142435]">
                                    Record Stock Movement
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    The inventory quantity updates automatically.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setMovementOpen(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={submitMovement}
                            className="space-y-4 p-6"
                        >
                            <label className="block text-sm font-medium text-slate-700">
                                Inventory Item

                                <select
                                    required
                                    value={movementForm.inventory}
                                    onChange={(e) =>
                                        setMovementForm({
                                            ...movementForm,
                                            inventory: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                >
                                    <option value="">Select product inventory</option>

                                    {rows.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.productName} -{" "}
                                            {item.variantInfo?.name ||
                                                `Variant #${item.variant}`}{" "}
                                            (Stock: {item.quantity})
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Movement Type

                                <select
                                    value={movementForm.movement_type}
                                    onChange={(e) =>
                                        setMovementForm({
                                            ...movementForm,
                                            movement_type: e.target.value as "in" | "out",
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                >
                                    <option value="in">Stock In (Add)</option>
                                    <option value="out">Stock Out (Remove)</option>
                                </select>
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Quantity

                                <input
                                    required
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={movementForm.quantity}
                                    onChange={(e) =>
                                        setMovementForm({
                                            ...movementForm,
                                            quantity: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Reference

                                <input
                                    value={movementForm.reference}
                                    onChange={(e) =>
                                        setMovementForm({
                                            ...movementForm,
                                            reference: e.target.value,
                                        })
                                    }
                                    placeholder="Purchase order / reason"
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Note

                                <textarea
                                    rows={3}
                                    value={movementForm.note}
                                    onChange={(e) =>
                                        setMovementForm({
                                            ...movementForm,
                                            note: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                />
                            </label>

                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setMovementOpen(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={movementMutation.isPending}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                                >
                                    {movementMutation.isPending && (
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}
                                    Save Movement
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ADD INVENTORY MODAL */}

            {inventoryOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#142435]/60 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <h2 className="font-bold text-[#142435]">
                                Add Inventory Item
                            </h2>

                            <button
                                type="button"
                                onClick={() => setInventoryOpen(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                if (!newInventory.variant) {
                                    toast.error("Select a product variant.");
                                    return;
                                }

                                handleCreateInventory();
                            }}
                            className="space-y-4 p-6"
                        >
                            <label className="block text-sm font-medium text-slate-700">
                                Product Variant

                                <select
                                    required
                                    value={newInventory.variant}
                                    onChange={(e) =>
                                        setNewInventory({
                                            ...newInventory,
                                            variant: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                >
                                    <option value="">Select variant</option>

                                    {variants
                                        .filter(
                                            (variant) =>
                                                !inventories.some(
                                                    (item) => item.variant === variant.id,
                                                ),
                                        )
                                        .map((variant) => {
                                            const product = products.find(
                                                (item) => item.id === variant.product,
                                            );

                                            return (
                                                <option
                                                    key={variant.id}
                                                    value={variant.id}
                                                >
                                                    {product?.name ||
                                                        `Product #${variant.product}`}{" "}
                                                    - {variant.name} ({variant.sku})
                                                </option>
                                            );
                                        })}
                                </select>
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Opening Quantity

                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={newInventory.quantity}
                                    onChange={(e) =>
                                        setNewInventory({
                                            ...newInventory,
                                            quantity: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Reorder Level

                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={newInventory.reorder_level}
                                    onChange={(e) =>
                                        setNewInventory({
                                            ...newInventory,
                                            reorder_level: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                />
                            </label>

                            <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                                Opening quantity initializes this inventory record.
                                Use Stock In / Stock Out afterwards to keep a movement
                                history.
                            </p>

                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setInventoryOpen(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={createInventoryMutation.isPending}
                                    className="rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                                >
                                    {createInventoryMutation.isPending
                                        ? "Saving..."
                                        : "Create Inventory"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* EDIT REORDER LEVEL MODAL */}

            {editingItem && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#142435]/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold text-[#142435]">
                                Edit Reorder Level
                            </h2>

                            <button
                                type="button"
                                onClick={() => setEditingItem(null)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                            {editingItem.productName} -{" "}
                            {editingItem.variantInfo?.name}
                        </p>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                if (Number(reorderLevel) < 0) {
                                    toast.error(
                                        "Reorder level cannot be negative.",
                                    );
                                    return;
                                }

                                handleUpdateInventory();
                            }}
                            className="mt-5 space-y-4"
                        >
                            <label className="block text-sm font-medium text-slate-700">
                                Reorder Level

                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={reorderLevel}
                                    onChange={(e) =>
                                        setReorderLevel(e.target.value)
                                    }
                                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                />
                            </label>

                            <button
                                type="submit"
                                disabled={updateInventoryMutation.isPending}
                                className="w-full rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {updateInventoryMutation.isPending
                                    ? "Saving..."
                                    : "Save Reorder Level"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* STOCK MOVEMENT HISTORY MODAL */}

            {historyItem && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#142435]/60 p-4">
                    <div className="max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="font-bold text-[#142435]">
                                    Stock Movement History
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    {historyItem.productName} -{" "}
                                    {historyItem.variantInfo?.name}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setHistoryItem(null)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="max-h-[60vh] overflow-y-auto p-5">
                            {movements.filter(
                                (movement) =>
                                    movement.inventory === historyItem.id,
                            ).length === 0 ? (
                                <p className="py-10 text-center text-sm text-slate-500">
                                    No movements for this inventory item.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {movements
                                        .filter(
                                            (movement) =>
                                                movement.inventory === historyItem.id,
                                        )
                                        .map((movement) => (
                                            <div
                                                key={movement.id}
                                                className="flex items-start justify-between gap-4 rounded-xl border border-slate-100 p-4"
                                            >
                                                <div>
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${movement.movement_type === "in"
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-amber-50 text-amber-700"
                                                            }`}
                                                    >
                                                        {movement.movement_type === "in"
                                                            ? "Stock In"
                                                            : "Stock Out"}
                                                    </span>

                                                    <p className="mt-2 text-sm font-semibold text-[#142435]">
                                                        {movement.reference || "No reference"}
                                                    </p>

                                                    {movement.note && (
                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {movement.note}
                                                        </p>
                                                    )}

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {dateTime(movement.created_at)}
                                                    </p>
                                                </div>

                                                <p
                                                    className={`text-lg font-bold ${movement.movement_type === "in"
                                                            ? "text-emerald-700"
                                                            : "text-amber-700"
                                                        }`}
                                                >
                                                    {movement.movement_type === "in"
                                                        ? "+"
                                                        : "-"}
                                                    {movement.quantity}
                                                </p>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default InventoryManagement;
