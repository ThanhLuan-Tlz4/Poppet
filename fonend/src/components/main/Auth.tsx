import { useState } from "react";
import { useAlerp } from "../common/AlerpProvider";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";

interface Props {
  onClose: () => void;
}

const AuthPopup = ({ onClose }: Props) => {
  const [isLogin, setIsLogin] = useState(true);
  const { showAlerp } = useAlerp();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {
  try {
    if (isLogin) {
      const res = await API.post("/auth/login", { email, password });

      login({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
      });

      showAlerp(2,"Đăng nhập thành công");
      navigate("/")
      onClose();
    } else {
      const res = await API.post("/auth/register", { email, password });

      login({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
      });

      showAlerp(2,"Đăng ký thành công");
      navigate("/")
      onClose();
    }
  } catch (err: any) {
    showAlerp(1,err.response?.data?.message || "Lỗi");
  }
};

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      
      {/* BOX */}
      <div className="bg-white rounded-xl p-6 w-[350px] relative">
        
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-500 text-lg"
        >
          ✕
        </button>

        {/* TITLE */}
        <h2 className="text-xl font-semibold mb-4 text-center">
          {isLogin ? "Đăng nhập" : "Đăng ký"}
        </h2>

        {/* EMAIL */}
        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 rounded mb-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Mật khẩu"
          className="w-full border p-2 rounded mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* BUTTON */}
        <button
          onClick={handleSubmit}
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          {isLogin ? "Đăng nhập" : "Đăng ký"}
        </button>

        {/* SWITCH */}
        <p className="text-sm text-center mt-3">
          {isLogin ? "Chưa có tài khoản?" : "Đã có tài khoản?"}
          <span
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-500 cursor-pointer ml-1"
          >
            {isLogin ? "Đăng ký" : "Đăng nhập"}
          </span>
        </p>
      </div>
    </div>
  );
};

export default AuthPopup;