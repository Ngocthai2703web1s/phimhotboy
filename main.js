const ITEMS_PER_PAGE = 50;
let currentPage = 1;
let selectedCategory = "Tất cả";
let searchQuery = "";
let hlsInstance = null;

// DOM Elements
const videoGrid = document.getElementById("videoGrid");
const tagCloud = document.getElementById("tagCloud");
const pagination = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");

const videoModal = document.getElementById("videoModal");
const videoElement = document.getElementById("hlsPlayer");
const closeModalBtn = document.getElementById("closeModalBtn");

function init() {
  renderTagCloud();
  render();

  // Sự kiện tìm kiếm
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    currentPage = 1;
    render();
  });

  // Sự kiện đóng modal
  closeModalBtn.addEventListener("click", closeModal);
  window.addEventListener("click", (event) => {
    if (event.target === videoModal) closeModal();
  });
}

// 1. Render Danh sách Thể loại (Tag Cloud)
function renderTagCloud() {
  const categorySet = new Set();
  videoData.forEach(video => {
    if (Array.isArray(video.categories)) {
      video.categories.forEach(cat => categorySet.add(cat));
    }
  });

  const categories = ["Tất cả", ...Array.from(categorySet)];
  tagCloud.innerHTML = categories.map(cat => `
    <span class="tag-item ${cat === selectedCategory ? 'active' : ''}" onclick="filterByCategory('${cat}')">
      ${cat}
    </span>
  `).join('');
}

// 2. Lọc video theo danh mục & tìm kiếm
function getFilteredVideos() {
  return videoData.filter(video => {
    const matchCategory = selectedCategory === "Tất cả" || 
      (video.categories && video.categories.includes(selectedCategory));
    const matchSearch = video.title.toLowerCase().includes(searchQuery) || 
      video.description.toLowerCase().includes(searchQuery);
    return matchCategory && matchSearch;
  });
}

// 3. Render Lưới Video
function renderVideos(videos) {
  if (videos.length === 0) {
    videoGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">Không tìm thấy video phù hợp.</p>`;
    return;
  }

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageVideos = videos.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  videoGrid.innerHTML = pageVideos.map((video) => {
    const isHls = video.videoUrl.includes('.m3u8');
    return `
      <div class="video-card">
        <div class="thumbnail-wrapper" onclick="openPlayer('${video.id}')">
          <img src="${video.thumbnail}" alt="${video.title}" loading="lazy">
          <span class="badge ${isHls ? 'badge-hls' : 'badge-mp4'}">
            ${isHls ? 'HLS STREAM' : 'MP4'}
          </span>
        </div>
        <div class="video-info">
          <div class="video-title" onclick="openPlayer('${video.id}')" title="${video.title}">
            ${video.title}
          </div>
          <div class="video-desc">${video.description}</div>
          <div class="video-tags">
            ${video.categories.map(c => `<span class="video-tag" onclick="filterByCategory('${c}')">${c}</span>`).join('')}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Function hỗ trợ phát video an toàn (Tránh lỗi Autoplay Uncaught Promise)
function safePlay() {
  const playPromise = videoElement.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      // Nếu trình duyệt chặn phát âm thanh tự động, chuyển sang Muted rồi phát
      videoElement.muted = true;
      videoElement.play();
    });
  }
}

// 4. Mở trình phát Video
function openPlayer(videoId) {
  const video = videoData.find(v => v.id === videoId);
  if (!video) return;

  document.getElementById("modalTitle").textContent = video.title;
  document.getElementById("modalDesc").textContent = video.description;

  const downloadBtn = document.getElementById("modalDownloadBtn");
  downloadBtn.href = video.downloadUrl || "#";

  // Hủy instance HLS cũ nếu đang chạy
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }

  const isHls = video.videoUrl.includes('.m3u8');

  if (isHls) {
    if (Hls.isSupported()) {
      hlsInstance = new Hls();
      hlsInstance.loadSource(video.videoUrl);
      hlsInstance.attachMedia(videoElement);
      hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
        safePlay();
      });
    } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
      // Dành cho Safari / iOS
      videoElement.src = video.videoUrl;
      safePlay();
    }
  } else {
    videoElement.src = video.videoUrl;
    safePlay();
  }

  videoModal.style.display = "flex";
}

// 5. Đóng Modal & Dọn dẹp tài nguyên
function closeModal() {
  videoModal.style.display = "none";
  videoElement.pause();
  videoElement.removeAttribute('src'); // Xóa src để hủy tải ngầm
  videoElement.load();

  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }
}

// 6. Phân trang
function renderPagination(totalItems) {
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  pagination.innerHTML = "";
  if (totalPages <= 1) return;

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
    btn.textContent = i;
    btn.onclick = () => {
      currentPage = i;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    pagination.appendChild(btn);
  }
}

function filterByCategory(category) {
  selectedCategory = category;
  currentPage = 1;
  renderTagCloud();
  render();
}

function render() {
  const filteredVideos = getFilteredVideos();
  renderVideos(filteredVideos);
  renderPagination(filteredVideos.length);
}

document.addEventListener("DOMContentLoaded", init);