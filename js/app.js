let currentIndex = 0;
let showHotspots = false;  // 默认隐藏热区边框
let showList = false;
let touchStartX = 0;
let lastTap = 0;

const mainImage = document.getElementById('main-image');
const hotspotsContainer = document.getElementById('hotspots');
const overlay = document.getElementById('overlay');
const panelTitle = document.getElementById('panel-title');
const panelContent = document.getElementById('panel-content');
const imageCounter = document.getElementById('image-counter');
const imageName = document.getElementById('image-name');
const hint = document.getElementById('hint');
const hotspotList = document.getElementById('hotspot-list');
const listItems = document.getElementById('list-items');
const toggleHotspotsBtn = document.getElementById('toggle-hotspots');
const toggleListBtn = document.getElementById('toggle-list');

function loadImage(index) {
  if (index < 0 || index >= images.length) return;
  currentIndex = index;

  // 记住进度
  try { localStorage.setItem('hotspot_index', index); } catch(e) {}

  const data = images[index];
  
  mainImage.style.opacity = 0;
  
  setTimeout(() => {
    mainImage.src = data.src;
    mainImage.style.opacity = 1;
    imageName.textContent = data.name || `图片 ${index + 1}`;
    imageCounter.textContent = `${index + 1} / ${images.length}`;

    // 重建热区（始终可点击）
    hotspotsContainer.innerHTML = '';
    data.hotspots.forEach(hs => {
      const el = document.createElement('div');
      el.className = 'hotspot';
      el.style.left = hs.left + '%';
      el.style.top = hs.top + '%';
      el.style.width = hs.width + '%';
      el.style.height = hs.height + '%';
      el.dataset.id = hs.id;

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        // 手机震动反馈
        if (navigator.vibrate) navigator.vibrate(30);
        showPanel(hs.title, hs.text);
      });

      hotspotsContainer.appendChild(el);
    });

    renderList(data.hotspots);
    updateHotspotVisibility();
  }, 150);
}

function renderList(hotspots) {
  listItems.innerHTML = '';
  hotspots.forEach(hs => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.textContent = hs.label || hs.title;
    item.addEventListener('click', () => {
      if (navigator.vibrate) navigator.vibrate(20);
      showPanel(hs.title, hs.text);
    });
    listItems.appendChild(item);
  });
}

function showPanel(title, text) {
  panelTitle.textContent = title;
  panelContent.textContent = text;
  overlay.classList.remove('hidden');
}

function hidePanel() {
  overlay.classList.add('hidden');
}

function updateHotspotVisibility() {
  if (showHotspots) {
    hotspotsContainer.classList.add('hotspots-visible');
    toggleHotspotsBtn.classList.add('active');
  } else {
    hotspotsContainer.classList.remove('hotspots-visible');
    toggleHotspotsBtn.classList.remove('active');
  }
}

function toggleHotspots() {
  showHotspots = !showHotspots;
  updateHotspotVisibility();
}

function toggleList() {
  showList = !showList;
  if (showList) {
    hotspotList.classList.remove('hidden');
    toggleListBtn.classList.add('active');
  } else {
    hotspotList.classList.add('hidden');
    toggleListBtn.classList.remove('active');
  }
}

// 全屏
function toggleFullscreen() {
  const elem = document.documentElement;
  if (!document.fullscreenElement && !document.webkitFullscreenElement) {
    if (elem.requestFullscreen) elem.requestFullscreen();
    else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
  } else {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  }
}

// 复制文字
document.getElementById('copy-btn').addEventListener('click', () => {
  const text = panelContent.textContent;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('copy-btn');
    btn.textContent = '已复制';
    setTimeout(() => btn.textContent = '复制', 1500);
  }).catch(() => {
    alert('复制失败，请长按文字手动复制');
  });
});

// 按钮事件
document.getElementById('prev-btn').addEventListener('click', () => {
  loadImage((currentIndex - 1 + images.length) % images.length);
});

document.getElementById('next-btn').addEventListener('click', () => {
  loadImage((currentIndex + 1) % images.length);
});

toggleHotspotsBtn.addEventListener('click', toggleHotspots);
toggleListBtn.addEventListener('click', toggleList);
document.getElementById('fullscreen-btn').addEventListener('click', toggleFullscreen);

document.getElementById('close-btn').addEventListener('click', hidePanel);
overlay.addEventListener('click', (e) => {
  if (e.target === overlay) hidePanel();
});

// 滑动切换图片
const viewer = document.getElementById('viewer');
viewer.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, {passive: true});

viewer.addEventListener('touchend', (e) => {
  const touchEndX = e.changedTouches[0].screenX;
  const diff = touchStartX - touchEndX;

  if (Math.abs(diff) > 60) {
    if (diff > 0) {
      loadImage((currentIndex + 1) % images.length);
    } else {
      loadImage((currentIndex - 1 + images.length) % images.length);
    }
  }
}, {passive: true});

// 双击切换热区显示
viewer.addEventListener('click', (e) => {
  // 如果点的是热区，不处理双击
  if (e.target.classList.contains('hotspot')) return;

  const now = Date.now();
  if (now - lastTap < 300) {
    toggleHotspots();
    if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
  }
  lastTap = now;
});

// 初始化
window.onload = () => {
  // 恢复上次进度
  let startIndex = 0;
  try {
    const saved = localStorage.getItem('hotspot_index');
    if (saved !== null) startIndex = parseInt(saved, 10) || 0;
  } catch(e) {}

  if (images.length > 0) {
    loadImage(Math.min(startIndex, images.length - 1));
    setTimeout(() => hint.classList.add('fade'), 3500);
  } else {
    imageCounter.textContent = '无图片';
    imageName.textContent = '请先添加图片到 assets/images/';
  }
};
