// =========================================================================
// DANH SÁCH LINK AFFILIATE NGẪU NHIÊN
// =========================================================================

const affiliateLinks = [
  "https://trungmanh.com/4BeeyfPM",    
  "https://trungmanh.com/VX3oVmDq"     
];

// Thời gian hết hạn Cookie (ví dụ: 24 giờ = 1 ngày)
// Người dùng sẽ chỉ bị mở 1 lần duy nhất trong vòng 24h để tránh gây khó chịu
const COOKIE_EXPIRE_HOURS = 24;
const COOKIE_NAME = "aff_link_opened";

// Hàm kiểm tra cookie đã tồn tại chưa
function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

// Hàm lưu cookie
function setCookie(name, value, hours) {
  const date = new Date();
  date.setTime(date.getTime() + (hours * 60 * 60 * 1000));
  const expires = `expires=${date.toUTCString()}`;
  document.cookie = `${name}=${value}; ${expires}; path=/`;
}

// Hàm chọn ngẫu nhiên 1 link trong mảng
function getRandomAffLink() {
  if (!affiliateLinks || affiliateLinks.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * affiliateLinks.length);
  return affiliateLinks[randomIndex];
}

// Xử lý mở tab mới khi người dùng nhấp vào bất kỳ đâu trên web lần đầu tiên
function initAffiliateAutoOpen() {
  // Nếu đã mở link trong vòng 24h qua thì bỏ qua
  if (getCookie(COOKIE_NAME)) {
    return;
  }

  const handleUserClick = () => {
    // Kiểm tra lại lần nữa phòng trường hợp bấm nhanh
    if (!getCookie(COOKIE_NAME)) {
      const targetUrl = getRandomAffLink();
      if (targetUrl) {
        // Mở link trong tab mới
        window.open(targetUrl, '_blank');
        // Lưu cookie đánh dấu đã mở
        setCookie(COOKIE_NAME, "true", COOKIE_EXPIRE_HOURS);
      }
    }
    // Gỡ bỏ listener sau khi đã kích hoạt thành công 1 lần
    document.removeEventListener('click', handleUserClick);
  };

  // Thêm sự kiện lắng nghe cú nhấp chuột đầu tiên của người dùng
  document.addEventListener('click', handleUserClick);
}

// Khởi chạy khi trang web đã tải xong
document.addEventListener("DOMContentLoaded", initAffiliateAutoOpen);