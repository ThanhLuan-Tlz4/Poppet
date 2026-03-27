import { createContext, useContext, useState } from "react";
import { X } from "lucide-react";

type ConfigType = {
  darkMode: boolean;
  language: string;
  notification: boolean;
};

const ConfigContext = createContext<any>(null);

export const ConfigProvider = ({ children }: any) => {
  const [show, setShow] = useState(false);

  const [config, setConfig] = useState<ConfigType>({
    darkMode: false,
    language: "vi",
    notification: true,
  });

  const openConfig = () => setShow(true);
  const closeConfig = () => setShow(false);

  const handleChange = (key: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const saveConfig = () => {
    console.log("saved config:", config);

    localStorage.setItem("user_config", JSON.stringify(config));

    setShow(false);
  };

  return (
    <ConfigContext.Provider value={{ openConfig, config }}>
      {children}

      {show && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white w-96 rounded-xl p-6 relative">

            {/* Close */}
            <button
              className="absolute right-3 top-3"
              onClick={closeConfig}
            >
              <X />
            </button>

            <h2 className="text-xl font-bold mb-6 text-center">
              User Settings
            </h2>

            {/* Dark mode */}
            <div className="flex justify-between mb-4">
              <span>Dark Mode</span>

              <input
                type="checkbox"
                checked={config.darkMode}
                onChange={(e) =>
                  handleChange("darkMode", e.target.checked)
                }
              />
            </div>

            {/* Language */}
            <div className="mb-4">
              <label className="block mb-1">Language</label>

              <select
                className="w-full border rounded p-2"
                value={config.language}
                onChange={(e) =>
                  handleChange("language", e.target.value)
                }
              >
                <option value="vi">Vietnamese</option>
                <option value="en">English</option>
                <option value="jp">Japanese</option>
              </select>
            </div>

            {/* Notification */}
            <div className="flex justify-between mb-6">
              <span>Notification</span>

              <input
                type="checkbox"
                checked={config.notification}
                onChange={(e) =>
                  handleChange("notification", e.target.checked)
                }
              />
            </div>

            {/* Buttons */}
            <button
              onClick={saveConfig}
              className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => useContext(ConfigContext);