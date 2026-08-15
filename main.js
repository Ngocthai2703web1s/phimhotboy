const ITEMS_PER_PAGE = 50;
let currentPage = 1;
let selectedCategory = "Tất cả";
let searchQuery = "";
let hlsInstance = null;
let isAdBlockActive = false;

// DOM Elements
const videoGrid = document.getElementById("videoGrid");
const tagCloud = document.getElementById("tagCloud");
const pagination = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");

const videoModal = document.getElementById("videoModal");
const videoElement = document.getElementById("hlsPlayer");
const adblockOverlay = document.getElementById("adblockOverlay");

async function init() {
  // Thực thi kiểm tra AdBlock / uBlock đa tầng cho mọi cấu hình
  await runAntiAdBlockCheck();

  renderTagCloud();
  render();

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    currentPage = 1;
    render();
  });
}

// =========================================================================
// THUẬT TOÁN ANTI UBLOCK ORIGIN ĐA TẦNG (CƠ BẢN -> TỐI ƯU -> TỐI ĐA)
// =========================================================================
async function runAntiAdBlockCheck() {
  // Lớp 1: Kiểm tra nạp file ads.js local
  if (window.__ADS_LOADED_SUCCESSFULLY__ !== 8888) {
    triggerAdBlockWarning();
    return;
  }

  // Lớp 2: Kiểm tra Thẻ Bẫy DOM Tĩnh (Dành cho uBlock Mức Cơ Bản & Tối Ưu)
  const trapWrapper = document.getElementById('ads-banner-wrapper');
  if (trapWrapper) {
    const style = window.getComputedStyle(trapWrapper);
    const isCssBlocked = 
      style.getPropertyValue('display') === 'none' ||
      style.getPropertyValue('visibility') === 'hidden' ||
      style.getPropertyValue('opacity') === '0' ||
      trapWrapper.offsetHeight === 0;

    if (isCssBlocked) {
      triggerAdBlockWarning();
      return;
    }
  }

  // Lớp 3: Kiểm tra Bẫy Pixel Ảnh (Bắt các bộ lọc Network Filter của uBlock)
  const trapImg = document.getElementById('ads-pixel-trap');
  if (trapImg) {
    if (trapImg.complete && trapImg.naturalWidth === 0) {
      triggerAdBlockWarning();
      return;
    }
  }

  // Lớp 4: Fetch kiểm tra mạng dự phòng
  try {
    await fetch('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-cache'
    });
    hideAdBlockWarning();
  } catch (error) {
    triggerAdBlockWarning();
  }
}

function triggerAdBlockWarning() {
  isAdBlockActive = true;
  if (adblockOverlay) {
    adblockOverlay.style.display = "flex";
    document.body.style.overflow = "hidden"; // Khóa cuộn trang khi bị chặn
  }
}

function hideAdBlockWarning() {
  if (window.__ADS_LOADED_SUCCESSFULLY__ === 8888) {
    isAdBlockActive = false;
    if (adblockOverlay) {
      adblockOverlay.style.display = "none";
      document.body.style.overflow = "auto";
    }
  }
}

function checkAdBlockAndReload() {
  window.location.reload();
}

// 1. Render Danh mục Thể loại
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

// 2. Lọc danh sách video theo Tìm kiếm và Thể loại
function getFilteredVideos() {
  return videoData.filter(video => {
    const matchCategory = selectedCategory === "Tất cả" || 
      (video.categories && video.categories.includes(selectedCategory));
    const matchSearch = video.title.toLowerCase().includes(searchQuery) || 
      video.description.toLowerCase().includes(searchQuery);
    return matchCategory && matchSearch;
  });
}

// 3. Render Lưới Video Grid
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

// 4. Trình phát Video Modal (Kiểm tra AdBlock trước khi phát)
async function openPlayer(videoId) {
  await runAntiAdBlockCheck();

  if (isAdBlockActive || window.__ADS_LOADED_SUCCESSFULLY__ !== 8888) {
    triggerAdBlockWarning();
    return;
  }

  const video = videoData.find(v => v.id === videoId);
  if (!video) return;

  document.getElementById("modalTitle").textContent = video.title;
  document.getElementById("modalDesc").textContent = video.description;

  const downloadBtn = document.getElementById("modalDownloadBtn");
  const downloadTarget = video.downloadUrl || "#";
  downloadBtn.href = downloadTarget;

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
        videoElement.play();
      });
    } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
      videoElement.src = video.videoUrl;
      videoElement.play();
    }
  } else {
    videoElement.src = video.videoUrl;
    videoElement.play();
  }

  videoModal.style.display = "flex";
}

function closeModal() {
  videoModal.style.display = "none";
  videoElement.pause();
  videoElement.src = "";
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }
}

window.onclick = function(event) {
  if (event.target === videoModal) closeModal();
};

// 5. Phân trang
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
