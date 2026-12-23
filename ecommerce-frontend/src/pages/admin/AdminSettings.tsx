
import { useEffect, useState } from "react";
import type { ChangeEvent, ComponentType } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Truck,
  Bell,
  Menu,
  X,
  User,
  Store,
  Globe,
  ShieldCheck,
  LockKeyhole,
  Mail,
  Phone,
  MapPin,
  Camera,
  Save,
  Check,
  Eye,
  EyeOff,
  ChevronRight,
  ArrowUpRight,
  Clock,
  Languages,
  CreditCard,
  Smartphone,
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import toast from "react-hot-toast";

// =====================================
// TYPES
// =====================================

type IconType = ComponentType<LucideProps>;

interface Profile {
  name: string;
  email: string;
  phone: string;
  role: string;
}

interface StoreInformation {
  name: string;
  email: string;
  phone: string;
  address: string;
  description: string;
}

interface Preferences {
  currency: string;
  timezone: string;
  language: string;
}

interface Notifications {
  newOrders: boolean;
  orderUpdates: boolean;
  newCustomers: boolean;
  lowStock: boolean;
  outOfStock: boolean;
  promotionalUpdates: boolean;
}

interface Passwords {
  current: string;
  newPassword: string;
  confirm: string;
}

interface SavedSettings {
  profile?: Profile;
  store?: StoreInformation;
  preferences?: Preferences;
  notifications?: Notifications;
  twoFactor?: boolean;
  profileImagePreview?: string;
}

interface NavigationItem {
  name: string;
  path: string;
  icon: IconType;
}

interface TabItem {
  name: string;
  icon: IconType;
  description: string;
}

interface ToggleProps {
  checked: boolean;
  onChange: () => void;
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  placeholder?: string;
  type?: string;
  icon?: IconType;
  multiline?: boolean;
  rows?: number;
}

// =====================================
// NAVIGATION
// =====================================

const navigation: NavigationItem[] = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Shipments", path: "/admin/shipments", icon: Truck },
];

// =====================================
// INITIAL DATA
// =====================================

const initialProfile: Profile = {
  name: "Administrator",
  email: "admin@elyora.com",
  phone: "+91 98765 43210",
  role: "Store Administrator",
};

const initialStore: StoreInformation = {
  name: "ELYORA",
  email: "support@elyora.com",
  phone: "+91 98765 43210",
  address: "Malappuram, Kerala, India",
  description:
    "Discover timeless style and carefully selected collections with ELYORA.",
};

const initialPreferences: Preferences = {
  currency: "INR",
  timezone: "Asia/Kolkata",
  language: "English",
};

const initialNotifications: Notifications = {
  newOrders: true,
  orderUpdates: true,
  newCustomers: true,
  lowStock: true,
  outOfStock: true,
  promotionalUpdates: false,
};

const STORAGE_KEY = "elyora_admin_settings_preview";

// =====================================
// LOCAL STORAGE
// =====================================

const readSavedSettings = (): SavedSettings | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return null;

    return JSON.parse(saved) as SavedSettings;
  } catch {
    return null;
  }
};

// =====================================
// COMPONENT
// =====================================

function AdminSettings() {
  const savedSettings = readSavedSettings();

  const [activeTab, setActiveTab] = useState("Profile");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [profile, setProfile] = useState<Profile>(
    savedSettings?.profile || initialProfile,
  );

  const [store, setStore] = useState<StoreInformation>(
    savedSettings?.store || initialStore,
  );

  const [preferences, setPreferences] = useState<Preferences>(
    savedSettings?.preferences || initialPreferences,
  );

  const [notifications, setNotifications] = useState<Notifications>(
    savedSettings?.notifications || initialNotifications,
  );

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const [twoFactor, setTwoFactor] = useState(
    savedSettings?.twoFactor || false,
  );

  const [passwords, setPasswords] = useState<Passwords>({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [profileImagePreview, setProfileImagePreview] = useState<string>(
    savedSettings?.profileImagePreview || "",
  );

  // =====================================
  // CLEANUP IMAGE PREVIEW
  // =====================================

  useEffect(() => {
    return () => {
      if (profileImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(profileImagePreview);
      }
    };
  }, [profileImagePreview]);

  // =====================================
  // TABS
  // =====================================

  const tabs: TabItem[] = [
    {
      name: "Profile",
      icon: User,
      description: "Your personal information",
    },
    {
      name: "Store Information",
      icon: Store,
      description: "Manage store details",
    },
    {
      name: "Preferences",
      icon: Globe,
      description: "Language and regional settings",
    },
    {
      name: "Notifications",
      icon: Bell,
      description: "Manage notification preferences",
    },
    {
      name: "Security",
      icon: ShieldCheck,
      description: "Password and account security",
    },
  ];

  // =====================================
  // UPDATE HANDLERS
  // =====================================

  const updateProfile = <K extends keyof Profile>(
    key: K,
    value: Profile[K],
  ) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const updateStore = <K extends keyof StoreInformation>(
    key: K,
    value: StoreInformation[K],
  ) => {
    setStore((prev) => ({ ...prev, [key]: value }));
  };

  const updatePreference = <K extends keyof Preferences>(
    key: K,
    value: Preferences[K],
  ) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
  };

  const updateNotification = (key: keyof Notifications) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // =====================================
  // IMAGE UPLOAD
  // =====================================

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size should be below 2 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfileImagePreview(reader.result);
        toast.success("Profile image preview updated.");
      }
    };

    reader.onerror = () => {
      toast.error("Unable to preview this image.");
    };

    reader.readAsDataURL(file);
  };

  // =====================================
  // SAVE SETTINGS
  // =====================================

  const saveChanges = () => {
    if (activeTab === "Profile") {
      if (!profile.name.trim() || !profile.email.trim()) {
        toast.error("Please enter your name and email.");
        return;
      }

      if (!/^\S+@\S+\.\S+$/.test(profile.email)) {
        toast.error("Please enter a valid email address.");
        return;
      }
    }

    if (activeTab === "Store Information") {
      if (!store.name.trim() || !store.email.trim()) {
        toast.error("Please enter your store name and email.");
        return;
      }

      if (!/^\S+@\S+\.\S+$/.test(store.email)) {
        toast.error("Please enter a valid store email address.");
        return;
      }
    }

    if (activeTab === "Security") {
      const hasPasswordInput = Object.values(passwords).some(Boolean);

      if (hasPasswordInput) {
        if (
          !passwords.current ||
          !passwords.newPassword ||
          !passwords.confirm
        ) {
          toast.error("Please complete all password fields.");
          return;
        }

        if (passwords.newPassword.length < 8) {
          toast.error("New password must contain at least 8 characters.");
          return;
        }

        if (passwords.newPassword !== passwords.confirm) {
          toast.error("New passwords do not match.");
          return;
        }

        toast.error("Password updates are not connected to the backend yet.");
        return;
      }
    }

    try {
      const settingsToSave: SavedSettings = {
        profile,
        store,
        preferences,
        notifications,
        twoFactor,
        profileImagePreview,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(settingsToSave));

      toast.success(`${activeTab} preview settings saved.`);
    } catch (error) {
      console.error("Settings save error:", error);
      toast.error("Unable to save settings in this browser.");
    }
  };

  // =====================================
  // REUSABLE TOGGLE
  // =====================================

  const Toggle = ({ checked, onChange }: ToggleProps) => (
    <button
      type="button"
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-[#1f5c46]" : "bg-slate-300"
      }`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );

  // =====================================
  // REUSABLE FIELD
  // =====================================

  const Field = ({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
    icon: Icon,
    multiline = false,
    rows = 3,
  }: FieldProps) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-600">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon size={17} className="absolute left-3 top-3.5 text-slate-400" />
        )}

        {multiline ? (
          <textarea
            rows={rows}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={`w-full rounded-xl border border-slate-200 bg-white py-3 text-sm outline-none transition focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10 ${
              Icon ? "pl-10 pr-4" : "px-4"
            }`}
          />
        )}
      </div>
    </div>
  );

  // =====================================
  // SIDEBAR
  // =====================================

  const SidebarContent = () => (
    <>
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-7">
        <Link
          to="/admin"
          className="text-2xl font-semibold tracking-[0.2em] text-[#f4efe4]"
        >
          ELYORA
        </Link>

        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="text-white lg:hidden"
        >
          <X size={21} />
        </button>
      </div>

      <div className="px-5 py-7">
        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Main Menu
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/admin"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#1f5c46] text-white shadow-lg shadow-black/10"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon size={18} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-5">
        <Link
          to="/"
          className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          Visit Store <ArrowUpRight size={16} />
        </Link>

        <div className="mt-5 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d7e9df] font-semibold text-[#174632]">
            A
          </div>

          <div>
            <p className="text-sm font-medium text-white">Administrator</p>
            <p className="text-xs text-slate-400">Store Admin</p>
          </div>
        </div>
      </div>
    </>
  );

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-800">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#142435] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </aside>

      <main className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-400">Admin / Configuration</p>
              <h1 className="text-lg font-semibold text-[#142435] sm:text-xl">
                Admin Settings
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 sm:block">
              Preview settings
            </span>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d7e9df] font-semibold text-[#174632]">
              A
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold text-[#142435]">
              Settings & Configuration
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your account, store preferences and security.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[270px_minmax(0,1fr)]">
            {/* SETTINGS NAVIGATION */}

            <aside className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <p className="px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Settings Menu
              </p>

              <div className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.name;

                  return (
                    <button
                      type="button"
                      key={tab.name}
                      onClick={() => setActiveTab(tab.name)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                        active
                          ? "bg-[#eaf4ee] text-[#1f5c46]"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon size={19} />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{tab.name}</p>
                        <p className="mt-0.5 text-[10px] opacity-70">
                          {tab.description}
                        </p>
                      </div>

                      <ChevronRight size={15} />
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* SETTINGS CONTENT */}

            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-7 sm:py-6">
                <div>
                  <h3 className="text-lg font-semibold text-[#142435]">
                    {activeTab}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {tabs.find((tab) => tab.name === activeTab)?.description}
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#eaf4ee] px-3 py-1.5 text-xs font-medium text-[#1f5c46]">
                  <Check size={13} />
                  Preview mode
                </span>
              </div>

              <div className="space-y-7 p-5 sm:p-7">
                {/* PROFILE */}

                {activeTab === "Profile" && (
                  <>
                    <div>
                      <h4 className="font-semibold text-[#142435]">
                        Profile Information
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Update your administrator account details.
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                      <div className="relative">
                        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[#eaf4ee] bg-[#d7e9df] text-3xl font-semibold text-[#174632]">
                          {profileImagePreview ? (
                            <img
                              src={profileImagePreview}
                              alt="Admin profile"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            profile.name.charAt(0).toUpperCase() || "A"
                          )}
                        </div>

                        <label
                          htmlFor="profile-image"
                          className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#1f5c46] text-white shadow-md hover:bg-[#174632]"
                        >
                          <Camera size={16} />
                        </label>

                        <input
                          id="profile-image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </div>

                      <div>
                        <h4 className="font-semibold text-[#142435]">
                          Profile Photo
                        </h4>
                        <p className="mt-1 text-xs text-slate-400">
                          JPG or PNG. Maximum size 2 MB.
                        </p>
                        <label
                          htmlFor="profile-image"
                          className="mt-3 inline-block cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                          Upload Photo
                        </label>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label="Full Name"
                        value={profile.name}
                        onChange={(e) => updateProfile("name", e.target.value)}
                        placeholder="Your full name"
                        icon={User}
                      />

                      <Field
                        label="Email Address"
                        type="email"
                        value={profile.email}
                        onChange={(e) => updateProfile("email", e.target.value)}
                        placeholder="admin@example.com"
                        icon={Mail}
                      />

                      <Field
                        label="Phone Number"
                        value={profile.phone}
                        onChange={(e) => updateProfile("phone", e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        icon={Phone}
                      />

                      <Field
                        label="Role"
                        value={profile.role}
                        onChange={(e) => updateProfile("role", e.target.value)}
                        placeholder="Administrator"
                        icon={ShieldCheck}
                      />
                    </div>
                  </>
                )}

                {/* STORE INFORMATION */}

                {activeTab === "Store Information" && (
                  <>
                    <div>
                      <h4 className="font-semibold text-[#142435]">
                        Store Details
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Manage your public store information.
                      </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label="Store Name"
                        value={store.name}
                        onChange={(e) => updateStore("name", e.target.value)}
                        placeholder="Your store name"
                        icon={Store}
                      />

                      <Field
                        label="Store Email"
                        type="email"
                        value={store.email}
                        onChange={(e) => updateStore("email", e.target.value)}
                        placeholder="support@example.com"
                        icon={Mail}
                      />

                      <Field
                        label="Contact Number"
                        value={store.phone}
                        onChange={(e) => updateStore("phone", e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        icon={Phone}
                      />

                      <Field
                        label="Store Address"
                        value={store.address}
                        onChange={(e) => updateStore("address", e.target.value)}
                        placeholder="City, State, Country"
                        icon={MapPin}
                      />

                      <div className="sm:col-span-2">
                        <Field
                          label="Store Description"
                          value={store.description}
                          onChange={(e) =>
                            updateStore("description", e.target.value)
                          }
                          placeholder="Tell customers about your store..."
                          multiline
                          rows={4}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* PREFERENCES */}

                {activeTab === "Preferences" && (
                  <>
                    <div>
                      <h4 className="font-semibold text-[#142435]">
                        Regional Preferences
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Customize the way your admin dashboard displays
                        information.
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-600">
                            Currency
                          </label>

                          <div className="relative">
                            <CreditCard
                              size={17}
                              className="absolute left-3 top-3.5 text-slate-400"
                            />

                            <select
                              value={preferences.currency}
                              onChange={(e) =>
                                updatePreference("currency", e.target.value)
                              }
                              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1f5c46]"
                            >
                              <option value="INR">
                                INR - Indian Rupee (₹)
                              </option>
                              <option value="USD">USD - US Dollar ($)</option>
                              <option value="AED">AED - UAE Dirham</option>
                              <option value="EUR">EUR - Euro (€)</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-600">
                            Language
                          </label>

                          <div className="relative">
                            <Languages
                              size={17}
                              className="absolute left-3 top-3.5 text-slate-400"
                            />

                            <select
                              value={preferences.language}
                              onChange={(e) =>
                                updatePreference("language", e.target.value)
                              }
                              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1f5c46]"
                            >
                              <option>English</option>
                              <option>Malayalam</option>
                              <option>Hindi</option>
                            </select>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-2 block text-sm font-medium text-slate-600">
                            Timezone
                          </label>

                          <div className="relative">
                            <Clock
                              size={17}
                              className="absolute left-3 top-3.5 text-slate-400"
                            />

                            <select
                              value={preferences.timezone}
                              onChange={(e) =>
                                updatePreference("timezone", e.target.value)
                              }
                              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1f5c46]"
                            >
                              <option value="Asia/Kolkata">
                                India Standard Time (GMT+5:30)
                              </option>
                              <option value="Asia/Dubai">
                                Gulf Standard Time (GMT+4)
                              </option>
                              <option value="Europe/London">London Time</option>
                              <option value="America/New_York">
                                Eastern Time
                              </option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#e7eee9] bg-[#f8fbf9] p-4">
                      <div className="flex items-start gap-3">
                        <Globe size={19} className="mt-0.5 text-[#1f5c46]" />
                        <div>
                          <p className="text-sm font-semibold text-[#142435]">
                            Regional display
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            These settings are saved as a local preview. They
                            won't change your live store currency, language or
                            timezone until connected to the backend.
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* NOTIFICATIONS */}

                {activeTab === "Notifications" && (
                  <>
                    <div>
                      <h4 className="font-semibold text-[#142435]">
                        Notification Preferences
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Choose which store events you want to receive updates
                        about.
                      </p>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {[
                        {
                          key: "newOrders",
                          title: "New Orders",
                          description:
                            "Receive updates when a new order is placed.",
                        },
                        {
                          key: "orderUpdates",
                          title: "Order Status Updates",
                          description:
                            "Get notified when order statuses change.",
                        },
                        {
                          key: "newCustomers",
                          title: "New Customers",
                          description: "Know when a new customer registers.",
                        },
                        {
                          key: "lowStock",
                          title: "Low Stock Alerts",
                          description:
                            "Receive alerts when product stock is low.",
                        },
                        {
                          key: "outOfStock",
                          title: "Out of Stock Alerts",
                          description: "Get notified when a product runs out.",
                        },
                        {
                          key: "promotionalUpdates",
                          title: "Promotional Updates",
                          description:
                            "Receive promotional and marketing updates.",
                        },
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-4 py-5"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#142435]">
                              {item.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {item.description}
                            </p>
                          </div>

                          <Toggle
                            checked={notifications[item.key as keyof Notifications]}
                            onChange={() =>
                              updateNotification(item.key as keyof Notifications)
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* SECURITY */}

                {activeTab === "Security" && (
                  <>
                    <div>
                      <h4 className="font-semibold text-[#142435]">
                        Account Security
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        Manage your password and security preferences.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-5">
                      <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl bg-[#eaf4ee] p-3 text-[#1f5c46]">
                          <LockKeyhole size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-[#142435]">
                            Change Password
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Choose a strong password for your account.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {(
                          [
                            {
                              label: "Current Password",
                              key: "current",
                              visible: passwordVisible,
                              toggle: () =>
                                setPasswordVisible((prev) => !prev),
                            },
                            {
                              label: "New Password",
                              key: "newPassword",
                              visible: newPasswordVisible,
                              toggle: () =>
                                setNewPasswordVisible((prev) => !prev),
                            },
                            {
                              label: "Confirm New Password",
                              key: "confirm",
                              visible: confirmVisible,
                              toggle: () =>
                                setConfirmVisible((prev) => !prev),
                            },
                          ] as const
                        ).map((field) => (
                          <div key={field.key}>
                            <label className="mb-2 block text-sm font-medium text-slate-600">
                              {field.label}
                            </label>

                            <div className="relative">
                              <input
                                type={field.visible ? "text" : "password"}
                                value={passwords[field.key]}
                                onChange={(e) =>
                                  setPasswords((prev) => ({
                                    ...prev,
                                    [field.key]: e.target.value,
                                  }))
                                }
                                placeholder={`Enter ${field.label.toLowerCase()}`}
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-[#1f5c46]"
                              />

                              <button
                                type="button"
                                aria-label={`Toggle ${field.label.toLowerCase()} visibility`}
                                onClick={field.toggle}
                                className="absolute right-3 top-3.5 text-slate-400"
                              >
                                {field.visible ? (
                                  <EyeOff size={18} />
                                ) : (
                                  <Eye size={18} />
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-5">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                          <Smartphone size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#142435]">
                            Two-Factor Authentication
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Additional account verification (preview only).
                          </p>
                        </div>
                      </div>

                      <Toggle
                        checked={twoFactor}
                        onChange={() => setTwoFactor((prev) => !prev)}
                      />
                    </div>

                    <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
                      <div className="flex gap-3">
                        <ShieldCheck
                          size={19}
                          className="mt-0.5 text-amber-600"
                        />
                        <div>
                          <p className="text-sm font-semibold text-amber-800">
                            Security preview
                          </p>
                          <p className="mt-1 text-xs leading-5 text-amber-700">
                            Password updates and two-factor authentication are
                            not connected to your real account yet.
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* SAVE BUTTON */}

              <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                <p className="text-xs text-slate-400">
                  Changes are saved locally as preview settings only.
                </p>

                <button
                  type="button"
                  onClick={saveChanges}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1f5c46] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#1f5c46]/15 transition hover:-translate-y-0.5 hover:bg-[#174632]"
                >
                  <Save size={17} />
                  Save Changes
                </button>
              </div>
            </section>
          </div>

          <p className="text-center text-xs text-slate-400">
            ELYORA Admin · Settings preview · Demo configuration only
          </p>
        </div>
      </main>
    </div>
  );
}

export default AdminSettings;
