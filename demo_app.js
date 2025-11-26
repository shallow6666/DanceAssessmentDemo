/**
 * Dance Assessment Demo (Pure Frontend Replica)
 * Mirrors the original workflow with fully simulated data and interactions.
 */

// ============================================================================
// Configuration & Demo Data
// ============================================================================

const CONFIG = {
  MAX_FILE_SIZE: 500 * 1024 * 1024, // 500MB
  POSE_STEPS: [
    { delay: 400, percent: 15, message: '初始化模型...' },
    { delay: 550, percent: 40, message: '检测人物...' },
    { delay: 650, percent: 68, message: '提取3D骨骼点...' },
    { delay: 450, percent: 82, message: '后处理中...' },
    { delay: 380, percent: 93, message: '生成关键点序列...' }
  ],
  ASSESS_STEPS: [
    { delay: 400, percent: 25, message: '加载专家与学习者数据...' },
    { delay: 520, percent: 42, message: '执行 ST-GCN 特征提取...' },
    { delay: 610, percent: 58, message: '进行 OSPA 最优匹配...' },
    { delay: 540, percent: 73, message: '计算 DTW 动态时间规整...' },
    { delay: 520, percent: 88, message: '分析身体部位误差...' }
  ]
};

const DEMO_VIDEOS = {
  expert: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  learner: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/bee.mp4',
  overlay: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/forest.mp4'
};

const DEMO_POSE_JSON_PATH = {
  expert: 'mock://pose/expert_pose.json',
  learner: 'mock://pose/learner_pose.json'
};

const REPORT_IMAGE_RULE = {
  directory: 'source/demo_static/report_image',
  prefix: 'component_errors_L',
  extension: '.png',
  maxCount: 3
};

const VIDEO_MANIFEST_PATH = 'source/video_manifest.json';

const DEMO_ASSESSMENT_TEMPLATE = {
  is_multi_learner: true,
  learners: [
    {
      learner_id: 0,
      overall_score: 91.8,
      execution_quality: 0.93,
      dtw_distance: 0.82,
      temporal_alignment_cost: 0.31,
      component_errors: {
        left_arm: 0.18,
        right_arm: 0.22,
        left_leg: 0.25,
        right_leg: 0.28,
        torso: 0.19
      },
      feedback_suggestions: [
        '左臂动作幅度基本到位，可保持当前训练节奏。',
        '注意右臂高举时的肘部角度，略有外展。',
        '整体节奏感优秀，可适当强化躯干稳定性训练。'
      ]
    },
    {
      learner_id: 1,
      overall_score: 84.6,
      execution_quality: 0.86,
      dtw_distance: 1.18,
      temporal_alignment_cost: 0.47,
      component_errors: {
        left_arm: 0.32,
        right_arm: 0.36,
        left_leg: 0.41,
        right_leg: 0.44,
        torso: 0.29
      },
      feedback_suggestions: [
        '右臂上举速度偏慢，可配合 metronome 训练节拍。',
        '下肢步伐略显僵硬，建议加入柔韧与力量结合练习。',
        '转体时注意核心收紧，避免重心漂移。'
      ]
    },
    {
      learner_id: 2,
      overall_score: 77.9,
      execution_quality: 0.78,
      dtw_distance: 1.46,
      temporal_alignment_cost: 0.63,
      component_errors: {
        left_arm: 0.48,
        right_arm: 0.52,
        left_leg: 0.57,
        right_leg: 0.61,
        torso: 0.43
      },
      feedback_suggestions: [
        '起始动作延迟明显，需要加强节拍预判能力。',
        '下肢支撑不稳，建议配合平衡训练提升核心控制。',
        '尝试分段拆解组合动作，逐步提升上肢的协调度。'
      ]
    }
  ]
};

// ============================================================================
// Internationalization
// ============================================================================

const STORED_LANGUAGE = typeof localStorage !== 'undefined' ? localStorage.getItem('demo_language') : null;
const DEFAULT_LANGUAGE =
  STORED_LANGUAGE === 'en' || STORED_LANGUAGE === 'zh'
    ? STORED_LANGUAGE
    : (typeof navigator !== 'undefined' && (navigator.language || '').toLowerCase().startsWith('en')
      ? 'en'
      : 'zh');

const TRANSLATION_MAP = {
  '舞蹈动作评估系统': 'Dance Motion Assessment System',
  '中文 / EN': '中文 / EN',
  '上传分析': 'Upload & Analyze',
  '帮助中心': 'Help Center',
  '帮助': 'Help',
  '切换到英文': 'Switch to English',
  '切换到中文': 'Switch to Chinese',
  '多学习者舞蹈动作质量': 'Multi-learner dance quality',
  '智能评估平台': 'Intelligent assessment platform',
  '基于时空图神经网络(ST-GCN)与最优优先模式分配(OSPA)的专业舞蹈教学评估系统。上传专家与学习者视频,自动提取3D骨骼点并进行动作质量分析。':
    'A professional dance evaluation system powered by ST-GCN and OSPA. Upload expert and learner videos to auto-extract 3D skeletons and analyze motion quality.',
  '系统介绍': 'System Overview',
  '本系统通过先进的3D姿态估计与时空分析技术,为舞蹈教学提供客观、精准的动作质量评估。':
    'The system uses advanced 3D pose estimation and spatiotemporal analysis to deliver objective, precise motion-quality evaluation for dance teaching.',
  '核心技术:RTMW3D、133关键点全身3D姿态识别': 'Core tech: RTMW3D, 133-keypoint full-body 3D pose recognition',
  '时空图卷积:时空图神经网络特征提取与理解': 'Spatiotemporal GCN: feature extraction and interpretation',
  'OSPA:基于最优子模式分配的最佳匹配与量化评分': 'OSPA: optimal matching and scoring via optimal subpattern assignment',
  'DTW:动态时间规整对齐实时序列数据': 'DTW: dynamic time warping for real-time sequence alignment',
  '下方评估流程用于模拟展示基于标准动作序列的评分结果与简单评分可视化。':
    'The flow below simulates scoring based on reference sequences with simple visualization.',
  '核心技术': 'Core Techniques',
  'RTMW3D: 133关键点全身3D姿态识别': 'RTMW3D: full-body 3D pose with 133 keypoints',
  'ST-GCN: 时空图卷积特征提取与理解': 'ST-GCN: spatiotemporal GCN feature extraction and understanding',
  'OSPA: 基于最优子模式分配的最佳匹配与量化评分': 'OSPA: optimal matching and scoring via optimal subpattern assignment',
  'DTW: 动态时间规整对齐实时序列': 'DTW: dynamic time warping for sequence alignment',
  '评估流程': 'Evaluation Flow',
  '视频上传 → 人物检测与追踪': 'Video upload → Person detection & tracking',
  '骨骼点提取 → 多态点标准化': 'Keypoint extraction → Multi-view normalization',
  '特征理解 → 相态四配': 'Feature understanding → Phase alignment',
  'DTW对齐 → 评分计算 → 分评': 'DTW alignment → Scoring → Breakdown',
  '输出结果': 'Output',
  '整体评分 (0-100分)': 'Overall score (0-100)',
  '身体部位误差分析': 'Body-part error analysis',
  '时间同步质量曲线': 'Temporal alignment curve',
  '可解释性反馈建议': 'Explainable feedback suggestions',
  '视频上传': 'Video Upload',
  '参考视频（专家模板）': 'Reference video (expert template)',
  '专家示例库': 'Expert library',
  '尚未选择视频': 'No video selected',
  '选择视频': 'Choose video',
  '选择后将在此处展示预览': 'Preview will appear here after selection',
  '可随时切换不同示例': 'Switch between examples anytime',
  '重置': 'Reset',
  '点击此区域打开内置专家视频库，选择后将在上方展示预览。':
    'Click to open the built-in expert library; preview shows above after selection.',
  '上传专家骨骼 JSON': 'Upload expert skeleton JSON',
  '尚未选择 JSON 文件': 'No JSON file selected',
  '未上传': 'Not uploaded',
  '提取特征': 'Extract features',
  '待分析视频（学习者）': 'Video to analyze (learner)',
  '学习者示例库': 'Learner library',
  '点击此区域打开内置学习者视频库，选择后将在上方展示预览。':
    'Click to open the built-in learner library; preview shows above after selection.',
  '上传学习者骨骼 JSON': 'Upload learner skeleton JSON',
  '处理中...': 'Processing...',
  '准备中...': 'Preparing...',
  '专家视频 - 骨骼点可视化': 'Expert video - skeleton view',
  '您的浏览器不支持视频播放。': 'Your browser does not support video playback.',
  '等待骨骼点提取...': 'Waiting for skeleton extraction...',
  '学习者视频 - 骨骼点可视化': 'Learner video - skeleton view',
  '开始分析': 'Start analysis',
  '分析结果': 'Analysis results',
  '总体评分': 'Overall score',
  '匹配质量': 'Matching quality',
  '相似度': 'Similarity',
  '对齐精度': 'Alignment accuracy',
  '分区误差分析': 'Regional error analysis',
  '时间序列误差曲线': 'Temporal error curve',
  '关节错误可视化': 'Joint error visualization',
  '当前: 学习者 L{index}': 'Current: Learner L{index}',
  '当前: 学习者 L1': 'Current: Learner L1',
  '改进建议': 'Recommendations',
  '下载JSON结果': 'Download JSON',
  '重新分析': 'Analyze again',
  '所有学习者叠加视频': 'Overlay video for all learners',
  '学习者动作叠加对比': 'Learner motion overlay comparison',
  '此视频展示了学习者的错误关节，便于分析各学习者与专家动作的差异。':
    'This video highlights learner joint errors to compare them with the expert.',
  '专业的舞蹈教学评估工具，提供高效、准确的动作质量分析与反馈服务。':
    'A professional dance evaluation tool delivering efficient, accurate motion analysis and feedback.',
  '快速链接': 'Quick links',
  '使用教程': 'Tutorial',
  '常见问题': 'FAQ',
  '陕西师范大学 |': 'Shaanxi Normal University |',
  '初始化模型...': 'Initializing model...',
  '检测人物...': 'Detecting people...',
  '提取3D骨骼点...': 'Extracting 3D skeleton points...',
  '后处理中...': 'Post-processing...',
  '生成关键点序列...': 'Generating keypoint sequence...',
  '加载专家与学习者数据...': 'Loading expert and learner data...',
  '执行 ST-GCN 特征提取...': 'Running ST-GCN feature extraction...',
  '进行 OSPA 最优匹配...': 'Running OSPA optimal matching...',
  '计算 DTW 动态时间规整...': 'Computing DTW alignment...',
  '分析身体部位误差...': 'Analyzing body-part errors...',
  '左臂动作幅度基本到位，可保持当前训练节奏。': 'Left arm range is on point; keep the current training pace.',
  '注意右臂高举时的肘部角度，略有外展。':
    'Mind the elbow angle when raising the right arm; there is slight external rotation.',
  '整体节奏感优秀，可适当强化躯干稳定性训练。': 'Great rhythm overall; add some core-stability practice.',
  '右臂上举速度偏慢，可配合 metronome 训练节拍。':
    'Right arm lift is a bit slow; practice with a metronome to tighten timing.',
  '下肢步伐略显僵硬，建议加入柔韧与力量结合练习。':
    'Lower-limb steps feel stiff; add flexibility plus strength drills.',
  '转体时注意核心收紧，避免重心漂移。': 'Engage the core during turns to avoid center-of-mass drift.',
  '起始动作延迟明显，需要加强节拍预判能力。': 'Starting action is noticeably delayed; improve beat anticipation.',
  '下肢支撑不稳，建议配合平衡训练提升核心控制。':
    'Lower-body support is unstable; pair balance training to boost core control.',
  '尝试分段拆解组合动作，逐步提升上肢的协调度。':
    'Break combo moves into segments to gradually improve upper-body coordination.',
  '无法加载内置视频列表': 'Unable to load the built-in video list',
  '暂无{role}示例视频': 'No {role} sample videos',
  '选择专家示例视频': 'Choose an expert sample video',
  '选择学习者示例视频': 'Choose a learner sample video',
  '视频 {index}': 'Video {index}',
  '{count} 名学习者': '{count} learner(s)',
  '请使用该示例视频体验完整流程': 'Use this sample video to experience the full flow',
  '{displayName} 缩略图': '{displayName} thumbnail',
  '点击选择': 'Click to select',
  '已选中': 'Selected',
  '已选择: {name}': 'Selected: {name}',
  '仅支持 JSON 文件': 'JSON files only',
  '未选择': 'Not selected',
  '文件过大! 最大支持 {size}': 'File too large! Max allowed {size}',
  'JSON 已加载: {name}': 'JSON loaded: {name}',
  'JSON 文件已加载': 'JSON file loaded',
  '骨骼点提取中': 'Skeleton extraction',
  '{role}骨骼点提取完成': '{role} skeleton extraction complete',
  '开始骨骼点提取...': 'Starting skeleton extraction...',
  '骨骼点提取完成': 'Skeleton extraction finished',
  '错误: {message}': 'Error: {message}',
  '骨骼点提取失败: {message}': 'Skeleton extraction failed: {message}',
  '未找到对应的骨骼视频': 'No matching skeleton video found',
  '评估计算中': 'Assessment in progress',
  '准备评估环境...': 'Preparing assessment environment...',
  '评估完成': 'Assessment finished',
  '评估完成！': 'Assessment completed!',
  '准备评估': 'Preparing assessment',
  '整理输入...': 'Sorting inputs...',
  '校验数据一致性...': 'Checking data consistency...',
  '评估失败: {message}': 'Assessment failed: {message}',
  '学习者': 'Learner',
  '专家': 'Expert',
  '时间误差': 'Temporal error',
  '误差值': 'Error value',
  '误差 (rad)': 'Error (rad)',
  '误差': 'Error',
  '暂无具体改进建议': 'No concrete suggestions yet',
  '加载中...': 'Loading...',
  '暂无可展示图片': 'No images to display',
  '图片加载失败': 'Image failed to load',
  '确认要重置并重新开始新的演示吗？': 'Are you sure you want to reset and start a new demo?',
  '内置视频列表尚未加载，请稍后再试。': 'Built-in video list is not loaded yet, please try again later.',
  '专家示例视频（video2）': 'Expert sample video (video2)',
  '标准示范动作演示': 'Standard demonstration',
  '学习者示例（单人）': 'Learner sample (single)',
  '包含 1 名学习者的示例视频': 'Sample video with 1 learner',
  '学习者示例（三人）': 'Learner sample (three people)',
  '包含 3 名学习者的示例视频': 'Sample video with 3 learners',
  '学习者示例（双人）': 'Learner sample (two people)',
  '包含 2 名学习者的示例视频': 'Sample video with 2 learners',
  'video16 叠加示例': 'video16 overlay example',
  'video44 叠加示例': 'video44 overlay example',
  'video48 叠加示例': 'video48 overlay example',
  '左臂': 'Left arm',
  '右臂': 'Right arm',
  '左腿': 'Left leg',
  '右腿': 'Right leg',
  '躯干': 'Torso'
};

const I18N_LOOKUP = Object.entries(TRANSLATION_MAP).reduce((acc, [zh, en]) => {
  acc[zh] = { zh, en };
  acc[en] = { zh, en };
  return acc;
}, {});

// ============================================================================
// State Management
// ============================================================================

const STATE = {
  expertFile: null,
  learnerFile: null,
  expertJsonPath: null,
  learnerJsonPath: null,
  expertVideoPath: null,
  learnerVideoPath: null,
  expertSkeletonVideoPath: null,
  learnerSkeletonVideoPath: null,
  overlayVideoPath: null,
  learnerCount: 1,
  learnerReportImages: getReportImagesForCount(1),
  assessmentResult: null,
  language: DEFAULT_LANGUAGE
};

let componentChart = null;
let temporalChart = null;
let currentLearnerData = null;
let currentLearnerIndex = 0;
let videoManifestData = null;
let currentPickerType = null;

function formatWithReplacements(text, replacements = {}) {
  if (!text) return '';
  return text.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(replacements || {}, key) ? replacements[key] : match
  );
}

function translateString(input, replacements = {}, lang = STATE.language) {
  if (input === null || input === undefined) return '';
  const key = String(input);
  const entry = I18N_LOOKUP[key];
  const base = entry ? entry[lang] || entry.zh || key : key;
  return formatWithReplacements(base, replacements);
}

function translateStaticText(lang = STATE.language) {
  if (typeof document === 'undefined') return;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node?.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE') return NodeFilter.FILTER_REJECT;
      const trimmed = node.nodeValue.trim();
      if (!trimmed) return NodeFilter.FILTER_REJECT;
      return I18N_LOOKUP[trimmed] ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }
  });

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    const translated = translateString(trimmed, {}, lang);
    if (translated === trimmed) continue;
    const leading = raw.match(/^\s*/)?.[0] || '';
    const trailing = raw.match(/\s*$/)?.[0] || '';
    node.nodeValue = `${leading}${translated}${trailing}`;
  }

  document.title = translateString('舞蹈动作评估系统', {}, lang);
}

function updateLanguageToggleUI() {
  const label = $('languageToggleLabel');
  if (label) {
    label.textContent = STATE.language === 'en' ? 'EN / 中文' : '中文 / EN';
  }
  const toggle = $('languageToggle');
  if (toggle) {
    const titleKey = STATE.language === 'en' ? '切换到中文' : '切换到英文';
    const titleText = translateString(titleKey);
    toggle.title = titleText;
    toggle.setAttribute('aria-label', titleText);
  }
}


function safeParseJSON(value, fallback = {}) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function translateStatusElements() {
  ['expertStatus', 'learnerStatus'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    const key = el.dataset?.i18nKey;
    const replacements = safeParseJSON(el.dataset?.i18nReplacements, {});
    if (key) {
      el.textContent = translateString(key, replacements);
    } else {
      const trimmed = el.textContent?.trim();
      if (I18N_LOOKUP[trimmed]) {
        el.textContent = translateString(trimmed);
      }
    }
  });
}

function translateProgressElements() {
  const titleEl = $('progressTitle');
  const messageEl = $('progressMessage');

  if (titleEl?.dataset?.i18nKey) {
    titleEl.textContent = translateString(
      titleEl.dataset.i18nKey,
      safeParseJSON(titleEl.dataset.i18nReplacements, {})
    );
  }
  if (messageEl?.dataset?.i18nKey) {
    messageEl.textContent = translateString(
      messageEl.dataset.i18nKey,
      safeParseJSON(messageEl.dataset.i18nReplacements, {})
    );
  }
}

function refreshLanguageSensitiveUI() {
  translateStaticText(STATE.language);
  updateLanguageToggleUI();
  translateStatusElements();
  translateProgressElements();
  updateSelectedLabel('expert', STATE.expertVideoPath && getVideoDisplayName('expert', STATE.expertVideoPath));
  updateSelectedLabel('learner', STATE.learnerVideoPath && getVideoDisplayName('learner', STATE.learnerVideoPath));

  if (currentLearnerData) {
    const learners = currentLearnerData.learners || [];
    if (learners.length) {
      const targetIndex = Math.min(currentLearnerIndex, learners.length - 1);
      generateLearnerTabs(learners);
      switchToLearner(targetIndex, { skipScroll: true });
    }
  }

  if (currentPickerType) {
    renderVideoOptions(currentPickerType);
  }
}

function applyLanguage(lang = 'zh') {
  STATE.language = lang === 'en' ? 'en' : 'zh';
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('demo_language', STATE.language);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = STATE.language === 'en' ? 'en' : 'zh-CN';
  }
  refreshLanguageSensitiveUI();
}


// ============================================================================
// Utility Functions
// ============================================================================

function $(id) {
  return document.getElementById(id);
}

function show(id) {
  $(id)?.classList.remove('hidden');
}

function hide(id) {
  $(id)?.classList.add('hidden');
}

function showElement(el) {
  el?.classList.remove('hidden');
}

function hideElement(el) {
  el?.classList.add('hidden');
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function isVideoFile(filename) {
  return /\.(mp4|mov|avi|mkv)$/i.test(filename || '');
}

function isJsonFile(filename) {
  return /\.json$/i.test(filename || '');
}

function getReportImagesForCount(count = 1) {
  const desired = Math.max(1, Number(count) || 1);
  const limit = REPORT_IMAGE_RULE.maxCount
    ? Math.min(desired, REPORT_IMAGE_RULE.maxCount)
    : desired;
  const images = [];
  for (let i = 1; i <= limit; i++) {
    images.push(`${REPORT_IMAGE_RULE.directory}/${REPORT_IMAGE_RULE.prefix}${i}${REPORT_IMAGE_RULE.extension}`);
  }
  return images;
}

function deriveBoneVideoPath(videoPath, type) {
  if (!videoPath) return null;
  const normalizedPath = videoPath.replace(/\\/g, '/');
  const folder = type === 'expert' ? 'expert' : 'learner';
  const boneFolder = type === 'expert' ? 'bone_expert' : 'bone_learner';

  if (!normalizedPath.includes(`/${folder}/`)) return null;

  const fileName = normalizedPath.split('/').pop();
  if (!fileName) return null;

  const dotIndex = fileName.lastIndexOf('.');
  const baseName = dotIndex > -1 ? fileName.slice(0, dotIndex) : fileName;
  const extension = dotIndex > -1 ? fileName.slice(dotIndex).toLowerCase() : '.mp4';
  const boneFileName = `${baseName}_bone${extension}`;

  const targetPath = normalizedPath.replace(`/${folder}/`, `/${boneFolder}/`);
  return targetPath.replace(/[^/]+$/, boneFileName);
}

function resolveSkeletonPath(type, info, fallbackVideoPath) {
  if (info?.skeleton_path) return info.skeleton_path;
  return deriveBoneVideoPath(fallbackVideoPath, type);
}

function normalizeVideoKey(input = '') {
  const fileName = (input || '').replace(/\\/g, '/').split('/').pop() || '';
  return fileName.replace(/\.[^.]+$/, '').replace(/(_bone|_aqa)$/i, '');
}

function deriveOverlayVideoPath(learnerVideoPath) {
  if (!learnerVideoPath) return null;
  const normalized = learnerVideoPath.replace(/\\/g, '/');
  const match = normalized.match(/\/learner\/([^/]+?)(\.[^.]+)?$/);
  if (!match) return null;

  const baseName = match[1];
  const extension = match[2] || '.mp4';

  return normalized
    .replace('/learner/', '/overlay/')
    .replace(/[^/]+$/, `${baseName}_aqa${extension}`);
}

function findOverlayVideoPath(learnerVideoPath) {
  const overlays = videoManifestData?.overlay || [];
  const targetKey = normalizeVideoKey(learnerVideoPath);

  if (targetKey) {
    const matched = overlays.find((item) => {
      const source = item.source_video || item.source || item.filename || item.path;
      return normalizeVideoKey(source) === targetKey;
    });
    if (matched?.path) return matched.path;
  }

  const derived = deriveOverlayVideoPath(learnerVideoPath);
  if (derived) return derived;

  return overlays[0]?.path || null;
}

function setVideoSource(videoEl, source) {
  if (!videoEl || !source) return;
  videoEl.src = source;
  const childSource = videoEl.querySelector('source');
  if (childSource) {
    childSource.src = source;
  }
  videoEl.load();
}

function setProgress(percent, title, message, replacements = {}) {
  const progressBar = $('progressBar');
  const progressPercent = $('progressPercent');
  const progressTitle = $('progressTitle');
  const progressMessage = $('progressMessage');

  if (progressBar) progressBar.style.width = `${percent}%`;
  if (progressPercent) progressPercent.textContent = `${Math.round(percent)}%`;
  if (progressTitle) {
    progressTitle.textContent = translateString(title, replacements);
    progressTitle.dataset.i18nKey = title || '';
    progressTitle.dataset.i18nReplacements = JSON.stringify(replacements || {});
  }
  if (progressMessage) {
    progressMessage.textContent = translateString(message, replacements);
    progressMessage.dataset.i18nKey = message || '';
    progressMessage.dataset.i18nReplacements = JSON.stringify(replacements || {});
  }
}

function updateStatus(statusId, message, type = 'info', replacements = {}) {
  const el = $(statusId);
  if (!el) return;

  el.textContent = translateString(message, replacements);
  el.dataset.i18nKey = message || '';
  el.dataset.i18nReplacements = JSON.stringify(replacements || {});
  el.className = 'text-xs';

  switch (type) {
    case 'success':
      el.classList.add('text-success');
      break;
    case 'error':
      el.classList.add('text-danger');
      break;
    case 'warning':
      el.classList.add('text-warning');
      break;
    default:
      el.classList.add('text-dark/50');
  }
}

function generateTemporalErrors(seed, base = 0.25, length = 80) {
  const errors = [];
  const random = (() => {
    let value = Math.sin(seed + 1) * 10000;
    return () => {
      value = Math.sin(value) * 10000;
      return value - Math.floor(value);
    };
  })();

  for (let i = 0; i < length; i++) {
    const noise = (random() - 0.5) * base * 0.6;
    const oscillation = Math.sin((i / 10) + seed) * base * 0.4;
    const value = Math.abs(base + noise + oscillation);
    errors.push(Number(value.toFixed(3)));
  }

  return errors;
}

function generateDemoAssessment(learnerCount = 1) {
  const data = cloneData(DEMO_ASSESSMENT_TEMPLATE);
  const baseLearners = data.learners || [];
  const totalLearners = Math.max(
    1,
    Math.min(Number(learnerCount) || 1, baseLearners.length || learnerCount)
  );

  data.learners = [];

  for (let i = 0; i < totalLearners; i++) {
    const templateLearner = cloneData(baseLearners[i % baseLearners.length]);
    templateLearner.learner_id = i;
    data.learners.push(templateLearner);
  }

  data.learners.forEach((learner, idx) => {
    const avgComponentError =
      Object.values(learner.component_errors).reduce((sum, val) => sum + val, 0) /
      Object.keys(learner.component_errors).length;
    learner.temporal_errors = generateTemporalErrors(idx + 1, avgComponentError * 0.8, 90);
  });

  const scores = data.learners.map((l) => l.overall_score);
  const averageScore = scores.reduce((sum, val) => sum + val, 0) / scores.length;
  data.is_multi_learner = totalLearners > 1;
  data.num_learners = totalLearners;
  data.generated_at = new Date().toISOString();
  data.overall_statistics = {
    average_score: Number(averageScore.toFixed(1)),
    best_score: Math.max(...scores),
    worst_score: Math.min(...scores)
  };

  return data;
}

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function updateSkeletonSectionVisibility() {
  const expertReady = !!STATE.expertVideoPath;
  const learnerReady = !!STATE.learnerVideoPath;

  if (expertReady && learnerReady) {
    show('skeletonVideoSection');
  } else {
    hide('skeletonVideoSection');
  }
}

function getEmbeddedVideoManifest() {
  const inlineManifest = $('embeddedVideoManifest');
  if (!inlineManifest) return null;
  try {
    const text = inlineManifest.textContent?.trim();
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.warn('Failed to parse embedded video manifest:', error);
    return null;
  }
}

async function loadVideoManifest() {
  const embedded = getEmbeddedVideoManifest();
  if (embedded) {
    videoManifestData = embedded;
    populateVideoSelectors();
  }

  try {
    const response = await fetch(`${VIDEO_MANIFEST_PATH}?t=${Date.now()}`);
    if (!response.ok) throw new Error('Video manifest unavailable');
    videoManifestData = await response.json();
    populateVideoSelectors();
  } catch (error) {
    console.error('Failed to load video manifest:', error);
    if (!embedded) {
      updateStatus('expertStatus', '无法加载内置视频列表', 'error');
    }
  }
}

function populateVideoSelectors() {
  if (!videoManifestData) return;
  updateSelectedLabel('expert');
  updateSelectedLabel('learner');
  if (videoManifestData.overlay?.length && videoManifestData.overlay[0].path) {
    const defaultOverlay = findOverlayVideoPath(STATE.learnerVideoPath) || videoManifestData.overlay[0].path;
    DEMO_VIDEOS.overlay = defaultOverlay;
    if (!STATE.overlayVideoPath) {
      STATE.overlayVideoPath = defaultOverlay;
    }
  }
}

function renderVideoOptions(type, containerId = 'videoPickerList') {
  const container = $(containerId);
  if (!container) return;

  const videos = videoManifestData?.[type] || [];
  container.innerHTML = '';

  if (!videos.length) {
    const empty = document.createElement('div');
    empty.className = 'w-full border border-dashed border-dark/20 rounded-xl p-6 text-center text-sm text-dark/50';
    const role = translateString(type === 'expert' ? '专家' : '学习者');
    empty.textContent = translateString('暂无{role}示例视频', { role });
    container.appendChild(empty);
    return;
  }

  if (containerId === 'videoPickerList') {
    const title = $('videoPickerTitle');
    if (title) {
      title.textContent = translateString(
        type === 'expert' ? '选择专家示例视频' : '选择学习者示例视频'
      );
    }
  }

  videos.forEach((video, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.path = video.path;
    button.dataset.type = type;
    button.className = getVideoOptionClass(type, video.path, containerId);
    const rawName =
      (STATE.language === 'en' && video.label_en) ||
      video.label ||
      video.filename ||
      translateString('视频 {index}', { index: index + 1 });
    const displayName = translateString(rawName, { index: index + 1 });
    const metaParts = [];
    if (type === 'learner' && video.num_learners) {
      metaParts.push(translateString('{count} 名学习者', { count: video.num_learners }));
    }
    const description =
      (STATE.language === 'en' && video.description_en) || video.description;
    if (description) {
      metaParts.push(translateString(description));
    }
    const detailText = metaParts.join(' · ') || translateString('请使用该示例视频体验完整流程');
    const thumbHtml = video.thumbnail
      ? `<img src="${video.thumbnail}" alt="${translateString('{displayName} 缩略图', { displayName })}" class="w-full h-full object-cover">`
      : `<i class="fa fa-play-circle text-4xl ${type === 'expert' ? 'text-accent' : 'text-secondary'}"></i>`;
    button.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <div>
          <p class="font-medium text-dark truncate">${displayName}</p>
          <p class="text-xs text-dark/40 truncate">${video.filename || video.path.split('/').pop()}</p>
        </div>
        <span class="video-option-badge text-xs px-2 py-0.5 rounded-full bg-dark/5 text-dark/50">${translateString('点击选择')}</span>
      </div>
      <div class="flex items-center justify-center h-24 bg-dark/5 rounded-xl mb-3 overflow-hidden">
        ${thumbHtml}
      </div>
      <p class="text-xs text-dark/50 text-left leading-snug">${detailText}</p>
    `;
    button.addEventListener('click', () => {
      handlePresetVideoSelection(type, video.path);
      if (containerId === 'videoPickerList') {
        closeVideoPicker();
      } else {
        markSelectedVideo(type, containerId);
      }
    });
    container.appendChild(button);
  });

  markSelectedVideo(type, containerId);
}

function getVideoOptionClass(type, path, containerId = 'videoPickerList') {
  const base = 'video-option-card w-full border rounded-2xl p-4 text-left transition-all duration-200 focus:outline-none';
  const currentPath = type === 'expert' ? STATE.expertVideoPath : STATE.learnerVideoPath;
  const selected = currentPath === path;
  const active = type === 'expert'
    ? 'border-accent/50 bg-accent/5 shadow-lg shadow-accent/10'
    : 'border-secondary/50 bg-secondary/5 shadow-lg shadow-secondary/10';
  const inactive = 'border-dark/10 hover:border-primary/30 hover:bg-primary/5';
  const containerStyle = containerId === 'videoPickerList' ? '' : 'h-full';
  return `${base} ${selected ? active : inactive} ${containerStyle}`.trim();
}

function markSelectedVideo(type, containerId = 'videoPickerList') {
  const container = $(containerId);
  if (!container) return;

  const currentPath = type === 'expert' ? STATE.expertVideoPath : STATE.learnerVideoPath;
  container.querySelectorAll('button[data-path]').forEach((btn) => {
    btn.className = getVideoOptionClass(type, btn.dataset.path);
    const badge = btn.querySelector('.video-option-badge');
    if (badge) {
      if (btn.dataset.path === currentPath) {
        badge.textContent = translateString('已选中');
        badge.className = 'video-option-badge text-xs px-2 py-0.5 rounded-full text-white ' +
          (type === 'expert' ? 'bg-accent' : 'bg-secondary');
      } else {
        badge.textContent = translateString('点击选择');
        badge.className = 'video-option-badge text-xs px-2 py-0.5 rounded-full bg-dark/5 text-dark/50';
      }
    }
  });
}

function updateSelectedLabel(type, name) {
  const labelId = type === 'expert' ? 'expertSelectedName' : 'learnerSelectedName';
  const label = $(labelId);
  if (label) {
    const text = name ? translateString(name) : translateString('尚未选择视频');
    label.textContent = text;
    if (name) {
      delete label.dataset.i18nKey;
      delete label.dataset.i18nReplacements;
    } else {
      label.dataset.i18nKey = '尚未选择视频';
      label.dataset.i18nReplacements = '{}';
    }
  }
}

function openVideoPicker(type) {
  if (!videoManifestData) {
    alert(translateString('内置视频列表尚未加载，请稍后再试。'));
    return;
  }
  currentPickerType = type;
  renderVideoOptions(type);
  const modal = $('videoPickerModal');
  if (modal) {
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }
}

function closeVideoPicker() {
  const modal = $('videoPickerModal');
  if (modal && !modal.classList.contains('hidden')) {
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
  currentPickerType = null;
}

function setupVideoPickerTriggers() {
  const expertTrigger = $('expertPickerTrigger');
  const learnerTrigger = $('learnerPickerTrigger');
  const closeBtn = $('videoPickerClose');
  const overlay = $('videoPickerOverlay');

  expertTrigger?.addEventListener('click', () => openVideoPicker('expert'));
  learnerTrigger?.addEventListener('click', () => openVideoPicker('learner'));
  closeBtn?.addEventListener('click', closeVideoPicker);
  overlay?.addEventListener('click', closeVideoPicker);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVideoPicker();
    }
  });

  setupInlinePreviewInteractions();
}

function setupInlinePreviewInteractions() {
  ['expertVideoPreview', 'learnerVideoPreview'].forEach((id) => {
    const videoEl = $(id);
    if (videoEl) {
      ['click', 'dblclick', 'mousedown', 'mouseup', 'touchstart'].forEach((eventName) => {
        videoEl.addEventListener(eventName, (event) => event.stopPropagation());
      });
    }
  });
}

function findVideoInfo(type, path) {
  if (!videoManifestData || !path) return null;
  const list = videoManifestData[type] || [];
  return list.find((item) => item.path === path) || null;
}

function getVideoDisplayName(type, path) {
  const info = findVideoInfo(type, path);
  const rawName = info?.label || info?.filename || (path ? path.split('/').pop() : '');
  if (!rawName) return null;
  return translateString(rawName);
}

// ============================================================================
// File Upload Handling
// ============================================================================

function handlePresetVideoSelection(type, videoPath) {
  const isExpert = type === 'expert';
  const placeholderId = isExpert ? 'expertPlaceholder' : 'learnerPlaceholder';
  const previewId = isExpert ? 'expertPreview' : 'learnerPreview';
  const fileNameId = isExpert ? 'expertFileName' : 'learnerFileName';
  const videoPreviewId = isExpert ? 'expertVideoPreview' : 'learnerVideoPreview';
  const jsonPreviewId = isExpert ? 'expertJsonPreview' : 'learnerJsonPreview';
  const statusId = isExpert ? 'expertStatus' : 'learnerStatus';
  const extractBtnId = isExpert ? 'expertExtractBtn' : 'learnerExtractBtn';

  if (!videoPath) {
    hide(previewId);
    show(placeholderId);
    hide(extractBtnId);

    if (isExpert) {
      STATE.expertFile = null;
      STATE.expertVideoPath = null;
      STATE.expertSkeletonVideoPath = null;
    } else {
      STATE.learnerFile = null;
      STATE.learnerVideoPath = null;
      STATE.learnerSkeletonVideoPath = null;
      STATE.overlayVideoPath = null;
      STATE.learnerCount = 1;
      STATE.learnerReportImages = getReportImagesForCount(1);
    }

    updateStatus(statusId, '未选择', 'info');
    checkReadyToAssess();
    updateSkeletonSectionVisibility();
    markSelectedVideo(type);
    return;
  }

  hide(placeholderId);
  show(previewId);
  show(videoPreviewId);

  const videoEl = $(videoPreviewId);
  setVideoSource(videoEl, videoPath);

  const info = findVideoInfo(isExpert ? 'expert' : 'learner', videoPath);
  const rawName = info?.label || info?.filename || videoPath.split('/').pop();
  const displayName = translateString(rawName);
  const fileNameEl = $(fileNameId);
  if (fileNameEl) fileNameEl.textContent = displayName;

  const pseudoFile = { name: videoPath.split('/').pop(), presetPath: videoPath };
  if (isExpert) {
    STATE.expertFile = pseudoFile;
    STATE.expertVideoPath = videoPath;
    STATE.expertJsonPath = null;
    STATE.expertSkeletonVideoPath = resolveSkeletonPath('expert', info, videoPath);
  } else {
    STATE.learnerFile = pseudoFile;
    STATE.learnerVideoPath = videoPath;
    STATE.learnerJsonPath = null;
    STATE.learnerSkeletonVideoPath = resolveSkeletonPath('learner', info, videoPath);
    STATE.overlayVideoPath = findOverlayVideoPath(videoPath);
    if (STATE.overlayVideoPath) {
      DEMO_VIDEOS.overlay = STATE.overlayVideoPath;
    }
    const detectedLearners = info?.num_learners || 1;
    const maxAllowed = REPORT_IMAGE_RULE.maxCount
      ? Math.min(detectedLearners, REPORT_IMAGE_RULE.maxCount)
      : detectedLearners;
    STATE.learnerCount = Math.max(1, maxAllowed);
    STATE.learnerReportImages = getReportImagesForCount(STATE.learnerCount);
  }

  hide(jsonPreviewId);
  show(extractBtnId);

  const learnerSuffix = !isExpert
    ? ` (${translateString('{count} 名学习者', { count: STATE.learnerCount })})`
    : '';
  const statusName = `${displayName}${learnerSuffix}`;
  updateStatus(statusId, '已选择: {name}', 'success', { name: statusName });
  const selectedLabel = !isExpert ? statusName : displayName;
  updateSelectedLabel(type, selectedLabel);
  checkReadyToAssess();
  updateSkeletonSectionVisibility();
  markSelectedVideo(type);
  if (currentPickerType === type) {
    closeVideoPicker();
  }
}

function handleJsonUpload(input, type) {
  const file = input.files?.[0];
  if (!file) return;

  if (file.size > CONFIG.MAX_FILE_SIZE) {
    alert(translateString('文件过大! 最大支持 {size}', { size: formatFileSize(CONFIG.MAX_FILE_SIZE) }));
    input.value = '';
    return;
  }

  if (!isJsonFile(file.name)) {
    alert(translateString('仅支持 JSON 文件'));
    input.value = '';
    return;
  }

  const isExpert = type === 'expert';
  const jsonPreviewId = isExpert ? 'expertJsonPreview' : 'learnerJsonPreview';
  const jsonLabelId = isExpert ? 'expertJsonFileName' : 'learnerJsonFileName';
  const statusId = isExpert ? 'expertStatus' : 'learnerStatus';
  const extractBtnId = isExpert ? 'expertExtractBtn' : 'learnerExtractBtn';

  show(jsonPreviewId);
  const labelEl = $(jsonLabelId);
  if (labelEl) labelEl.textContent = `${file.name} (${formatFileSize(file.size)})`;

  updateStatus(statusId, 'JSON 已加载: {name}', 'success', { name: file.name });
  hide(extractBtnId);

  if (isExpert) {
    STATE.expertJsonPath = `mock://json/${file.name}`;
  } else {
    STATE.learnerJsonPath = `mock://json/${file.name}`;
  }

  input.value = '';
  checkReadyToAssess();
  updateSkeletonSectionVisibility();
}
function clearExpertFile() {
  hide('expertPreview');
  hide('expertJsonPreview');
  show('expertPlaceholder');
  hide('expertExtractBtn');

  STATE.expertFile = null;
  STATE.expertVideoPath = null;
  STATE.expertJsonPath = null;
  STATE.expertSkeletonVideoPath = null;

  const videoEl = $('expertVideoPreview');
  if (videoEl) {
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.load();
  }

  const jsonLabel = $('expertJsonFileName');
  if (jsonLabel) {
    jsonLabel.textContent = translateString('尚未选择 JSON 文件');
    jsonLabel.dataset.i18nKey = '尚未选择 JSON 文件';
    jsonLabel.dataset.i18nReplacements = '{}';
  }

  updateStatus('expertStatus', '未上传', 'info');
  updateSelectedLabel('expert');
  checkReadyToAssess();
  updateSkeletonSectionVisibility();
  markSelectedVideo('expert');
}

function clearLearnerFile() {
  hide('learnerPreview');
  hide('learnerJsonPreview');
  show('learnerPlaceholder');
  hide('learnerExtractBtn');

  STATE.learnerFile = null;
  STATE.learnerJsonPath = null;
  STATE.learnerVideoPath = null;
  STATE.learnerSkeletonVideoPath = null;
  STATE.overlayVideoPath = null;
  STATE.learnerCount = 1;
  STATE.learnerReportImages = getReportImagesForCount(1);

  const videoEl = $('learnerVideoPreview');
  if (videoEl) {
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.load();
  }

  const jsonLabel = $('learnerJsonFileName');
  if (jsonLabel) {
    jsonLabel.textContent = translateString('尚未选择 JSON 文件');
    jsonLabel.dataset.i18nKey = '尚未选择 JSON 文件';
    jsonLabel.dataset.i18nReplacements = '{}';
  }

  updateStatus('learnerStatus', '未上传', 'info');
  updateSelectedLabel('learner');
  checkReadyToAssess();
  updateSkeletonSectionVisibility();
  markSelectedVideo('learner');
}

function checkReadyToAssess() {
  const btn = $('startAssessmentBtn');
  if (!btn) return;

  const expertReady = !!STATE.expertJsonPath;
  const learnerReady = !!STATE.learnerJsonPath;
  const learnerVideoReady = !!STATE.learnerVideoPath;

  btn.disabled = !(expertReady && learnerReady && learnerVideoReady);
}
// ============================================================================
// Pose Extraction Simulation
// ============================================================================

async function simulatePoseExtraction(type) {
  const title = '骨骼点提取中';
  setProgress(0, title, '准备中...');

  for (const step of CONFIG.POSE_STEPS) {
    await wait(step.delay);
    setProgress(step.percent, title, step.message);
  }

  await wait(420);
  const role = translateString(type === 'expert' ? '专家' : '学习者');
  setProgress(100, title, '{role}骨骼点提取完成', { role });
  await wait(320);

  return DEMO_POSE_JSON_PATH[type];
}

async function extractPose(file, type) {
  const isExpert = type === 'expert';
  const statusId = isExpert ? 'expertStatus' : 'learnerStatus';

  if (!file || !isVideoFile(file.name)) return;

  try {
    updateStatus(statusId, '开始骨骼点提取...', 'warning');
    show('progressSection');

    const jsonPath = await simulatePoseExtraction(type);

    if (isExpert) {
      STATE.expertJsonPath = jsonPath;
      if (!STATE.expertSkeletonVideoPath) {
        STATE.expertSkeletonVideoPath = deriveBoneVideoPath(STATE.expertVideoPath, 'expert');
      }
      displayExpertSkeletonVideo();
    } else {
      STATE.learnerJsonPath = jsonPath;
      STATE.learnerVideoPath = STATE.learnerVideoPath || 'mock://video/learner_demo.mp4';
      if (!STATE.learnerSkeletonVideoPath) {
        STATE.learnerSkeletonVideoPath = deriveBoneVideoPath(STATE.learnerVideoPath, 'learner');
      }
      displayLearnerSkeletonVideo();
    }

    updateStatus(statusId, '骨骼点提取完成', 'success');
    hide('progressSection');
    checkReadyToAssess();
    updateSkeletonSectionVisibility();
  } catch (error) {
    console.error('Pose extraction error:', error);
    updateStatus(statusId, '错误: {message}', 'error', { message: error.message });
    hide('progressSection');
    alert(translateString('骨骼点提取失败: {message}', { message: error.message }));
  }
}

function displayExpertSkeletonVideo() {
  const videoEl = $('expertSkeletonVideo');
  const placeholder = $('expertSkeletonPlaceholder');

  if (!videoEl || !placeholder) return;

  if (!STATE.expertSkeletonVideoPath) {
    STATE.expertSkeletonVideoPath = deriveBoneVideoPath(STATE.expertVideoPath, 'expert');
  }

  const source = STATE.expertSkeletonVideoPath || STATE.expertVideoPath || DEMO_VIDEOS.expert;
  if (source) {
    setVideoSource(videoEl, source);
    placeholder.style.display = 'none';
    videoEl.classList.remove('hidden');
    videoEl.style.display = 'block';
  } else {
    placeholder.innerHTML = `
      <div class="text-center text-dark/50">
        <i class="fa fa-exclamation-circle text-danger text-3xl mb-2"></i>
        <p class="text-sm">${translateString('未找到对应的骨骼视频')}</p>
      </div>
    `;
    placeholder.style.display = 'flex';
  }
}

function displayLearnerSkeletonVideo() {
  const videoEl = $('learnerSkeletonVideo');
  const placeholder = $('learnerSkeletonPlaceholder');

  if (!videoEl || !placeholder) return;

  if (!STATE.learnerSkeletonVideoPath) {
    STATE.learnerSkeletonVideoPath = deriveBoneVideoPath(STATE.learnerVideoPath, 'learner');
  }

  const source = STATE.learnerSkeletonVideoPath || STATE.learnerVideoPath || DEMO_VIDEOS.learner;
  if (source) {
    setVideoSource(videoEl, source);
    placeholder.style.display = 'none';
    videoEl.classList.remove('hidden');
    videoEl.style.display = 'block';
  } else {
    placeholder.innerHTML = `
      <div class="text-center text-dark/50">
        <i class="fa fa-exclamation-circle text-danger text-3xl mb-2"></i>
        <p class="text-sm">${translateString('未找到对应的骨骼视频')}</p>
      </div>
    `;
    placeholder.style.display = 'flex';
  }
}

// ============================================================================
// Assessment Simulation
// ============================================================================

async function uploadJsonIfNeeded() {
  // 纯前端演示：若缺失学习者视频路径，则提供一个占位资源
  if (!STATE.learnerVideoPath) {
    STATE.learnerVideoPath = 'mock://video/learner_placeholder.mp4';
  }

  await wait(200);
}

async function simulateAssessment() {
  const title = '评估计算中';
  setProgress(22, title, '准备评估环境...');

  for (const step of CONFIG.ASSESS_STEPS) {
    await wait(step.delay);
    setProgress(step.percent, title, step.message);
  }

  await wait(420);
  setProgress(100, '评估完成', '评估完成！');
  await wait(320);

  return generateDemoAssessment(STATE.learnerCount);
}

async function startAssessment() {
  const btn = $('startAssessmentBtn');
  if (btn) btn.disabled = true;

  try {
    show('progressSection');
    setProgress(5, '准备评估', '整理输入...');

    await uploadJsonIfNeeded();
    setProgress(15, '准备评估', '校验数据一致性...');
    await wait(300);

    const assessment = await simulateAssessment();
    STATE.assessmentResult = assessment;
    displayResults(cloneData(assessment));
    hide('progressSection');
  } catch (error) {
    console.error('Assessment error:', error);
    hide('progressSection');
    alert(translateString('评估失败: {message}', { message: error.message }));
  } finally {
    checkReadyToAssess();
  }
}

// ============================================================================
// Results Display
// ============================================================================

function displayResults(data) {
  currentLearnerData = data;

  const overlayVideo = $('overlayVideo');
  const overlaySource =
    STATE.overlayVideoPath ||
    findOverlayVideoPath(STATE.learnerVideoPath) ||
    DEMO_VIDEOS.overlay;
  if (overlayVideo && overlaySource) {
    setVideoSource(overlayVideo, overlaySource);
    STATE.overlayVideoPath = overlaySource;
  }

  const learners = Array.isArray(data.learners) ? data.learners : [];
  const hasMultipleLearners = learners.length > 1;
  if (hasMultipleLearners) {
    show('learnerTabsContainer');
    show('results');
    generateLearnerTabs(learners);
    currentLearnerIndex = 0;
    updateResultsContent(learners[0]);
  } else {
    hide('learnerTabsContainer');
    show('results');
    const learnerData = learners[0] || data;
    updateResultsContent(learnerData);
  }

  show('overlayVideoSection');
  $('results')?.scrollIntoView({ behavior: 'smooth' });
}

function generateLearnerTabs(learners) {
  const tabsContainer = $('learnerTabs');
  if (!tabsContainer) return;

  tabsContainer.innerHTML = '';
  learners.forEach((learner, index) => {
    const tab = createLearnerTab(learner, index);
    tabsContainer.appendChild(tab);
  });
}

function createLearnerTab(learner, index) {
  const button = document.createElement('button');
  button.className = 'learner-tab';
  if (index === 0) button.classList.add('active');
  button.dataset.learnerIndex = index;

  const score = learner.overall_score || 0;
  let scoreClass = 'score-badge-excellent';
  let scoreIcon = '🟢';
  if (score < 60) {
    scoreClass = 'score-badge-poor';
    scoreIcon = '🔴';
  } else if (score < 75) {
    scoreClass = 'score-badge-good';
    scoreIcon = '🟡';
  }

  const learnerLabel = translateString('学习者');

  button.innerHTML = `
    <span class="tab-icon">${scoreIcon}</span>
    <span class="tab-label">${learnerLabel} ${learner.learner_id + 1}</span>
    <span class="tab-score score-badge ${scoreClass}">${score.toFixed(1)}</span>
  `;

  button.addEventListener('click', () => switchToLearner(index));
  return button;
}

function switchToLearner(index, options = {}) {
  if (!currentLearnerData || !currentLearnerData.learners) return;

  currentLearnerIndex = index;
  const learner = currentLearnerData.learners[index];

  document.querySelectorAll('.learner-tab').forEach((tab, i) => {
    if (i === index) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  updateResultsContent(learner);
  if (!options.skipScroll) {
    $('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateResultsContent(data) {
  if ($('overallScore')) $('overallScore').textContent = data.overall_score.toFixed(1);
  if ($('executionQuality')) $('executionQuality').textContent = `${(data.execution_quality * 100).toFixed(1)}%`;
  if ($('dtwDistance')) $('dtwDistance').textContent = data.dtw_distance.toFixed(2);
  if ($('temporalCost')) $('temporalCost').textContent = data.temporal_alignment_cost.toFixed(2);

  displayComponentErrors(data.component_errors || {});

  if (data.temporal_errors && data.temporal_errors.length > 0) {
    displayTemporalErrors(data.temporal_errors);
  } else {
    displayTemporalErrors(generateTemporalErrors(0, 0.2, 60));
  }

  renderComponentErrorImages(STATE.learnerReportImages, data.learner_id ?? 0);
  displayFeedback(data.feedback_suggestions || []);
}

function displayComponentErrors(errors) {
  const canvas = $('componentErrorsChart');
  if (!canvas) return;

  const labels = Object.keys(errors).map((key) => {
    const names = {
      left_arm: '左臂',
      right_arm: '右臂',
      left_leg: '左腿',
      right_leg: '右腿',
      torso: '躯干'
    };
    return translateString(names[key] || key);
  });

  const values = Object.values(errors);

  if (componentChart) componentChart.destroy();

  componentChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: translateString('误差值'),
          data: values,
          backgroundColor: ['#165DFF', '#36BFFA', '#7B61FF', '#00F0FF', '#FF00C8']
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: translateString('误差 (rad)') }
        }
      }
    }
  });
}

function displayTemporalErrors(errors) {
  const canvas = $('temporalErrorsChart');
  if (!canvas) return;

  const labels = errors.map((_, i) => `Frame ${i + 1}`);

  if (temporalChart) temporalChart.destroy();

  temporalChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: translateString('时间误差'),
          data: errors,
          borderColor: '#7B61FF',
          backgroundColor: 'rgba(123, 97, 255, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: translateString('误差') }
        }
      }
    }
  });
}

function renderComponentErrorImages(images = [], activeIndex = 0) {
  const img = $('componentErrorsImage');
  const placeholder = $('componentErrorsImagePlaceholder');
  const label = $('componentErrorsActiveLabel');
  if (!img || !placeholder) return;

  const hasImages = images && images.length > 0;
  const clampedIndex = hasImages ? Math.min(Math.max(activeIndex, 0), images.length - 1) : 0;

  img.classList.add('hidden');
  placeholder.style.display = 'flex';
  placeholder.innerHTML = `
    <i class="fa fa-image text-4xl mb-2"></i>
    <p class="text-sm">${hasImages ? translateString('加载中...') : translateString('暂无可展示图片')}</p>
  `;

  if (!hasImages) {
    if (label) label.classList.add('hidden');
    img.removeAttribute('src');
    return;
  }

  if (label) {
    label.classList.remove('hidden');
    label.textContent = translateString('当前: 学习者 L{index}', { index: clampedIndex + 1 });
  }

  img.onload = () => {
    img.classList.remove('hidden');
    placeholder.style.display = 'none';
  };

  img.onerror = () => {
    img.classList.add('hidden');
    placeholder.style.display = 'flex';
    placeholder.innerHTML = `
      <i class="fa fa-exclamation-circle text-4xl mb-2 text-danger"></i>
      <p class="text-sm text-danger">${translateString('图片加载失败')}</p>
      <p class="text-xs text-dark/50 mt-1">${translateString('当前: 学习者 L{index}', { index: clampedIndex + 1 })}</p>
    `;
  };

  img.src = images[clampedIndex];
}

function displayFeedback(suggestions) {
  const list = $('feedbackList');
  if (!list) return;

  if (suggestions.length === 0) {
    list.innerHTML = `<li class="text-dark/50">${translateString('暂无具体改进建议')}</li>`;
    return;
  }

  list.innerHTML = suggestions
    .map(
      (s) => `
      <li class="flex items-start">
        <i class="fa fa-check-circle text-success mr-2 mt-0.5"></i>
        <span>${translateString(s)}</span>
      </li>
    `
    )
    .join('');
}

// ============================================================================
// Actions
// ============================================================================

function downloadResults() {
  const data = STATE.assessmentResult || generateDemoAssessment(STATE.learnerCount);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'assessment_demo_result.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function resetAssessment() {
  if (!confirm(translateString('确认要重置并重新开始新的演示吗？'))) return;

  clearExpertFile();
  clearLearnerFile();

  STATE.expertFile = null;
  STATE.learnerFile = null;
  STATE.expertJsonPath = null;
  STATE.learnerJsonPath = null;
  STATE.expertVideoPath = null;
  STATE.learnerVideoPath = null;
  STATE.expertSkeletonVideoPath = null;
  STATE.learnerSkeletonVideoPath = null;
  STATE.overlayVideoPath = null;
  STATE.learnerCount = 1;
  STATE.learnerReportImages = getReportImagesForCount(1);
  STATE.assessmentResult = null;

  componentChart?.destroy();
  temporalChart?.destroy();
  componentChart = null;
  temporalChart = null;

  hide('resultsSection');
  hide('analysisSummarySection');
  hide('insightsSection');
  hide('learnerTabsContainer');

  updateStatus('expertStatus', '未上传', 'info');
  updateStatus('learnerStatus', '未上传', 'info');
}

// ============================================================================
// Drag & Drop Support
// ============================================================================

// ============================================================================
// Initialization
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  applyLanguage(STATE.language);
  loadVideoManifest();
  setupVideoPickerTriggers();

  const expertJsonInput = $('expertJsonInput');
  const learnerJsonInput = $('learnerJsonInput');

  if (expertJsonInput) {
    expertJsonInput.addEventListener('change', () => handleJsonUpload(expertJsonInput, 'expert'));
  }

  if (learnerJsonInput) {
    learnerJsonInput.addEventListener('change', () => handleJsonUpload(learnerJsonInput, 'learner'));
  }

  const expertExtractBtn = $('expertExtractBtn');
  const learnerExtractBtn = $('learnerExtractBtn');
  const startAssessmentBtn = $('startAssessmentBtn');
  const downloadJsonBtn = $('downloadJsonBtn');

  if (expertExtractBtn) {
    expertExtractBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (STATE.expertFile && isVideoFile(STATE.expertFile.name)) {
        extractPose(STATE.expertFile, 'expert');
      }
    });
  }

  if (learnerExtractBtn) {
    learnerExtractBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (STATE.learnerFile && isVideoFile(STATE.learnerFile.name)) {
        extractPose(STATE.learnerFile, 'learner');
      }
    });
  }

  if (startAssessmentBtn) {
    startAssessmentBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!startAssessmentBtn.disabled) {
        startAssessment();
      }
    });
  }

  if (downloadJsonBtn) {
    downloadJsonBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      downloadResults();
    });
  }

  const languageToggle = $('languageToggle');
  if (languageToggle) {
    languageToggle.addEventListener('click', (e) => {
      e.preventDefault();
      const nextLang = STATE.language === 'en' ? 'zh' : 'en';
      applyLanguage(nextLang);
    });
  }

  const overlayVideo = $('overlayVideo');
  const overlaySource = STATE.overlayVideoPath || DEMO_VIDEOS.overlay;
  if (overlayVideo && overlaySource) {
    setVideoSource(overlayVideo, overlaySource);
  }

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id && id.length > 1) {
        const el = document.querySelector(id);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (!header) return;

    if (window.scrollY > 50) {
      header.classList.add('py-2', 'shadow');
      header.classList.remove('py-3');
    } else {
      header.classList.add('py-3');
      header.classList.remove('py-2', 'shadow');
    }
  });

  console.log('Dance Assessment Demo initialized');
});







