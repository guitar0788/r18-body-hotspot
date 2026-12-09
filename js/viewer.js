let currentIndex = 0;
let showHotspots = false;
let showList = false;
let touchStartX = 0;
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
  if (!images.length) {
    imageCounter.textContent = '0 / 0';
    imageName.textContent = '请先在编辑器中添加图片和热区';
    return;
  }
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

    hotspotsContainer.innerHTML = '';
    (data.hotspots || []).forEach(hs => {
      const el = document.createElement('div');
      el.className = 'hotspot';
      el.style.left = hs.left + '%';
      el.style.top = hs.top + '%';
      el.style.width = hs.width + '%';
      el.style.height = hs.height + '%';

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isLongPress) return;
        if (navigator.vibrate) navigator.vibrate(30);
        showPanel(hs.title, hs.text);
      });

      hotspotsContainer.appendChild(el);
    });

    renderList(data.hotspots || []);
    renderDots();
    updateHotspotVisibility();
  }, 120);
}

function renderDots() {
  progressDots.innerHTML = '';
  const maxDots = 40; // 太多就省略
  const total = images.length;
  if (total <= maxDots) {
    images.forEach((_, i) => {
      const dot = document.createElement('div');
      dot.className = 'dot' + (i === currentIndex ? ' active' : '');
      progressDots.appendChild(dot);
    });
  } else {
    progressDots.innerHTML = `<span style="color:#666;font-size:0.8rem">${currentIndex+1} / ${total}</span>`;
  }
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
  panelTitle.textContent = title || '';
  panelContent.textContent = text || '';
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
  hotspotList.classList.toggle('hidden', !showList);
  toggleListBtn.classList.toggle('active', showList);
}

document.getElementById('copy-btn').addEventListener('click', () => {
  navigator.clipboard.writeText(panelContent.textContent).then(() => {
    const btn = document.getElementById('copy-btn');
    btn.textContent = '已复制';
    setTimeout(() => btn.textContent = '复制', 1500);
  });
});

document.getElementById('prev-btn').addEventListener('click', () => {
  loadImage((currentIndex - 1 + images.length) % images.length);
});
document.getElementById('next-btn').addEventListener('click', () => {
  loadImage((currentIndex + 1) % images.length);
});
toggleHotspotsBtn.addEventListener('click', toggleHotspots);
toggleListBtn.addEventListener('click', toggleList);
document.getElementById('close-btn').addEventListener('click', hidePanel);
overlay.addEventListener('click', e => { if (e.target === overlay) hidePanel(); });

// 面板下滑关闭
const panel = document.getElementById('panel');
let panelStartY = 0;
panel.addEventListener('touchstart', e => { panelStartY = e.changedTouches[0].screenY; }, {passive:true});
panel.addEventListener('touchend', e => {
  if (e.changedTouches[0].screenY - panelStartY > 80) hidePanel();
}, {passive:true});

// 手势
const viewer = document.getElementById('viewer');
viewer.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].screenX;
  isLongPress = false;
  longPressTimer = setTimeout(() => {
    isLongPress = true;
    if (!showHotspots) {
      hotspotsContainer.classList.add('hotspots-temp');
      if (navigator.vibrate) navigator.vibrate(40);
    }
  }, 450);
}, {passive:true});

viewer.addEventListener('touchend', e => {
  clearTimeout(longPressTimer);
  if (isLongPress && !showHotspots) hotspotsContainer.classList.remove('hotspots-temp');

  const diffX = touchStartX - e.changedTouches[0].screenX;
  if (Math.abs(diffX) > 60) {
    if (diffX > 0) loadImage((currentIndex + 1) % images.length);
    else loadImage((currentIndex - 1 + images.length) % images.length);
  }
}, {passive:true});

viewer.addEventListener('touchmove', () => clearTimeout(longPressTimer), {passive:true});

viewer.addEventListener('click', e => {
  if (e.target.classList.contains('hotspot') || isLongPress) return;
  const now = Date.now();
  if (now - lastTap < 300) {
    toggleHotspots();
    if (navigator.vibrate) navigator.vibrate([20,30,20]);
  }
  lastTap = now;
});

window.onload = () => {
  // 重新构建一次，确保读到最新 localStorage
  images = buildImages();
  let start = 0;
  try {
    const s = localStorage.getItem('hotspot_index');
    if (s !== null) start = parseInt(s) || 0;
  } catch(e) {}
  loadImage(Math.min(start, Math.max(0, images.length-1)));
  setTimeout(() => hint.classList.add('fade'), 4000);
};
