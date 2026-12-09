let currentIndex = 0;
let currentHotspots = [];
let activeHsIndex = -1;
let isDragging = false;
let isResizing = false;
let startX, startY, startLeft, startTop, startW, startH;

const editorImage = document.getElementById('editor-image');
const editorHotspots = document.getElementById('editor-hotspots');
const editorCounter = document.getElementById('editor-counter');
const editForm = document.getElementById('edit-form');
const hsTitle = document.getElementById('hs-title');
const hsLabel = document.getElementById('hs-label');
const hsText = document.getElementById('hs-text');

// 使用 data.js 里的完整图片列表
let allFilenames = [];

function refreshFileList() {
  // 优先使用 data.js 导出的 imageFiles
  if (typeof imageFiles !== 'undefined' && imageFiles.length) {
    allFilenames = imageFiles.slice();
  } else if (typeof allImageFiles !== 'undefined' && allImageFiles.length) {
    allFilenames = allImageFiles.slice();
  } else {
    // 兜底：从已保存数据取
    const saved = getHotspotData();
    allFilenames = Object.keys(saved);
  }
}

function loadEditorImage(index) {
  if (allFilenames.length === 0) {
    editorCounter.textContent = '0 / 0';
    editorImage.src = '';
    editorHotspots.innerHTML = '';
    return;
  }
  if (index < 0) index = allFilenames.length - 1;
  if (index >= allFilenames.length) index = 0;
  currentIndex = index;

  const filename = allFilenames[index];
  const saved = getHotspotData();
  const data = saved[filename] || { 
    name: filename, 
    hotspots: JSON.parse(JSON.stringify(defaultHotspots)) 
  };

  editorImage.src = 'assets/images/' + filename;
  editorCounter.textContent = (index + 1) + ' / ' + allFilenames.length;
  currentHotspots = JSON.parse(JSON.stringify(data.hotspots || defaultHotspots));
  activeHsIndex = -1;
  renderEditorHotspots();
  hideForm();
}

function renderEditorHotspots() {
  editorHotspots.innerHTML = '';
  currentHotspots.forEach((hs, i) => {
    const el = document.createElement('div');
    el.className = 'editor-hs' + (i === activeHsIndex ? ' active' : '');
    el.style.left = hs.left + '%';
    el.style.top = hs.top + '%';
    el.style.width = hs.width + '%';
    el.style.height = hs.height + '%';
    el.dataset.index = i;

    const handle = document.createElement('div');
    handle.className = 'resize-handle';
    el.appendChild(handle);

    el.addEventListener('touchstart', (e) => {
      e.stopPropagation();
      activeHsIndex = i;
      renderEditorHotspots();
      showForm(currentHotspots[i]);

      const touch = e.touches[0];

      if (e.target.classList.contains('resize-handle')) {
        isResizing = true;
        startX = touch.clientX;
        startY = touch.clientY;
        startW = currentHotspots[i].width;
        startH = currentHotspots[i].height;
      } else {
        isDragging = true;
        startX = touch.clientX;
        startY = touch.clientY;
        startLeft = currentHotspots[i].left;
        startTop = currentHotspots[i].top;
      }
    }, {passive: false});

    editorHotspots.appendChild(el);
  });
}

function showForm(hs) {
  editForm.classList.remove('hidden');
  hsTitle.value = hs.title || '';
  hsLabel.value = hs.label || '';
  hsText.value = hs.text || '';
}

function hideForm() {
  editForm.classList.add('hidden');
  activeHsIndex = -1;
}

function updateActiveFromForm() {
  if (activeHsIndex < 0) return;
  currentHotspots[activeHsIndex].title = hsTitle.value;
  currentHotspots[activeHsIndex].label = hsLabel.value;
  currentHotspots[activeHsIndex].text = hsText.value;
}

hsTitle.addEventListener('input', updateActiveFromForm);
hsLabel.addEventListener('input', updateActiveFromForm);
hsText.addEventListener('input', updateActiveFromForm);

// 拖动 / 缩放
document.addEventListener('touchmove', (e) => {
  if (!isDragging && !isResizing) return;
  if (activeHsIndex < 0) return;
  e.preventDefault();

  const touch = e.touches[0];
  const rect = editorHotspots.getBoundingClientRect();
  const dx = ((touch.clientX - startX) / rect.width) * 100;
  const dy = ((touch.clientY - startY) / rect.height) * 100;

  const hs = currentHotspots[activeHsIndex];

  if (isDragging) {
    hs.left = Math.max(0, Math.min(100 - hs.width, startLeft + dx));
    hs.top = Math.max(0, Math.min(100 - hs.height, startTop + dy));
  } else if (isResizing) {
    hs.width = Math.max(8, Math.min(100 - hs.left, startW + dx));
    hs.height = Math.max(8, Math.min(100 - hs.top, startH + dy));
  }

  renderEditorHotspots();
}, {passive: false});

document.addEventListener('touchend', () => {
  isDragging = false;
  isResizing = false;
});

// 添加热区
document.getElementById('add-hotspot').addEventListener('click', () => {
  const newHs = {
    id: 'hs_' + Date.now(),
    label: '新热区',
    left: 30, top: 30, width: 30, height: 25,
    title: '新热区',
    text: ''
  };
  currentHotspots.push(newHs);
  activeHsIndex = currentHotspots.length - 1;
  renderEditorHotspots();
  showForm(newHs);
});

// 删除热区
document.getElementById('delete-hotspot').addEventListener('click', () => {
  if (activeHsIndex < 0) return;
  currentHotspots.splice(activeHsIndex, 1);
  activeHsIndex = -1;
  renderEditorHotspots();
  hideForm();
});

// 保存当前图片的热区
document.getElementById('save-btn').addEventListener('click', () => {
  if (allFilenames.length === 0) {
    alert('没有图片');
    return;
  }
  updateActiveFromForm();
  const filename = allFilenames[currentIndex];
  const saved = getHotspotData();
  saved[filename] = {
    name: filename,
    hotspots: currentHotspots
  };
  if (saveHotspotData(saved)) {
    // 同步更新全局 images
    if (typeof buildImages === 'function') {
      images = buildImages();
    }
    const btn = document.getElementById('save-btn');
    btn.textContent = '已保存';
    setTimeout(() => btn.textContent = '保存', 1500);
    if (navigator.vibrate) navigator.vibrate(50);
  } else {
    alert('保存失败');
  }
});

// 切换图片
document.getElementById('prev-img').addEventListener('click', () => loadEditorImage(currentIndex - 1));
document.getElementById('next-img').addEventListener('click', () => loadEditorImage(currentIndex + 1));

// 初始化
window.onload = () => {
  refreshFileList();

  if (allFilenames.length === 0) {
    editorCounter.textContent = '0 / 0';
    alert('没有找到图片列表，请检查 data.js');
  } else {
    loadEditorImage(0);
  }
};
