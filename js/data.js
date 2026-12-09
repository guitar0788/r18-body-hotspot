// 自动生成的图片列表（根据你上传的文件）
// 热区数据优先从 localStorage 读取（编辑器保存的），没有则使用默认模板

const imageFiles = [
  // 这里会在运行时动态补充，或者你可以把文件名加进来
];

// 默认热区模板（当图片还没有自定义热区时使用）
const defaultHotspots = [
  {
    id: "foot",
    label: "脚掌",
    left: 5, top: 10, width: 55, height: 70,
    title: "肿胀脚掌",
    text: "整只脚肿得发亮，皮肤紧绷。用力揉按脚心，能感觉到里面又热又软。疼痛让他脚趾蜷曲，却因为肿胀怎么也蜷不紧。"
  },
  {
    id: "toes",
    label: "脚趾",
    left: 15, top: 5, width: 40, height: 25,
    title: "肿胀脚趾",
    text: "脚趾挤在一起，肿得发紫。用手指强行掰开趾缝，能看到里面湿热的嫩肉。含进去吸的时候，他整条腿都会绷紧。"
  },
  {
    id: "cast",
    label: "石膏",
    left: 50, top: 30, width: 45, height: 50,
    title: "石膏",
    text: "厚厚的石膏固定着受伤的部位，边缘已经磨出毛边。用手指沿着边缘抠进去，能摸到里面湿热的皮肤。"
  }
];

// 构建 images 数组
function buildImages() {
  // 从 localStorage 读取用户编辑过的数据
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem('hotspot_data') || '{}');
  } catch(e) {}

  // 这里先用一个基础列表，实际使用时会通过编辑器不断完善
  // 为了让系统能跑起来，我们先创建一个动态加载逻辑
  const list = [];

  // 如果你知道具体文件名，可以在这里手动添加
  // 或者依靠编辑器来管理

  // 临时：让系统至少能工作
  // 实际项目中建议把所有文件名列出来
  const knownFiles = Object.keys(saved);
  
  if (knownFiles.length > 0) {
    knownFiles.forEach((filename, i) => {
      list.push({
        src: `assets/images/${filename}`,
        name: saved[filename].name || `图片 ${i+1}`,
        hotspots: saved[filename].hotspots || JSON.parse(JSON.stringify(defaultHotspots))
      });
    });
  }

  // 如果 localStorage 是空的，就返回空数组，让用户先去编辑器添加
  return list;
}

let images = buildImages();

// 供编辑器使用的保存函数
function saveHotspotData(data) {
  try {
    localStorage.setItem('hotspot_data', JSON.stringify(data));
    images = buildImages(); // 刷新
    return true;
  } catch(e) {
    console.error(e);
    return false;
  }
}

function getHotspotData() {
  try {
    return JSON.parse(localStorage.getItem('hotspot_data') || '{}');
  } catch(e) {
    return {};
  }
}
