let currentIndex = 0;
let showHotspots = false;
let showList = false;
let touchStartX = 0;
let touchStartY = 0;
let lastTap = 0;
let longPressTimer = null;
let isLongPress = false;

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
const progressDots = document.getElementById('progress-dots');

function loadImage(index) {
  if (index < 0 || index >= images.length) return;
  currentIndex = index;

  try { localStorage.setItem('hotspot_index', index); } catch(e) {}

  const data = images[index];
  
  mainImage.style.opacity = 0;
  
  setTimeout(() => {
    mainImage.src = data.src;
    mainImage.style.opacity = 1;
    imageName.textContent = data.name || `图片 ${index + 1}`;
    imageCounter.textContent = `${index + 1} / ${images.length}`;

    // 重建热区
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
        if (isLongPress) return;
        if (navigator.vibrate) navigator.vibrate(30);
        showPanel(hs.title, hs.text);
      });

      hotspotsContainer.appendChild(el);
    });

    renderList(data.hotspots);
    renderDots();
    updateHotspotVisibility();

    // 预加载相邻图片
    preloadAdjacent(index);
  }, 150);
}

function preloadAdjacent(index) {
  const next = (index + 1) % images.length;
  const prev = (index - 1 + images.length) % images.length;
  [next, prev].forEach(i => {
    if (images[i] && images[i].src) {
      const img = new Image();
      img.src = images[i].src;
    }
  });
}

function renderDots() {
  progressDots.innerHTML = '';
  images.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === currentIndex ? ' active' : '');
    progressDots.appendChild(dot);
  });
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
  hotspotsContainer.classList.remove('hotspots-temp');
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

// 复制
document.getElementById('copy-btn').addEventListener('click', () => {
  const text = panelContent.textContent;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('copy-btn');
    btn.textContent = '已复制';
    setTimeout(() => btn.textContent = '复制', 1500);
  }).catch(() => alert('复制失败，请长按文字手动复制'));
});

// 按钮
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

// 面板下滑关闭
let panelTouchStartY = 0;
const panel = document.getElementById('panel');
panel.addEventListener('touchstart', (e) => {
  panelTouchStartY = e.changedTouches[0].screenY;
}, {passive: true});

panel.addEventListener('touchend', (e) => {
  const diff = e.changedTouches[0].screenY - panelTouchStartY;
  if (diff > 80) hidePanel();
}, {passive: true});

// 图片区域手势
const viewer = document.getElementById('viewer');

viewer.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
  touchStartY = e.changedTouches[0].screenY;
  isLongPress = false;

  // 长按临时显示热区
  longPressTimer = setTimeout(() => {
    isLongPress = true;
    if (!showHotspots) {
      hotspotsContainer.classList.add('hotspots-temp');
      if (navigator.vibrate) navigator.vibrate(40);
    }
  }, 450);
}, {passive: true});

viewer.addEventListener('touchend', (e) => {
  clearTimeout(longPressTimer);

  // 取消长按显示
  if (isLongPress && !showHotspots) {
    hotspotsContainer.classList.remove('hotspots-temp');
  }

  const touchEndX = e.changedTouches[0].screenX;
  const touchEndY = e.changedTouches[0].screenY;
  const diffX = touchStartX - touchEndX;
  const diffY = touchStartY - touchEndY;

  // 滑动切换（水平优先）
  if (Math.abs(diffX) > 60 && Math.abs(diffX) > Math.abs(diffY)) {
    if (diffX > 0) {
      loadImage((currentIndex + 1) % images.length);
    } else {
      loadImage((currentIndex - 1 + images.length) % images.length);
    }
  }
}, {passive: true});

viewer.addEventListener('touchmove', () => {
  clearTimeout(longPressTimer);
}, {passive: true});

// 双击切换热区
viewer.addEventListener('click', (e) => {
  if (e.target.classList.contains('hotspot')) return;
  if (isLongPress) return;

  const now = Date.now();
  if (now - lastTap < 300) {
    toggleHotspots();
    if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
  }
  lastTap = now;
});

// 初始化
window.onload = () => {
  let startIndex = 0;
  try {
    const saved = localStorage.getItem('hotspot_index');
    if (saved !== null) startIndex = parseInt(saved, 10) || 0;
  } catch(e) {}

  if (images.length > 0) {
    loadImage(Math.min(startIndex, images.length - 1));
    setTimeout(() => hint.classList.add('fade'), 4000);
  } else {
    imageCounter.textContent = '无图片';
    imageName.textContent = '请先添加图片到 assets/images/';
  }
};
