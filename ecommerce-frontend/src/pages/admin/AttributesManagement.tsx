
import { useMemo, useState } from "react";
import {
    Search,
    Plus,
    RefreshCw,
    Tags,
    Pencil,
    Trash2,
    LoaderCircle,
    Layers,
    Tag,
    ChevronDown,
    ChevronUp,
    AlertCircle,
    PackageCheck,
    X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import toast from "react-hot-toast";

import {
    useAdminAttributeProducts,
    useAdminProductAttributes,
    useAdminAttributeValues,
    useSaveAdminAttribute,
    useDeleteAdminAttribute,
    useSaveAdminAttributeValue,
    useDeleteAdminAttributeValue,
} from "../../service/admin/attributes/useAttributes";

import type {
    ProductAttribute,
    AttributeValue,
} from "../../service/admin/attributes/types";

const getErrorMessage = (error: unknown): string => {
    const err = error as {
        response?: {
            data?: {
                detail?: string;
                message?: string;
                [key: string]: unknown;
            };
        };
    };

    const data = err.response?.data;

    if (data?.detail) return data.detail;
    if (data?.message) return data.message;

    if (data) {
        const firstValue = Object.values(data).find(
            (value) => typeof value === "string" || Array.isArray(value),
        );

        if (Array.isArray(firstValue)) return String(firstValue[0]);
        if (typeof firstValue === "string") return firstValue;
    }

    return "Something went wrong. Please try again.";
};

export default function AttributesManagement() {
    const [search, setSearch] = useState("");
    const [selectedProduct, setSelectedProduct] = useState("all");
    const [expandedAttributes, setExpandedAttributes] = useState<number[]>([]);

    const [attributeModal, setAttributeModal] = useState(false);
    const [editingAttribute, setEditingAttribute] =
        useState<ProductAttribute | null>(null);

    const [attributeForm, setAttributeForm] = useState({
        product: "",
        name: "",
        value: "",
    });

    const [valueModal, setValueModal] = useState(false);
    const [editingValue, setEditingValue] = useState<AttributeValue | null>(
        null,
    );
    const [activeAttribute, setActiveAttribute] =
        useState<ProductAttribute | null>(null);
    const [valueInput, setValueInput] = useState("");

    const productsQuery = useAdminAttributeProducts();
    const attributesQuery = useAdminProductAttributes();
    const valuesQuery = useAdminAttributeValues();

    const saveAttributeMutation = useSaveAdminAttribute();
    const deleteAttributeMutation = useDeleteAdminAttribute();
    const saveValueMutation = useSaveAdminAttributeValue();
    const deleteValueMutation = useDeleteAdminAttributeValue();

    const products = productsQuery.data ?? [];
    const attributes = attributesQuery.data ?? [];
    const values = valuesQuery.data ?? [];

    const filteredAttributes = useMemo(() => {
        return attributes.filter((attribute) => {
            const product = products.find(
                (item) => item.id === attribute.product,
            );

            const matchesSearch =
                attribute.name.toLowerCase().includes(search.toLowerCase()) ||
                attribute.value.toLowerCase().includes(search.toLowerCase()) ||
                product?.name.toLowerCase().includes(search.toLowerCase());

            const matchesProduct =
                selectedProduct === "all" ||
                String(attribute.product) === selectedProduct;

            return matchesSearch && matchesProduct;
        });
    }, [attributes, products, search, selectedProduct]);

    const isLoading =
        productsQuery.isLoading ||
        attributesQuery.isLoading ||
        valuesQuery.isLoading;

    const hasError =
        productsQuery.isError ||
        attributesQuery.isError ||
        valuesQuery.isError;

    const isSaving =
        saveAttributeMutation.isPending ||
        saveValueMutation.isPending;

    const refreshData = () => {
        void Promise.all([
            productsQuery.refetch(),
            attributesQuery.refetch(),
            valuesQuery.refetch(),
        ]);
    };

    const openCreateAttribute = () => {
        setEditingAttribute(null);
        setAttributeForm({ product: "", name: "", value: "" });
        setAttributeModal(true);
    };

    const openEditAttribute = (attribute: ProductAttribute) => {
        setEditingAttribute(attribute);
        setAttributeForm({
            product: String(attribute.product),
            name: attribute.name,
            value: attribute.value,
        });
        setAttributeModal(true);
    };

    const openCreateValue = (attribute: ProductAttribute) => {
        setActiveAttribute(attribute);
        setEditingValue(null);
        setValueInput("");
        setValueModal(true);
    };

    const openEditValue = (
        attribute: ProductAttribute,
        value: AttributeValue,
    ) => {
        setActiveAttribute(attribute);
        setEditingValue(value);
        setValueInput(value.value);
        setValueModal(true);
    };

    const toggleExpanded = (id: number) => {
        setExpandedAttributes((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );
    };

    const handleSaveAttribute = () => {
        if (
            !attributeForm.product ||
            !attributeForm.name.trim() ||
            !attributeForm.value.trim()
        ) {
            toast.error("Please fill in all fields.");
            return;
        }

        saveAttributeMutation.mutate(
            {
                id: editingAttribute?.id ?? null,
                payload: {
                    product: Number(attributeForm.product),
                    name: attributeForm.name.trim(),
                    value: attributeForm.value.trim(),
                },
            },
            {
                onSuccess: () => {
                    toast.success(
                        editingAttribute
                            ? "Attribute updated successfully"
                            : "Attribute created successfully",
                    );

                    setAttributeModal(false);
                    setEditingAttribute(null);
                    setAttributeForm({
                        product: "",
                        name: "",
                        value: "",
                    });
                },
                onError: (error) => {
                    toast.error(getErrorMessage(error));
                },
            },
        );
    };

    const handleSaveValue = () => {
        if (!activeAttribute) {
            toast.error("Please select an attribute.");
            return;
        }

        if (!valueInput.trim()) {
            toast.error("Enter an attribute value.");
            return;
        }

        saveValueMutation.mutate(
            {
                id: editingValue?.id ?? null,
                payload: {
                    attribute: activeAttribute.id,
                    value: valueInput.trim(),
                },
            },
            {
                onSuccess: () => {
                    toast.success(
                        editingValue
                            ? "Attribute value updated"
                            : "Attribute value added",
                    );

                    setValueModal(false);
                    setValueInput("");
                    setEditingValue(null);
                    setActiveAttribute(null);
                },
                onError: (error) => {
                    toast.error(getErrorMessage(error));
                },
            },
        );
    };

    const handleDeleteAttribute = (attribute: ProductAttribute) => {
        if (
            window.confirm(
                `Delete "${attribute.name}"? Its associated selectable values will also be deleted.`,
            )
        ) {
            deleteAttributeMutation.mutate(attribute.id, {
                onSuccess: () => {
                    toast.success("Attribute deleted successfully");
                },
                onError: (error) => {
                    toast.error(getErrorMessage(error));
                },
            });
        }
    };

    const handleDeleteValue = (value: AttributeValue) => {
        if (window.confirm(`Delete "${value.value}"?`)) {
            deleteValueMutation.mutate(value.id, {
                onSuccess: () => {
                    toast.success("Attribute value deleted");
                },
                onError: (error) => {
                    toast.error(getErrorMessage(error));
                },
            });
        }
    };

    return (
        <div className="min-h-screen bg-[#F4F7FA] text-slate-800">
            <main className="min-h-screen">
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
                    <div>
                        <h1 className="text-lg font-bold text-[#142435] sm:text-xl">
                            Attributes Management
                        </h1>
                        <p className="hidden text-xs text-slate-500 sm:block">
                            Manage product attributes and their selectable values
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refreshData}
                        disabled={isLoading}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={isLoading ? "animate-spin" : ""}
                        />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                </header>

                <div className="space-y-6 p-4 sm:p-7 lg:p-9">
                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatCard
                            title="Total Attributes"
                            value={attributes.length}
                            icon={Tags}
                            description="Product characteristics"
                        />
                        <StatCard
                            title="Attribute Values"
                            value={values.length}
                            icon={Layers}
                            description="Available selectable values"
                        />
                        <StatCard
                            title="Products Covered"
                            value={
                                new Set(attributes.map((item) => item.product)).size
                            }
                            icon={PackageCheck}
                            description="Products with attributes"
                        />
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[#142435]">
                                    Product Attributes
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Create and manage characteristics such as color, size
                                    and material.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={openCreateAttribute}
                                className="flex items-center justify-center gap-2 rounded-xl bg-[#142435] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                            >
                                <Plus size={18} />
                                Add Attribute
                            </button>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                            <div className="relative">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search attributes or products..."
                                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#35D1BB] focus:ring-2 focus:ring-[#35D1BB]/20"
                                />
                            </div>

                            <select
                                value={selectedProduct}
                                onChange={(event) =>
                                    setSelectedProduct(event.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#35D1BB]"
                            >
                                <option value="all">All Products</option>
                                {products.map((product) => (
                                    <option key={product.id} value={String(product.id)}>
                                        {product.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </section>

                    {isLoading ? (
                        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
                            <LoaderCircle
                                size={32}
                                className="animate-spin text-[#1f5c46]"
                            />
                        </div>
                    ) : hasError ? (
                        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
                            <AlertCircle
                                size={35}
                                className="mx-auto text-red-500"
                            />
                            <h3 className="mt-3 font-bold text-slate-800">
                                Unable to load attributes
                            </h3>
                            <p className="mt-2 text-sm text-slate-500">
                                Check your API connection and try again.
                            </p>
                            <button
                                type="button"
                                onClick={refreshData}
                                className="mt-5 rounded-xl bg-[#142435] px-5 py-2.5 text-sm font-semibold text-white"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <section className="space-y-4">
                            {filteredAttributes.length === 0 ? (
                                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
                                    <Tags
                                        size={42}
                                        className="mx-auto text-slate-300"
                                    />
                                    <h3 className="mt-4 text-lg font-bold text-[#142435]">
                                        No attributes found
                                    </h3>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Add an attribute or change your search filters.
                                    </p>
                                </div>
                            ) : (
                                filteredAttributes.map((attribute) => {
                                    const product = products.find(
                                        (item) => item.id === attribute.product,
                                    );

                                    const attributeValues = values.filter(
                                        (item) => item.attribute === attribute.id,
                                    );

                                    const expanded = expandedAttributes.includes(
                                        attribute.id,
                                    );

                                    return (
                                        <article
                                            key={attribute.id}
                                            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                                        >
                                            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleExpanded(attribute.id)}
                                                    className="flex min-w-0 flex-1 items-center gap-4 text-left"
                                                >
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#35D1BB]/15 text-[#1f5c46]">
                                                        <Tags size={23} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="truncate font-bold text-[#142435]">
                                                            {attribute.name}
                                                        </h3>
                                                        <p className="mt-1 truncate text-sm text-slate-500">
                                                            {product?.name ?? `Product #${attribute.product}`}
                                                        </p>
                                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                                                Default: {attribute.value}
                                                            </span>
                                                            <span className="rounded-full bg-[#35D1BB]/10 px-3 py-1 text-xs font-semibold text-[#1f5c46]">
                                                                {attributeValues.length} values
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {expanded ? (
                                                        <ChevronUp
                                                            size={20}
                                                            className="shrink-0 text-slate-400"
                                                        />
                                                    ) : (
                                                        <ChevronDown
                                                            size={20}
                                                            className="shrink-0 text-slate-400"
                                                        />
                                                    )}
                                                </button>

                                                <div className="flex items-center gap-2 sm:justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={() => openCreateValue(attribute)}
                                                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#142435] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1f5c46] sm:flex-none"
                                                    >
                                                        <Plus size={15} />
                                                        Add Value
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => openEditAttribute(attribute)}
                                                        title="Edit attribute"
                                                        className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteAttribute(attribute)}
                                                        disabled={deleteAttributeMutation.isPending}
                                                        title="Delete attribute"
                                                        className="rounded-lg border border-red-100 p-2.5 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>

                                            {expanded && (
                                                <div className="border-t border-slate-100 bg-slate-50/70 p-5 sm:p-6">
                                                    <div className="mb-4 flex items-center justify-between">
                                                        <h4 className="text-sm font-bold text-[#142435]">
                                                            Selectable Values
                                                        </h4>
                                                        <span className="text-xs text-slate-500">
                                                            {attributeValues.length} total
                                                        </span>
                                                    </div>

                                                    {attributeValues.length === 0 ? (
                                                        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500">
                                                            No additional values added yet.
                                                        </p>
                                                    ) : (
                                                        <div className="flex flex-wrap gap-3">
                                                            {attributeValues.map((value) => (
                                                                <div
                                                                    key={value.id}
                                                                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                                                                >
                                                                    <span className="text-sm font-medium text-slate-700">
                                                                        {value.value}
                                                                    </span>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            openEditValue(attribute, value)
                                                                        }
                                                                        title="Edit value"
                                                                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#1f5c46]"
                                                                    >
                                                                        <Pencil size={13} />
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDeleteValue(value)}
                                                                        disabled={deleteValueMutation.isPending}
                                                                        title="Delete value"
                                                                        className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
                                                                    >
                                                                        <Trash2 size={13} />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </article>
                                    );
                                })
                            )}
                        </section>
                    )}

                    <p className="text-center text-xs text-slate-400">
                        Showing {filteredAttributes.length} of {attributes.length} attributes
                    </p>
                </div>
            </main>

            {attributeModal && (
                <Modal
                    title={editingAttribute ? "Edit Attribute" : "Create Attribute"}
                    onClose={() => setAttributeModal(false)}
                >
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            handleSaveAttribute();
                        }}
                        className="space-y-5"
                    >
                        <FormField label="Select Product">
                            <select
                                required
                                value={attributeForm.product}
                                onChange={(event) =>
                                    setAttributeForm((current) => ({
                                        ...current,
                                        product: event.target.value,
                                    }))
                                }
                                className="form-input"
                            >
                                <option value="">Choose a product</option>
                                {products.map((product) => (
                                    <option key={product.id} value={String(product.id)}>
                                        {product.name}
                                    </option>
                                ))}
                            </select>
                        </FormField>

                        <FormField label="Attribute Name">
                            <input
                                required
                                maxLength={100}
                                value={attributeForm.name}
                                onChange={(event) =>
                                    setAttributeForm((current) => ({
                                        ...current,
                                        name: event.target.value,
                                    }))
                                }
                                placeholder="Example: Color, Size, Material"
                                className="form-input"
                            />
                        </FormField>

                        <FormField label="Default Attribute Value">
                            <input
                                required
                                maxLength={255}
                                value={attributeForm.value}
                                onChange={(event) =>
                                    setAttributeForm((current) => ({
                                        ...current,
                                        value: event.target.value,
                                    }))
                                }
                                placeholder="Example: Blue, Medium, Cotton"
                                className="form-input"
                            />
                        </FormField>

                        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setAttributeModal(false)}
                                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#142435] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1f5c46] disabled:opacity-60"
                            >
                                {isSaving && (
                                    <LoaderCircle size={16} className="animate-spin" />
                                )}
                                {editingAttribute ? "Save Changes" : "Create Attribute"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {valueModal && activeAttribute && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-[#142435]/60 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setValueModal(false);
                    }}
                >
                    <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl">
                        <div className="relative overflow-hidden bg-[#142435] px-6 py-6 text-white">
                            <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[#35D1BB]/15" />
                            <div className="relative flex items-start justify-between">
                                <div>
                                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D1BB]/20 text-[#35D1BB]">
                                        <Tags size={22} />
                                    </div>
                                    <h2 className="text-xl font-bold">
                                        {editingValue ? "Edit Value" : "Add New Value"}
                                    </h2>
                                    <p className="mt-1 text-sm text-white/60">
                                        Manage selectable product options
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setValueModal(false)}
                                    className="rounded-xl bg-white/10 p-2 text-white/70 transition hover:bg-white/20 hover:text-white"
                                >
                                    <X size={19} />
                                </button>
                            </div>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                handleSaveValue();
                            }}
                            className="space-y-6 p-6"
                        >
                            <div className="rounded-2xl border border-[#35D1BB]/30 bg-[#35D1BB]/5 p-4">
                                <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#1f5c46]/70">
                                    Selected Attribute
                                </p>

                                <div className="mt-3 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D1BB]/15 text-[#1f5c46]">
                                        <Tag size={20} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate font-bold text-[#142435]">
                                            {activeAttribute.name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Default value: {activeAttribute.value}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="attribute-value-input"
                                    className="mb-2 block text-sm font-bold text-[#142435]"
                                >
                                    Attribute Value
                                </label>

                                <input
                                    id="attribute-value-input"
                                    required
                                    maxLength={255}
                                    autoFocus
                                    value={valueInput}
                                    onChange={(event) => setValueInput(event.target.value)}
                                    placeholder="e.g. Red, Blue, Green, Small..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-[#142435] outline-none transition placeholder:text-slate-400 focus:border-[#35D1BB] focus:bg-white focus:ring-4 focus:ring-[#35D1BB]/10"
                                />

                                <p className="mt-2 text-xs text-slate-400">
                                    Add one value at a time. You can add more values later.
                                </p>
                            </div>

                            <div className="flex gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    onClick={() => setValueModal(false)}
                                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSaving || !valueInput.trim()}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#142435] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#142435]/10 transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSaving ? (
                                        <LoaderCircle size={17} className="animate-spin" />
                                    ) : (
                                        <Plus size={17} />
                                    )}
                                    {editingValue ? "Save Changes" : "Add Value"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({
    title,
    value,
    icon: Icon,
    description,
}: {
    title: string;
    value: number;
    icon: LucideIcon;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <p className="mt-3 text-3xl font-bold text-[#142435]">{value}</p>
                    <p className="mt-2 text-xs text-slate-400">{description}</p>
                </div>
                <div className="rounded-xl bg-[#35D1BB]/15 p-3 text-[#1f5c46]">
                    <Icon size={23} />
                </div>
            </div>
        </div>
    );
}

function Modal({
    title,
    onClose,
    children,
}: {
    title: string;
    onClose: () => void;
    children: React.ReactNode;
}) {
    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#142435]">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={20} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

function FormField({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-700">{label}</span>
            {children}
        </label>
    );
}
