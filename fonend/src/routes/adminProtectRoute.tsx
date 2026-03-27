import { Navigate } from "react-router-dom";

const AdminProtectedRoute = ({ children }: any) => {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default AdminProtectedRoute;