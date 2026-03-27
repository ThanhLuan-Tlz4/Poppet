const Mainfooter = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-10">
      <div className="container mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* COLUMN 1 */}
        <div>
          <h2 className="text-xl font-bold text-white mb-3">🐾 Poppet</h2>
          <p className="text-sm">
            Cửa hàng thú cưng uy tín, cung cấp chó mèo và phụ kiện chất lượng cao.
          </p>
        </div>

        {/* COLUMN 2 */}
        <div>
          <h3 className="text-white font-semibold mb-3">Hỗ trợ</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#">Trung tâm trợ giúp</a></li>
            <li><a href="#">Hướng dẫn mua hàng</a></li>
            <li><a href="#">Thanh toán</a></li>
            <li><a href="#">Vận chuyển</a></li>
          </ul>
        </div>

        {/* COLUMN 3 */}
        <div>
          <h3 className="text-white font-semibold mb-3">Chính sách</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#">Bảo hành</a></li>
            <li><a href="#">Đổi trả</a></li>
            <li><a href="#">Bảo mật</a></li>
            <li><a href="#">Điều khoản</a></li>
          </ul>
        </div>

        {/* COLUMN 4 */}
        <div>
          <h3 className="text-white font-semibold mb-3">Liên hệ</h3>
          <ul className="space-y-2 text-sm">
            <li>📞 086 767 7891</li>
            <li>📧 support@poppet.com</li>
            <li>📍 TP. Hồ Chí Minh</li>
          </ul>
        </div>
      </div>

      {/* BOTTOM */}
      <div className="border-t border-gray-700 text-center py-4 text-sm">
        © 2026 Poppet. All rights reserved.
      </div>
    </footer>
  );
};

export default Mainfooter;