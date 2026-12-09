let currentIndex = 0;

const mainImage = document.getElementById('main-image');
const hotspotsContainer = document.getElementById('hotspots');
const overlay = document.getElementById('overlay');
const panelTitle = document.getElementById('panel-title');
const panelContent = document.getElementById('panel-content');
const imageCounter = document.getElementById('image-counter');
const hint = document.getElementById('hint');

function loadImage(index) {
  if (index < 0 || index >= images.length) return;
  currentIndex = index;

  const data = images[index];
  mainImage.src = data.src;
  imageCounter.textContent = `${index + 1} / ${images.length}`;

  // 清空旧热区
  hotspotsContainer.innerHTML = '';

  // 创建新热区
  data.hotspots.forEach(hs => {
    const el = document.createElement('div');
    el.className = 'hotspot';
    el.style.left = hs.left + '%';
    el.style.top = hs.top + '%';
    el.style.width = hs.width + '%';
    el.style.height = hs.height + '%';
    el.title = hs.label;

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      showPanel(hs.title, hs.text);
    });

    hotspotsContainer.appendChild(el);
  });

  // 提示淡出
  setTimeout(() => hint.classList.add('fade'), 2500);
}

function showPanel(title, text) {
  panelTitle.textContent = title;
  panelContent.textContent = text;
  overlay.classList.remove('hidden');
}

function hidePanel() {
  overlay.classList.add('hidden');
}

// 事件绑定
document.getElementById('prev-btn').addEventListener('click', () => {
  loadImage((currentIndex - 1 + images.length) % images.length);
});

document.getElementById('next-btn').addEventListener('click', () => {
  loadImage((currentIndex + 1) % images.length);
});

document.getElementById('close-btn').addEventListener('click', hidePanel);
overlay.addEventListener('click', (e) => {
  if (e.target === overlay) hidePanel();
});

// 初始化
window.onload = () => {
  if (images.length > 0) {
    loadImage(0);
  } else {
    imageCounter.textContent = '请先添加图片';
  }
};
