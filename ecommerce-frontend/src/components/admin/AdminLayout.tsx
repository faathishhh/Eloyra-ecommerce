import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout() {
    return (
        <div className="min-h-screen bg-[#F4F7FA]">
            <AdminSidebar />
            <div className="min-h-screen lg:ml-[260px]">
                <Outlet />
            </div>
        </div>
    );
}