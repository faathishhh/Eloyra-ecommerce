
import { useMemo, useState } from "react";
import {
    Search,
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    LoaderCircle,
    Folder,
    CheckCircle2,
    XCircle,
    CalendarDays,
    FolderTree,
    X,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    useAdminCategories,
    useSaveAdminCategory,
    useDeleteAdminCategory,
} from "../../service/admin/categories/useCategories";

import type {
    Category,
    CategoryForm,
} from "../../service/admin/categories/types";

const emptyForm: CategoryForm = {
    name: "",
    slug: "",
    description: "",
    is_active: true,
};

const makeSlug = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const formatDate = (value: string) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export default function CategoriesManagement() {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] =
        useState<Category | null>(null);
    const [form, setForm] = useState<CategoryForm>(emptyForm);

    const {
        data: categories = [],
        isPending,
        isError,
        refetch,
        isFetching,
    } = useAdminCategories();

    const saveMutation = useSaveAdminCategory();
    const deleteMutation = useDeleteAdminCategory();

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const matchesSearch =
                category.name.toLowerCase().includes(search.toLowerCase()) ||
                category.slug.toLowerCase().includes(search.toLowerCase()) ||
                (category.description || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && category.is_active) ||
                (statusFilter === "inactive" && !category.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [categories, search, statusFilter]);

    const activeCount = categories.filter(
        (category) => category.is_active,
    ).length;

    const inactiveCount = categories.length - activeCount;

    function closeModal() {
        setModalOpen(false);
        setEditingCategory(null);
        setForm(emptyForm);
    }

    function openCreateModal() {
        setEditingCategory(null);
        setForm(emptyForm);
        setModalOpen(true);
    }

    function openEditModal(category: Category) {
        setEditingCategory(category);
        setForm({
            name: category.name,
            slug: category.slug,
            description: category.description || "",
            is_active: category.is_active,
        });
        setModalOpen(true);
    }

    function handleNameChange(value: string) {
        setForm((previous) => ({
            ...previous,
            name: value,
            slug:
                !editingCategory || previous.slug === makeSlug(previous.name)
                    ? makeSlug(value)
                    : previous.slug,
        }));
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!form.name.trim() || !form.slug.trim()) {
            toast.error("Category name and slug are required");
            return;
        }

        saveMutation.mutate(
            {
                id: editingCategory?.id ?? null,
                payload: {
                    name: form.name.trim(),
                    slug: form.slug.trim(),
                    description: form.description.trim(),
                    is_active: form.is_active,
                },
            },
            {
                onSuccess: () => {
                    toast.success(
                        editingCategory
                            ? "Category updated successfully"
                            : "Category created successfully",
                    );
                    closeModal();
                },
                onError: (error: unknown) => {
                    const err = error as {
                        response?: {
                            data?: Record<string, unknown>;
                        };
                    };

                    const data = err.response?.data;

                    if (data && typeof data === "object") {
                        const firstError = Object.values(data)[0];

                        if (Array.isArray(firstError)) {
                            toast.error(String(firstError[0]));
                            return;
                        }

                        if (typeof firstError === "string") {
                            toast.error(firstError);
                            return;
                        }
                    }

                    toast.error(
                        "Unable to save category. Please try again.",
                    );
                },
            },
        );
    }

    function handleDelete(category: Category) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${category.name}"?`,
        );

        if (confirmed) {
            deleteMutation.mutate(category.id, {
                onSuccess: () => {
                    toast.success("Category deleted successfully");
                },
                onError: () => {
                    toast.error("Unable to delete category");
                },
            });
        }
    }

    return (
        <div className="min-h-screen bg-[#F4F7FA] text-[#142435]">
            <main className="min-h-screen">
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white/90 px-4 backdrop-blur-xl sm:px-7">
                    <div>
                        <h2 className="text-lg font-bold sm:text-xl">
                            Categories
                        </h2>
                        <p className="hidden text-xs text-gray-400 sm:block">
                            Organize your store product categories
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="flex items-center gap-2 rounded-xl bg-[#142435] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#1f5c46]"
                    >
                        <Plus size={17} />
                        <span className="hidden sm:inline">Add Category</span>
                        <span className="sm:hidden">Add</span>
                    </button>
                </header>

                <div className="space-y-6 p-4 sm:p-7">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1f9e89]">
                                Store Management
                            </p>
                            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                                Product Categories
                            </h1>
                            <p className="mt-1 text-sm text-gray-500">
                                Create, edit and manage the categories in your store.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:border-[#35D1BB] hover:text-[#1f5c46]"
                        >
                            <RefreshCw
                                size={16}
                                className={isFetching ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Total Categories
                                    </p>
                                    <h3 className="mt-2 text-3xl font-bold">
                                        {categories.length}
                                    </h3>
                                </div>
                                <div className="rounded-xl bg-[#35D1BB]/15 p-3 text-[#1f9e89]">
                                    <Folder size={23} />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Active Categories
                                    </p>
                                    <h3 className="mt-2 text-3xl font-bold text-emerald-600">
                                        {activeCount}
                                    </h3>
                                </div>
                                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                                    <CheckCircle2 size={23} />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Inactive Categories
                                    </p>
                                    <h3 className="mt-2 text-3xl font-bold text-orange-500">
                                        {inactiveCount}
                                    </h3>
                                </div>
                                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                                    <XCircle size={23} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                        <div className="flex flex-col gap-3 md:flex-row">
                            <div className="relative flex-1">
                                <Search
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search by category name, slug or description..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#35D1BB] focus:bg-white focus:ring-2 focus:ring-[#35D1BB]/10"
                                />
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#35D1BB]"
                            >
                                <option value="all">All Categories</option>
                                <option value="active">Active Only</option>
                                <option value="inactive">Inactive Only</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
                            <div>
                                <h3 className="font-bold">All Categories</h3>
                                <p className="mt-1 text-xs text-gray-400">
                                    {filteredCategories.length} categories found
                                </p>
                            </div>

                            <span className="rounded-lg bg-[#35D1BB]/10 px-3 py-1.5 text-xs font-semibold text-[#168675]">
                                Category List
                            </span>
                        </div>

                        {isPending ? (
                            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-500">
                                <LoaderCircle className="animate-spin text-[#168675]" />
                                Loading categories...
                            </div>
                        ) : isError ? (
                            <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                                <XCircle size={35} className="text-red-400" />
                                <p className="font-semibold">
                                    Unable to load categories
                                </p>
                                <p className="text-sm text-gray-400">
                                    Check your connection and try again.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    className="rounded-xl bg-[#142435] px-4 py-2 text-sm font-semibold text-white"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : filteredCategories.length === 0 ? (
                            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                                <div className="rounded-2xl bg-gray-100 p-4 text-gray-400">
                                    <FolderTree size={30} />
                                </div>
                                <h3 className="mt-4 font-bold">
                                    No categories found
                                </h3>
                                <p className="mt-1 text-sm text-gray-400">
                                    Try another search or create a new category.
                                </p>
                                <button
                                    type="button"
                                    onClick={openCreateModal}
                                    className="mt-4 flex items-center gap-2 rounded-xl bg-[#142435] px-4 py-2.5 text-sm font-semibold text-white"
                                >
                                    <Plus size={16} />
                                    Add Category
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-400">
                                            <tr>
                                                <th className="px-6 py-4 font-semibold">Category</th>
                                                <th className="px-6 py-4 font-semibold">Slug</th>
                                                <th className="px-6 py-4 font-semibold">Created</th>
                                                <th className="px-6 py-4 font-semibold">Status</th>
                                                <th className="px-6 py-4 text-right font-semibold">Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">
                                            {filteredCategories.map((category) => (
                                                <tr
                                                    key={category.id}
                                                    className="transition hover:bg-gray-50/80"
                                                >
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#35D1BB]/10 text-[#168675]">
                                                                <Folder size={19} />
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-[#142435]">
                                                                    {category.name}
                                                                </p>
                                                                <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                                                                    {category.description || "No description"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-5">
                                                        <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 font-mono text-xs text-gray-600">
                                                            {category.slug}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-5 text-sm text-gray-500">
                                                        <span className="flex items-center gap-2">
                                                            <CalendarDays size={15} className="text-gray-400" />
                                                            {formatDate(category.created_at)}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-5">
                                                        {category.is_active ? (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                                Active
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-500">
                                                                <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                                                                Inactive
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="px-6 py-5">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditModal(category)}
                                                                title="Edit category"
                                                                className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-[#35D1BB] hover:bg-[#35D1BB]/10 hover:text-[#168675]"
                                                            >
                                                                <Pencil size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(category)}
                                                                disabled={deleteMutation.isPending}
                                                                title="Delete category"
                                                                className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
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

                                <div className="divide-y divide-gray-100 md:hidden">
                                    {filteredCategories.map((category) => (
                                        <div key={category.id} className="p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="rounded-xl bg-[#35D1BB]/10 p-3 text-[#168675]">
                                                        <Folder size={20} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold">
                                                            {category.name}
                                                        </p>
                                                        <p className="mt-1 truncate font-mono text-xs text-gray-400">
                                                            {category.slug}
                                                        </p>
                                                    </div>
                                                </div>

                                                {category.is_active ? (
                                                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">
                                                        Inactive
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-3 text-sm text-gray-500">
                                                {category.description || "No description"}
                                            </p>

                                            <div className="mt-4 flex items-center justify-between">
                                                <span className="text-xs text-gray-400">
                                                    Created {formatDate(category.created_at)}
                                                </span>

                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(category)}
                                                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-[#35D1BB]/10 hover:text-[#168675]"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(category)}
                                                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </main>

            {modalOpen && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#142435]/60 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div className="my-auto w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
                        <div className="relative overflow-hidden bg-[#142435] px-6 py-6 text-white">
                            <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[#35D1BB]/15" />

                            <div className="relative flex items-start justify-between">
                                <div>
                                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D1BB]/20 text-[#35D1BB]">
                                        <FolderTree size={22} />
                                    </div>

                                    <h2 className="text-xl font-bold">
                                        {editingCategory ? "Edit Category" : "Create Category"}
                                    </h2>

                                    <p className="mt-1 text-sm text-white/60">
                                        {editingCategory
                                            ? "Update your category information"
                                            : "Add a new category to your store"}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl bg-white/10 p-2 text-white/70 transition hover:bg-white/20 hover:text-white"
                                >
                                    <X size={19} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#142435]">
                                    Category Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    required
                                    maxLength={100}
                                    value={form.name}
                                    onChange={(event) => handleNameChange(event.target.value)}
                                    placeholder="e.g. Men's Clothing"
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#35D1BB] focus:bg-white focus:ring-2 focus:ring-[#35D1BB]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#142435]">
                                    URL Slug <span className="text-red-500">*</span>
                                </label>
                                <input
                                    required
                                    maxLength={120}
                                    value={form.slug}
                                    onChange={(event) =>
                                        setForm((previous) => ({
                                            ...previous,
                                            slug: makeSlug(event.target.value),
                                        }))
                                    }
                                    placeholder="mens-clothing"
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 font-mono text-sm outline-none transition focus:border-[#35D1BB] focus:bg-white focus:ring-2 focus:ring-[#35D1BB]/10"
                                />
                                <p className="mt-1.5 text-xs text-gray-400">
                                    Automatically generated from the category name. You can edit it.
                                </p>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#142435]">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm((previous) => ({
                                            ...previous,
                                            description: event.target.value,
                                        }))
                                    }
                                    placeholder="Write a short description about this category..."
                                    className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#35D1BB] focus:bg-white focus:ring-2 focus:ring-[#35D1BB]/10"
                                />
                            </div>

                            <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 p-4">
                                <div>
                                    <p className="text-sm font-semibold text-[#142435]">
                                        Category Status
                                    </p>
                                    <p className="mt-1 text-xs text-gray-400">
                                        Inactive categories are hidden from customers.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={form.is_active}
                                    onClick={() =>
                                        setForm((previous) => ({
                                            ...previous,
                                            is_active: !previous.is_active,
                                        }))
                                    }
                                    className={`relative h-6 w-11 rounded-full transition ${form.is_active ? "bg-[#168675]" : "bg-gray-300"
                                        }`}
                                >
                                    <span
                                        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${form.is_active ? "left-6" : "left-1"
                                            }`}
                                    />
                                </button>
                            </div>

                            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saveMutation.isPending}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-[#142435] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saveMutation.isPending ? (
                                        <LoaderCircle size={17} className="animate-spin" />
                                    ) : (
                                        <Plus size={17} />
                                    )}

                                    {saveMutation.isPending
                                        ? "Saving..."
                                        : editingCategory
                                            ? "Save Changes"
                                            : "Create Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
