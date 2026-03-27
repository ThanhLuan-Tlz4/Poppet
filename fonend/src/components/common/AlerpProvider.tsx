import { createContext, useContext, useState } from "react";
import { CircleAlert, CheckCircle } from "lucide-react";

type PopupType = {
  code: number;
  message: string;
  end_time: number;
};

const PopupContext = createContext<any>(null);

export const AlerpProvider = ({ children }: any) => {
  const [popup, setPopup] = useState<PopupType | null>(null);

  const showAlerp  = (code: number, message: string,end_time: number) => {
    setPopup({ code, message, end_time });

    setTimeout(() => {
      setPopup(null);
    }, end_time || 2000);
  };

  return (
    <PopupContext.Provider value={{ showAlerp  }}>
      {children}

      {popup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded-xl w-80 text-center">

            <div className="flex justify-center mb-4">
              {popup.code === 1 && (
                <CircleAlert size={60} className="text-red-500" />
              )}

              {popup.code === 2 && (
                <CheckCircle size={60} className="text-green-500" />
              )}
            </div>

            <p className="text-lg">{popup.message}</p>

          </div>
        </div>
      )}
    </PopupContext.Provider>
  );
};

export const useAlerp = () => useContext(PopupContext);