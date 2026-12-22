import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  X,
  UserRound,
  LoaderCircle,
  Save,
  Home,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import API from "../../api/axios";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const emptyForm = {
  full_name: "",
  phone: "",
  address_line: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
};

// Zod validation
const addressSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required."),
  phone: z.string().trim().min(1, "Phone number is required."),
  address_line: z.string().trim().min(1, "Street address is required."),
  city: z.string().trim().min(1, "City is required."),
  state: z.string().trim().min(1, "State is required."),
  pincode: z.string().trim().min(1, "PIN code is required."),
  country: z.string().trim().min(1, "Country is required."),
});

// Fetch saved addresses
const fetchAddresses = async () => {
  const response = await API.get("addresses/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results || [];
};

function Profile() {
  const queryClient = useQueryClient();

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: emptyForm,
  });

  // TanStack Query: Fetch addresses
  const {
    data: addresses = [],
    isPending: loading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["profile-addresses"],
    queryFn: fetchAddresses,
    staleTime: 1000 * 60 * 5,
  });

  // Show address loading errors
  useEffect(() => {
    if (isError) {
      toast.error("Unable to load your addresses.");
    }
  }, [isError]);

  // Add or update address mutation
  const saveAddressMutation = useMutation({
    mutationFn: async ({ id, addressData }) => {
      if (id) {
        return API.patch(`addresses/${id}/`, addressData);
      }

      return API.post("addresses/", addressData);
    },

    onSuccess: async (_, variables) => {
      toast.success(
        variables.id
          ? "Address updated successfully!"
          : "Address added successfully!",
      );

      setShowForm(false);
      setEditingId(null);
      reset(emptyForm);

      await queryClient.invalidateQueries({
        queryKey: ["profile-addresses"],
      });
    },

    onError: (err) => {
      console.error("Address save error:", err);

      const data = err.response?.data;

      const fields = [
        "full_name",
        "phone",
        "address_line",
        "city",
        "state",
        "pincode",
        "country",
      ];

      let fieldErrorFound = false;

      if (data && typeof data === "object") {
        fields.forEach((field) => {
          if (data[field]) {
            setError(field, {
              type: "server",
              message: Array.isArray(data[field])
                ? data[field][0]
                : String(data[field]),
            });

            fieldErrorFound = true;
          }
        });
      }

      if (fieldErrorFound) {
        toast.error("Please check your address details.");
      } else {
        const firstError =
          data && typeof data === "object"
            ? Object.values(data).flat()[0]
            : null;

        toast.error(
          data?.detail ||
            (typeof firstError === "string" ? firstError : null) ||
            "Unable to save address. Please try again.",
        );
      }
    },
  });

  // Delete address mutation
  const deleteAddressMutation = useMutation({
    mutationFn: async (id) => {
      await API.delete(`addresses/${id}/`);
      return id;
    },

    onSuccess: async (deletedId) => {
      queryClient.setQueryData(["profile-addresses"], (oldAddresses = []) =>
        oldAddresses.filter((address) => address.id !== deletedId),
      );

      toast.success("Address deleted successfully!");

      await queryClient.invalidateQueries({
        queryKey: ["profile-addresses"],
      });
    },

    onError: (error) => {
      console.error("Delete address error:", error);

      toast.error(
        error.response?.data?.detail ||
          "Failed to delete address. Please try again.",
      );
    },
  });

  const saving = saveAddressMutation.isPending;
  const deletingId = deleteAddressMutation.variables;

  // Open add form
  const openAddForm = () => {
    setEditingId(null);
    reset(emptyForm);
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (address) => {
    setEditingId(address.id);

    reset({
      full_name: address.full_name || "",
      phone: address.phone || "",
      address_line: address.address_line || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      country: address.country || "India",
    });

    setShowForm(true);
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    reset(emptyForm);
  };

  // Add or update address
  const onSubmit = (formData) => {
    saveAddressMutation.mutate({
      id: editingId,
      addressData: formData,
    });
  };

  // Delete address
  const handleDelete = (id) => {
    deleteAddressMutation.mutate(id);
  };

  const addressFields = [
    {
      name: "full_name",
      label: "Full Name",
      placeholder: "Enter your full name",
    },
    {
      name: "phone",
      label: "Phone Number",
      placeholder: "Enter phone number",
    },
    {
      name: "city",
      label: "City",
      placeholder: "Enter city",
    },
    {
      name: "state",
      label: "State",
      placeholder: "Enter state",
    },
    {
      name: "pincode",
      label: "PIN Code",
      placeholder: "Enter PIN code",
    },
    {
      name: "country",
      label: "Country",
      placeholder: "Enter country",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4efe4]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="mb-9">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#1f5c46]">
            Your Account
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#10261f] sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your account and delivery addresses.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-[260px_1fr]">
          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-[#dfe5d6] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f4efe4] text-[#1f5c46]">
                <UserRound size={23} />
              </div>

              <div>
                <h2 className="font-semibold text-[#10261f]">My Account</h2>

                <p className="text-xs text-gray-400">ELYORA Customer</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#f4efe4] px-4 py-3 text-sm font-semibold text-[#10261f]">
              <MapPin size={18} />
              My Addresses
            </div>
          </aside>

          {/* Main Content */}
          <section className="min-w-0">
            {/* Address Heading */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#10261f]">
                  Saved Addresses
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage your delivery locations.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center gap-2 rounded-full bg-[#10261f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
              >
                <Plus size={17} />
                Add Address
              </button>
            </div>

            {/* Address Form */}
            {showForm && (
              <div className="mb-7 rounded-2xl border border-[#dfe5d6] bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#10261f]">
                      {editingId ? "Edit Address" : "Add New Address"}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Enter your complete delivery details.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {addressFields.map((field) => (
                      <div key={field.name}>
                        <Label
                          htmlFor={field.name}
                          className="mb-2 block text-sm font-semibold text-[#10261f]"
                        >
                          {field.label}
                        </Label>

                        <Input
                          id={field.name}
                          type="text"
                          placeholder={field.placeholder}
                          {...register(field.name)}
                          className="w-full rounded-xl border border-gray-200 bg-[#f4efe4] px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus-visible:border-[#1f5c46] focus-visible:ring-[#1f5c46]/10"
                        />

                        {errors[field.name] && (
                          <p className="mt-1.5 text-xs text-red-600">
                            {errors[field.name].message}
                          </p>
                        )}
                      </div>
                    ))}

                    {/* Street Address */}
                    <div className="sm:col-span-2">
                      <Label
                        htmlFor="address_line"
                        className="mb-2 block text-sm font-semibold text-[#10261f]"
                      >
                        House / Street Address
                      </Label>

                      <Textarea
                        id="address_line"
                        placeholder="House name, street, landmark..."
                        rows={3}
                        {...register("address_line")}
                        className="w-full resize-none rounded-xl border border-gray-200 bg-[#f4efe4] px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus-visible:border-[#1f5c46] focus-visible:ring-[#1f5c46]/10"
                      />

                      {errors.address_line && (
                        <p className="mt-1.5 text-xs text-red-600">
                          {errors.address_line.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Form Buttons */}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <LoaderCircle size={17} className="animate-spin" />
                      ) : (
                        <Save size={17} />
                      )}

                      {saving ? "Saving..." : "Save Address"}
                    </Button>

                    <button
                      type="button"
                      onClick={closeForm}
                      className="rounded-full border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Address List */}
            {loading ? (
              <div className="flex min-h-52 items-center justify-center rounded-2xl border border-gray-100 bg-white">
                <LoaderCircle
                  className="animate-spin text-[#1f5c46]"
                  size={30}
                />
              </div>
            ) : isError ? (
              <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center">
                <p className="text-sm text-gray-500">
                  Unable to load your addresses.
                </p>

                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-5 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                >
                  Try Again
                </button>
              </div>
            ) : addresses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#dfe5d6] bg-white px-6 py-14 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f4efe4] text-[#1f5c46]">
                  <Home size={28} />
                </div>

                <h3 className="text-lg font-bold text-[#10261f]">
                  No addresses saved yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                  Add your delivery address to make your future purchases
                  easier.
                </p>

                <button
                  type="button"
                  onClick={openAddForm}
                  className="mt-6 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46]"
                >
                  Add Your First Address
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {addresses.map((address) => (
                  <div
                    key={address.id}
                    className="rounded-2xl border border-[#dfe5d6] bg-white p-5 shadow-sm transition hover:border-[#b8d9cc] hover:shadow-md"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-[#f4efe4] p-2 text-[#1f5c46]">
                          <MapPin size={19} />
                        </div>

                        <span className="font-bold text-[#10261f]">
                          Delivery Address
                        </span>
                      </div>

                      <span className="rounded-full bg-[#f4efe4] px-3 py-1 text-xs font-semibold text-[#1f5c46]">
                        Saved
                      </span>
                    </div>

                    <h3 className="font-bold text-gray-800">
                      {address.full_name || "Name not provided"}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {address.address_line}
                      <br />
                      {address.city}, {address.state}
                      <br />
                      {address.pincode}
                      <br />
                      {address.country}
                    </p>

                    <p className="mt-3 text-sm text-gray-600">
                      Phone: {address.phone || "Not provided"}
                    </p>

                    {/* Edit and Delete */}
                    <div className="mt-5 flex gap-3 border-t border-gray-100 pt-4">
                      <button
                        type="button"
                        onClick={() => openEditForm(address)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f5c46] hover:text-[#10261f]"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={deleteAddressMutation.isPending}
                        onClick={() => handleDelete(address.id)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-700 disabled:opacity-50"
                      >
                        {deletingId === address.id ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}

                        {deletingId === address.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Profile;
