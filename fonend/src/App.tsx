import { Route, BrowserRouter, Routes } from "react-router-dom"
import { useEffect } from "react"
import axios from "axios";

import { useLoadingStore } from "./store/loadingStore";
import LoadingOverlay from "./components/common/loadingOverlay";

import AdminLayout from "./layouts/adminLayout"
import MainLayout from "./layouts/mainLayout";

import AdminProtectedRoute from "./routes/adminProtectRoute"
import AdminLogin from "./components/admin/login"
import AdminUserPage from "./pages/admin/user"
import UserDetailPage from "./pages/admin/views/UserDetail"
import AdminCategoryPage from "./pages/admin/categories"
import Dashboard from "./pages/admin/dashboard"
import AdminItemPage from "./pages/admin/items"
import ItemDetailPage from "./pages/admin/views/itemDetail";
import AdminPetTypePage from "./pages/admin/pet_type"
import AdminPetPage from "./pages/admin/pets";
import PetDetailPage from "./pages/admin/views/petsDetail"
import AdminInfo from "./pages/admin/info";
import AdminItemCategoryPage from "./pages/admin/item_categories";
import AdminBrandPage from "./pages/admin/brands";
import AdminOrderPage from "./pages/admin/order";


import Home from "./pages/main/Home";
import ItemDetail from "./pages/main/ItemDetail";
import ItemPage from "./pages/main/Items";
import ProfilePage from "./pages/main/Profile";
import OrdersPage from "./pages/main/Order";
import CartPage from "./pages/main/Cart";
import PetPage from "./pages/main/Pet";
import PetDetailMainPage from "./pages/main/PetDeatil";
import SearchPage from "./pages/main/Search";

const App = () =>{
  const loading = useLoadingStore((state) => state.loading);


  useEffect(() => {

    const refreshToken = async () => {
      try {

        const res = await axios.post(
          "http://localhost:5000/api/auth/refresh_token",
          {},
          { withCredentials: true }
        );

        localStorage.setItem("accessToken", res.data.accessToken);

        console.log("restore session success");

      } catch (err) {
        console.log("no login session");
      }

    };
    
    refreshToken();

  }, []);
  return (
    <>
    <LoadingOverlay show={loading} />
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<MainLayout />} 
        > 
          <Route index element={<Home />} />
          <Route path="/item/:id" element={<ItemDetail />} />
          <Route path="/items" element={<ItemPage />} />
          <Route path="/pets" element={<PetPage/>} />
          <Route path="/pet/:id" element={<PetDetailMainPage/>}/>
          <Route path="/profile" element={<ProfilePage/>} />
          <Route path="/orders/user/:id" element={<OrdersPage/>} />
          <Route path="/cart/user/:id" element={<CartPage/>} />
          <Route path="/search" element={<SearchPage />} />
          
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="users" element={<AdminUserPage />} />
          <Route path="users/:id" element={<UserDetailPage />} />
          <Route path="categories" element={<AdminCategoryPage/>} />
          <Route path="pet-types" element={<AdminPetTypePage/>} />
          <Route path="items" element={<AdminItemPage/>} />
          <Route path="items/:id" element={<ItemDetailPage/>} />
          <Route path="pets" element={<AdminPetPage/>} />
          <Route path="pets/:id" element={<PetDetailPage/>} />
          <Route path="profile" element={<AdminInfo /> } /> 
          <Route path="item_categories" element={<AdminItemCategoryPage/>}/>
          <Route path="brands" element={<AdminBrandPage/>}/>
          <Route path="orders" element={<AdminOrderPage/>} />
          
        </Route>
        <Route path="*" element={<h1>Not Found</h1>} />
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App;