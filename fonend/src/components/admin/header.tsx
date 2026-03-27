import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";

const AdminHeader = () => {
    const [islog, SetIsLog] = useState(false);
    useEffect(()=>{
        const token = localStorage.getItem("accessToken");
        if (token){
            SetIsLog(true);
        }
    })
    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        window.location.href = "/admin/login";
    }

  return (
    <div className="flex items-center justify-between  bg-gray-900 shadow-md p-2  pr-5 shadow-2xl shadow-amber-50 border-b-2 border-black">
        <h1 className="text-2xl font-bold text-white pl-4">
            Admin Dashboard
        </h1>
       {islog &&  <button className="flex gap-5 ml-auto bg-red-700 text-white px-4 py-2 rounded hover:bg-red-600"
            onClick={handleLogout}>
            <LogOut/>
           Đăng xuất
        </button>}
    </div>
  );
}

export default AdminHeader;