import { Outlet } from "react-router-dom";
import MainHeader from "../components/main/Header";
import MainFooter from "../components/main/Footer"
const MainLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      
      {/* HEADER */}
      <MainHeader />
      {/* CONTENT */}
      <main className="flex-1 container mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* FOOTER */}
      <MainFooter />
    </div>
  );
};

export default MainLayout;