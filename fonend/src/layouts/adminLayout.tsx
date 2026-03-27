import { Outlet } from "react-router-dom";
import AdminHeader from "../components/admin/header";
import AdminSlideBar from "../components/admin/slidebar";

const AdminLayout = () => {
  
  return (
    <div className="h-screen flex flex-col">

      {/* Header */}
      <AdminHeader />
      {/* Body */}
      <main className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <AdminSlideBar />

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-gray-100 p-6">
          <Outlet />
        </div>

      </main>

    </div>
  );
};

export default AdminLayout;