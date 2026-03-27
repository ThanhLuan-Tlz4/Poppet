type Props = {
  show: boolean;
};

export default function LoadingOverlay({ show }: Props) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-1000">
      <div className="bg-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3">
        <div className="w-5 h-5 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="font-medium">Loading...</span>
      </div>
    </div>
  );
}