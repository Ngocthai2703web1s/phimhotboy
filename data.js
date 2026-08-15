// =========================================================================
// CẤU TRÚC DỮ LIỆU VIDEO:
// - videoUrl: Link trực tiếp dùng để PHÁT VIDEO trên Web (CDN / HLS)
// - downloadUrl: Link KIẾM TIỀN dành cho người dùng TẢI VỀ (Link rút gọn/chuyển tiếp)
// =========================================================================

const videoData = [
  {
    id: "v-01",
    title: "Video Stream Trực Tiếp HLS (File .m3u8)",
    description: "Nội dung video phát qua kỹ thuật HLS chất lượng cao.",
    thumbnail: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=500&q=80",
    videoUrl: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    downloadUrl: "https://link-kiem-tien.com/download-hls-01", // Link rút gọn kiếm tiền
    categories: ["Stream", "HLS", "Công nghệ"]
  },
  {
    id: "v-02",
    title: "Phim Hoạt Hình 3D Big Buck Bunny",
    description: "Bộ phim hoạt hình chất lượng cao mã nguồn mở.",
    thumbnail: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&q=80",
    videoUrl: "https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4",
    downloadUrl: "https://link-kiem-tien.com/download-bunny-3d", // Link rút gọn kiếm tiền
    categories: ["Hoạt hình", "3D", "Giải trí"]
  },
  {
    id: "v-03",
    title: "Khám Phá Thiên Nhiên Hoang Dã 4K",
    description: "Cảnh quay chất lượng cao về không gian thiên nhiên hoang dã.",
    thumbnail: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&q=80",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    downloadUrl: "https://link-kiem-tien.com/download-nature-4k", // Link rút gọn kiếm tiền
    categories: ["Thiên nhiên", "Tài liệu", "4K"]
  }
];