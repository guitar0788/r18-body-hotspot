let currentIndex = 0;
let showHotspots = true;
let showList = false;
let touchStartX = 0;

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

  const data = images[index];
  
  // 淡出再淡入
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
        showPanel(hs.title, hs.text);
      });

      hotspotsContainer.appendChild(el);
    });

    // 更新列表
    renderList(data.hotspots);

    // 控制热区显示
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
      showPanel(hs.title, hs.text);
      // 可选：点击列表后自动收起
      // toggleList();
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
    hotspotsContainer.classList.remove('hotspots-hidden');
    toggleHotspotsBtn.classList.add('active');
  } else {
    hotspotsContainer.classList.add('hotspots-hidden');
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
      // 向左滑 → 下一张
      loadImage((currentIndex + 1) % images.length);
    } else {
      // 向右滑 → 上一张
      loadImage((currentIndex - 1 + images.length) % images.length);
    }
  }
}, {passive: true});

// 初始化
window.onload = () => {
  if (images.length > 0) {
    loadImage(0);
    setTimeout(() => hint.classList.add('fade'), 3000);
  } else {
    imageCounter.textContent = '无图片';
    imageName.textContent = '请先添加图片到 assets/images/';
  }
};
