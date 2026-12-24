
import { useMemo, useState } from "react";
import {
    Plus,
    Search,
    Tag,
    Pencil,
    Trash2,
    X,
    RefreshCw,
    LoaderCircle,
    TicketPercent,
    ToggleLeft,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    useAdminCoupons,
    useSaveAdminCoupon,
    useDeleteAdminCoupon,
} from "../../service/admin/coupons/useCoupons";

import type {
    Coupon,
    CouponForm,
    CouponPayload,
} from "../../service/admin/coupons/types";

const emptyForm: CouponForm = {
    code: "",
    description: "",
    discount_type: "percentage",
    discount_value: "",
    min_order_amount: "0",
    max_discount_amount: "",
    starts_at: "",
    expires_at: "",
    usage_limit: "",
    per_user_limit: "1",
    is_active: true,
};

function toLocalDate(value: string | null): string {
    if (!value) return "";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000,
    );

    return local.toISOString().slice(0, 16);
}

function formatDate(value: string | null): string {
    if (!value) return "No date set";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "No date set";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatMoney(value: number | string | null): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));
}

function CouponManagement() {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Coupon | null>(null);
    const [form, setForm] = useState<CouponForm>(emptyForm);

    const {
        data: coupons = [],
        isLoading,
        isFetching,
        refetch,
    } = useAdminCoupons();

    const saveMutation = useSaveAdminCoupon();
    const deleteMutation = useDeleteAdminCoupon();

    const filteredCoupons = useMemo(() => {
        return coupons.filter((coupon) => {
            const term = search.toLowerCase();

            const matchesSearch =
                coupon.code.toLowerCase().includes(term) ||
                (coupon.description || "").toLowerCase().includes(term);

            const matchesFilter =
                filter === "all" ||
                (filter === "active" && coupon.is_active) ||
                (filter === "inactive" && !coupon.is_active);

            return matchesSearch && matchesFilter;
        });
    }, [coupons, search, filter]);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setModalOpen(true);
    };

    const openEdit = (coupon: Coupon) => {
        setEditing(coupon);

        setForm({
            code: coupon.code,
            description: coupon.description || "",
            discount_type: coupon.discount_type,
            discount_value: String(coupon.discount_value),
            min_order_amount: String(coupon.min_order_amount ?? 0),
            max_discount_amount:
                coupon.max_discount_amount == null
                    ? ""
                    : String(coupon.max_discount_amount),
            starts_at: toLocalDate(coupon.starts_at),
            expires_at: toLocalDate(coupon.expires_at),
            usage_limit:
                coupon.usage_limit == null
                    ? ""
                    : String(coupon.usage_limit),
            per_user_limit: String(coupon.per_user_limit || 1),
            is_active: coupon.is_active,
        });

        setModalOpen(true);
    };

    const updateField = <K extends keyof CouponForm>(
        key: K,
        value: CouponForm[K],
    ) => {
        setForm((current) => ({
            ...current,
            [key]: value,
        }));
    };

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (Number(form.discount_value) <= 0) {
            toast.error("Discount value must be greater than zero.");
            return;
        }

        if (
            form.discount_type === "percentage" &&
            Number(form.discount_value) > 100
        ) {
            toast.error("Percentage discount cannot exceed 100.");
            return;
        }

        if (
            form.expires_at &&
            form.starts_at &&
            new Date(form.expires_at) <= new Date(form.starts_at)
        ) {
            toast.error("Expiry date must be later than the start date.");
            return;
        }

        const payload: CouponPayload = {
            code: form.code.trim().toUpperCase(),
            description: form.description,
            discount_type: form.discount_type,
            discount_value: Number(form.discount_value),
            min_order_amount: Number(form.min_order_amount || 0),
            max_discount_amount: form.max_discount_amount
                ? Number(form.max_discount_amount)
                : null,
            starts_at: form.starts_at
                ? new Date(form.starts_at).toISOString()
                : null,
            expires_at: form.expires_at
                ? new Date(form.expires_at).toISOString()
                : null,
            usage_limit: form.usage_limit
                ? Number(form.usage_limit)
                : null,
            per_user_limit: Number(form.per_user_limit || 1),
            is_active: form.is_active,
        };

        saveMutation.mutate(
            {
                id: editing?.id ?? null,
                payload,
            },
            {
                onSuccess: () => {
                    toast.success(
                        editing
                            ? "Coupon updated successfully."
                            : "Coupon created successfully.",
                    );

                    setModalOpen(false);
                    setEditing(null);
                    setForm(emptyForm);
                },
                onError: (error) => {
                    const data = error.response?.data;

                    const message =
                        typeof data === "object" && data
                            ? Object.entries(data)
                                .map(
                                    ([key, value]) =>
                                        `${key}: ${Array.isArray(value)
                                            ? value.join(", ")
                                            : String(value)
                                        }`,
                                )
                                .join("\n")
                            : "Unable to save coupon.";

                    toast.error(message);
                },
            },
        );
    };

    const handleDelete = (coupon: Coupon) => {
        if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;

        deleteMutation.mutate(coupon.id, {
            onSuccess: () => toast.success("Coupon deleted."),
            onError: () => toast.error("Unable to delete coupon."),
        });
    };

    const activeCount = coupons.filter(
        (coupon) => coupon.is_active,
    ).length;

    const inactiveCount = coupons.length - activeCount;

    return (
        <div className="min-h-screen bg-[#F4F7FA] text-[#142435]">
            <main className="min-h-screen">
                <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
                    <div>
                        <p className="text-xs text-slate-400">ELYORA / ADMIN</p>
                        <h1 className="text-xl font-bold text-[#142435]">
                            Coupon Management
                        </h1>
                    </div>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        aria-label="Refresh coupons"
                        className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={18}
                            className={isFetching ? "animate-spin" : ""}
                        />
                    </button>
                </header>

                <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-8">
                    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-semibold text-[#1f5c46]">
                                PROMOTIONS
                            </p>
                            <h2 className="mt-1 text-2xl font-bold text-[#142435]">
                                Coupons & Discounts
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Create and manage promotional offers for your customers.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#174b39]"
                        >
                            <Plus size={18} />
                            Create Coupon
                        </button>
                    </section>

                    <section className="grid gap-4 sm:grid-cols-3">
                        {[
                            { label: "Total Coupons", value: coupons.length, icon: Tag },
                            {
                                label: "Active Coupons",
                                value: activeCount,
                                icon: TicketPercent,
                            },
                            {
                                label: "Inactive Coupons",
                                value: inactiveCount,
                                icon: ToggleLeft,
                            },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-slate-500">{item.label}</p>
                                        <span className="rounded-xl bg-emerald-50 p-3 text-[#1f5c46]">
                                            <Icon size={20} />
                                        </span>
                                    </div>
                                    <p className="mt-3 text-3xl font-bold text-[#142435]">
                                        {item.value}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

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
                                    placeholder="Search coupon code..."
                                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1f5c46]"
                                />
                            </div>

                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#1f5c46]"
                            >
                                <option value="all">All coupons</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        {isLoading ? (
                            <div className="flex min-h-64 items-center justify-center">
                                <LoaderCircle
                                    className="animate-spin text-[#1f5c46]"
                                    size={32}
                                />
                            </div>
                        ) : filteredCoupons.length === 0 ? (
                            <div className="py-16 text-center">
                                <Tag
                                    size={36}
                                    className="mx-auto mb-3 text-slate-300"
                                />
                                <p className="font-semibold text-[#142435]">
                                    No coupons found
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Create a coupon or change your search.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">Coupon</th>
                                            <th className="px-5 py-4">Discount</th>
                                            <th className="px-5 py-4">Minimum Order</th>
                                            <th className="px-5 py-4">Usage</th>
                                            <th className="px-5 py-4">Expiry</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredCoupons.map((coupon) => (
                                            <tr
                                                key={coupon.id}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-bold tracking-wide text-[#142435]">
                                                        {coupon.code}
                                                    </p>
                                                    <p className="mt-1 max-w-48 truncate text-xs text-slate-400">
                                                        {coupon.description || "No description"}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm font-semibold text-[#1f5c46]">
                                                    {coupon.discount_type === "percentage"
                                                        ? `${coupon.discount_value}%`
                                                        : formatMoney(coupon.discount_value)}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {formatMoney(coupon.min_order_amount)}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {coupon.usage_count}
                                                    {coupon.usage_limit == null
                                                        ? " / Unlimited"
                                                        : ` / ${coupon.usage_limit}`}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {formatDate(coupon.expires_at)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${coupon.is_active
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-slate-100 text-slate-500"
                                                            }`}
                                                    >
                                                        {coupon.is_active ? "Active" : "Inactive"}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            title="Edit coupon"
                                                            onClick={() => openEdit(coupon)}
                                                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="Delete coupon"
                                                            onClick={() => handleDelete(coupon)}
                                                            disabled={deleteMutation.isPending}
                                                            className="rounded-lg border border-red-100 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>

                {modalOpen && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#142435]/60 p-4">
                        <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
                            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                                <div>
                                    <h2 className="text-lg font-bold text-[#142435]">
                                        {editing ? "Edit Coupon" : "Create Coupon"}
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Configure the discount and usage rules.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form
                                onSubmit={submit}
                                className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
                            >
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <label className="text-sm font-medium text-slate-700">
                                        Coupon Code
                                        <input
                                            required
                                            maxLength={50}
                                            value={form.code}
                                            onChange={(e) =>
                                                updateField("code", e.target.value.toUpperCase())
                                            }
                                            placeholder="WELCOME10"
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 uppercase outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Discount Type
                                        <select
                                            value={form.discount_type}
                                            onChange={(e) =>
                                                updateField(
                                                    "discount_type",
                                                    e.target.value as CouponForm["discount_type"],
                                                )
                                            }
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        >
                                            <option value="percentage">Percentage (%)</option>
                                            <option value="fixed">Fixed Amount (₹)</option>
                                        </select>
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Discount Value
                                        <input
                                            required
                                            type="number"
                                            min="0.01"
                                            max={
                                                form.discount_type === "percentage"
                                                    ? 100
                                                    : undefined
                                            }
                                            step="0.01"
                                            value={form.discount_value}
                                            onChange={(e) =>
                                                updateField("discount_value", e.target.value)
                                            }
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Minimum Order Amount (₹)
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={form.min_order_amount}
                                            onChange={(e) =>
                                                updateField("min_order_amount", e.target.value)
                                            }
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Maximum Discount (₹)
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={form.max_discount_amount}
                                            onChange={(e) =>
                                                updateField("max_discount_amount", e.target.value)
                                            }
                                            placeholder="Leave empty for no limit"
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Total Usage Limit
                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={form.usage_limit}
                                            onChange={(e) =>
                                                updateField("usage_limit", e.target.value)
                                            }
                                            placeholder="Unlimited"
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Per Customer Limit
                                        <input
                                            required
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={form.per_user_limit}
                                            onChange={(e) =>
                                                updateField("per_user_limit", e.target.value)
                                            }
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Starts At
                                        <input
                                            type="datetime-local"
                                            value={form.starts_at}
                                            onChange={(e) =>
                                                updateField("starts_at", e.target.value)
                                            }
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>

                                    <label className="text-sm font-medium text-slate-700">
                                        Expires At
                                        <input
                                            type="datetime-local"
                                            value={form.expires_at}
                                            onChange={(e) =>
                                                updateField("expires_at", e.target.value)
                                            }
                                            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                        />
                                    </label>
                                </div>

                                <label className="block text-sm font-medium text-slate-700">
                                    Description
                                    <textarea
                                        rows={3}
                                        value={form.description}
                                        onChange={(e) =>
                                            updateField("description", e.target.value)
                                        }
                                        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#1f5c46]"
                                    />
                                </label>

                                <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.is_active}
                                        onChange={(e) =>
                                            updateField("is_active", e.target.checked)
                                        }
                                        className="h-4 w-4 accent-[#1f5c46]"
                                    />
                                    Coupon is active and available for use
                                </label>

                                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(false)}
                                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saveMutation.isPending}
                                        className="inline-flex items-center gap-2 rounded-xl bg-[#1f5c46] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                                    >
                                        {saveMutation.isPending && (
                                            <LoaderCircle
                                                size={16}
                                                className="animate-spin"
                                            />
                                        )}
                                        {editing ? "Save Changes" : "Create Coupon"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default CouponManagement;
