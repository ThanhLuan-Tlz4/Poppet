import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../services/auth";
import "../../css/main.css";

const AdminLogin = () => {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(()=>{
    const isLogin =  localStorage.getItem("accessToken");
    if (isLogin)
      navigate("/admin");
  },[])


  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const data = await login(email, password);

      if (data.user.role === "ADMIN" || data.user.role === "SUPERADMIN") {
        localStorage.setItem("accessToken", data.accessToken);
        window.location.href = "/admin";
      } else {
        setError("Tài khoản không đủ thẩm quyền ");
      }

    } catch (err) {

      console.log("Login error", err);
      setError("Email hoặc mật khẩu không đúng");

    } finally {

      setLoading(false);

    }

  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="form-layer">

        <h1 className="text-title">ADMIN LOGIN</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          <div className="form-input">

            <input
              type="email"
              placeholder=" "
              required
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Email</label>

          </div>

          <div className="form-input">

            <input
              type="password"
              placeholder=" "
              required
              onChange={(e) => setPassword(e.target.value)}
            />

            <label>Password</label>

          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary w-[50%]"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

      </div>

    </div>
  );

};

export default AdminLogin;