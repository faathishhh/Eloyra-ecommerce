
import { useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    LoaderCircle,
    CreditCard,
    IndianRupee,
    CircleCheck,
    Clock3,
    AlertCircle,
    X,
    Eye,
    ReceiptText,
    Wallet,
} from "lucide-react";

import { useAdminPayments } from "../../service/admin/payments/usePayments";
import type { Payment } from "../../service/admin/payments/types";

function formatMoney(
    value: number | string | null | undefined,
): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));
}

function formatDate(value: string | null | undefined): string {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function statusStyle(status: string): string {
    switch (status.toLowerCase()) {
        case "paid":
        case "succeeded":
            return "bg-emerald-50 text-emerald-700";

        case "pending":
        case "initiated":
            return "bg-amber-50 text-amber-700";

        case "failed":
            return "bg-red-50 text-red-600";

        case "refunded":
            return "bg-purple-50 text-purple-700";

        default:
            return "bg-slate-100 text-slate-600";
    }
}

function PaymentManagement() {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [selectedPayment, setSelectedPayment] =
        useState<Payment | null>(null);

    const {
        data: payments = [],
        isLoading,
        isFetching,
        isError,
        refetch,
    } = useAdminPayments();

    const filteredPayments = useMemo(() => {
        const term = search.trim().toLowerCase();

        return payments.filter((payment) => {
            const matchesSearch =
                String(payment.id).includes(term) ||
                String(payment.order).includes(term) ||
                (payment.method || "").toLowerCase().includes(term) ||
                (payment.transactions || []).some((transaction) =>
                    (transaction.gateway_reference || "")
                        .toLowerCase()
                        .includes(term),
                );

            const matchesFilter =
                filter === "all" ||
                payment.status.toLowerCase() === filter;

            return matchesSearch && matchesFilter;
        });
    }, [payments, search, filter]);

    const totalAmount = payments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0,
    );

    const paidPayments = payments.filter(
        (payment) => payment.status.toLowerCase() === "paid",
    );

    const pendingPayments = payments.filter(
        (payment) => payment.status.toLowerCase() === "pending",
    );

    const failedPayments = payments.filter(
        (payment) => payment.status.toLowerCase() === "failed",
    );

    const refundedPayments = payments.filter(
        (payment) => payment.status.toLowerCase() === "refunded",
    );

    const transactionCount = payments.reduce(
        (sum, payment) =>
            sum + (payment.transactions?.length || 0),
        0,
    );

    return (
        <div className="min-h-screen bg-[#F4F7FA] text-[#142435]">
            <main className="min-h-screen">
                <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
                    <div>
                        <p className="text-xs text-slate-400">ELYORA / ADMIN</p>
                        <h1 className="text-xl font-bold text-[#142435]">
                            Payment Management
                        </h1>
                    </div>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        title="Refresh payments"
                        className="rounded-xl border border-slate-200 p-3 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={18}
                            className={isFetching ? "animate-spin" : ""}
                        />
                    </button>
                </header>

                <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-8">
                    <section>
                        <p className="text-sm font-semibold text-[#1f5c46]">
                            FINANCIAL OVERVIEW
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-[#142435]">
                            Payments & Transactions
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Monitor customer payments and inspect transaction history.
                        </p>
                    </section>

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {[
                            {
                                label: "Total Payment Value",
                                value: formatMoney(totalAmount),
                                icon: IndianRupee,
                                color: "bg-blue-50 text-blue-700",
                            },
                            {
                                label: "Successful Payments",
                                value: paidPayments.length,
                                icon: CircleCheck,
                                color: "bg-emerald-50 text-emerald-700",
                            },
                            {
                                label: "Pending Payments",
                                value: pendingPayments.length,
                                icon: Clock3,
                                color: "bg-amber-50 text-amber-700",
                            },
                            {
                                label: "Failed / Refunded",
                                value:
                                    failedPayments.length + refundedPayments.length,
                                icon: AlertCircle,
                                color: "bg-red-50 text-red-600",
                            },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="text-sm text-slate-500">
                                            {item.label}
                                        </p>
                                        <span className={`rounded-xl p-3 ${item.color}`}>
                                            <Icon size={20} />
                                        </span>
                                    </div>
                                    <p className="mt-3 text-2xl font-bold text-[#142435]">
                                        {item.value}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

                    <section className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-3">
                                <Wallet className="text-[#1f5c46]" size={20} />
                                <p className="text-sm text-slate-500">
                                    Total Payment Records
                                </p>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-[#142435]">
                                {payments.length}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-3">
                                <ReceiptText className="text-purple-600" size={20} />
                                <p className="text-sm text-slate-500">
                                    Refunded Payments
                                </p>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-[#142435]">
                                {refundedPayments.length}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-3">
                                <CreditCard className="text-blue-600" size={20} />
                                <p className="text-sm text-slate-500">
                                    Transactions Recorded
                                </p>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-[#142435]">
                                {transactionCount}
                            </p>
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h3 className="font-bold text-[#142435]">
                                    Payment Records
                                </h3>
                                <p className="mt-1 text-xs text-slate-400">
                                    View payment details and transaction history.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <div className="relative w-full sm:w-64">
                                    <Search
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search payment or order..."
                                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#1f5c46]"
                                    />
                                </div>

                                <select
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                    className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#1f5c46]"
                                >
                                    <option value="all">All statuses</option>
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid</option>
                                    <option value="failed">Failed</option>
                                    <option value="refunded">Refunded</option>
                                </select>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="flex min-h-64 items-center justify-center">
                                <LoaderCircle
                                    className="animate-spin text-[#1f5c46]"
                                    size={32}
                                />
                            </div>
                        ) : isError ? (
                            <div className="py-16 text-center">
                                <AlertCircle
                                    size={36}
                                    className="mx-auto mb-3 text-red-400"
                                />
                                <p className="font-semibold text-[#142435]">
                                    Unable to load payments
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Check your connection and try again.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    className="mt-4 rounded-xl bg-[#1f5c46] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#174b39]"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : filteredPayments.length === 0 ? (
                            <div className="py-16 text-center">
                                <CreditCard
                                    size={36}
                                    className="mx-auto mb-3 text-slate-300"
                                />
                                <p className="font-semibold text-[#142435]">
                                    No payments found
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    {payments.length === 0
                                        ? "Payment records will appear here when available."
                                        : "Try changing your search or status filter."}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px] text-left">
                                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">Payment</th>
                                            <th className="px-5 py-4">Order</th>
                                            <th className="px-5 py-4">Amount</th>
                                            <th className="px-5 py-4">Method</th>
                                            <th className="px-5 py-4">Transactions</th>
                                            <th className="px-5 py-4">Date</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4 text-right">Details</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredPayments.map((payment) => (
                                            <tr
                                                key={payment.id}
                                                className="transition hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-bold text-[#142435]">
                                                        PAY-{payment.id}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Updated {formatDate(payment.updated_at)}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="font-semibold text-[#1f5c46]">
                                                        #{payment.order}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-sm font-bold text-[#142435]">
                                                    {formatMoney(payment.amount)}
                                                </td>

                                                <td className="px-5 py-4 text-sm capitalize text-slate-600">
                                                    {(payment.method || "").replaceAll("_", " ")}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {payment.transactions?.length || 0}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {formatDate(payment.created_at)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(payment.status)}`}
                                                    >
                                                        {payment.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end">
                                                        <button
                                                            type="button"
                                                            title="View payment details"
                                                            onClick={() => setSelectedPayment(payment)}
                                                            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {!isLoading &&
                            !isError &&
                            filteredPayments.length > 0 && (
                                <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                                    Showing {filteredPayments.length} of {payments.length} payment records
                                </div>
                            )}
                    </section>

                    <footer className="py-6 text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} ELYORA. Admin Dashboard.
                    </footer>
                </div>
            </main>

            {selectedPayment && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#142435]/60 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedPayment(null)}
                >
                    <div
                        className="my-6 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#1f5c46]">
                                    Payment Details
                                </p>
                                <h2 className="mt-1 text-lg font-bold text-[#142435]">
                                    PAY-{selectedPayment.id}
                                </h2>
                            </div>

                            <button
                                type="button"
                                aria-label="Close payment details"
                                onClick={() => setSelectedPayment(null)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="max-h-[75vh] space-y-6 overflow-y-auto p-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Payment Amount</p>
                                    <p className="mt-2 text-xl font-bold text-[#142435]">
                                        {formatMoney(selectedPayment.amount)}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Order ID</p>
                                    <p className="mt-2 text-xl font-bold text-[#142435]">
                                        #{selectedPayment.order}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Payment Method</p>
                                    <p className="mt-2 font-semibold capitalize text-[#142435]">
                                        {(selectedPayment.method || "").replaceAll("_", " ")}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Payment Status</p>
                                    <span
                                        className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(selectedPayment.status)}`}
                                    >
                                        {selectedPayment.status}
                                    </span>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Created At</p>
                                    <p className="mt-2 text-sm font-semibold text-[#142435]">
                                        {formatDate(selectedPayment.created_at)}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Last Updated</p>
                                    <p className="mt-2 text-sm font-semibold text-[#142435]">
                                        {formatDate(selectedPayment.updated_at)}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-[#142435]">
                                            Transaction History
                                        </h3>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Gateway transaction records for this payment.
                                        </p>
                                    </div>

                                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#1f5c46]">
                                        {selectedPayment.transactions?.length || 0} records
                                    </span>
                                </div>

                                {!selectedPayment.transactions?.length ? (
                                    <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                                        <ReceiptText
                                            size={30}
                                            className="mx-auto mb-2 text-slate-300"
                                        />
                                        <p className="text-sm font-medium text-slate-500">
                                            No transaction records available.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {selectedPayment.transactions.map((transaction) => (
                                            <div
                                                key={transaction.id}
                                                className="rounded-xl border border-slate-200 p-4"
                                            >
                                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                    <div>
                                                        <p className="font-semibold text-[#142435]">
                                                            Transaction #{transaction.id}
                                                        </p>
                                                        <p className="mt-1 text-xs capitalize text-slate-500">
                                                            Gateway: {transaction.gateway || "Not specified"}
                                                        </p>
                                                    </div>

                                                    <div className="sm:text-right">
                                                        <p className="font-bold text-[#142435]">
                                                            {formatMoney(transaction.amount)}
                                                        </p>
                                                        <span
                                                            className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(transaction.status)}`}
                                                        >
                                                            {transaction.status}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-4 grid gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 sm:grid-cols-2">
                                                    <p>
                                                        Reference:{" "}
                                                        <span className="break-all font-medium text-slate-700">
                                                            {transaction.gateway_reference || "—"}
                                                        </span>
                                                    </p>
                                                    <p>
                                                        Date:{" "}
                                                        <span className="font-medium text-slate-700">
                                                            {formatDate(transaction.created_at)}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end border-t border-slate-100 px-6 py-4">
                            <button
                                type="button"
                                onClick={() => setSelectedPayment(null)}
                                className="rounded-xl bg-[#1f5c46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#174b39]"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PaymentManagement;
