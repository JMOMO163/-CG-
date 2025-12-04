import { AppLanguage, AspectRatio, ImageResolution } from './types';

export const TRANSLATIONS = {
  [AppLanguage.CN]: {
    appTitle: "游戏CG 创世工坊",
    subtitle: "AI 驱动的角色设计与绘图引擎",
    tabTextToImage: "角色生成 (文本/搜索)",
    tabImageToImage: "参考图重绘 (图生图)",
    promptPlaceholder: "描述你想生成的角色，例如：'最终幻想7里的萨菲罗斯' 或 '赛博朋克风格的女战士'...",
    uploadLabel: "上传参考图 (可选)",
    analyzeButton: "开始分析并生成",
    generating: "正在生成中...",
    settingsTitle: "生成设置",
    ratioLabel: "图片比例",
    resLabel: "画质清晰度",
    historyTitle: "生成历史",
    stepSearch: "搜索相关信息...",
    stepAnalyze: "分析视觉特征...",
    stepGenerate: "最终渲染生成...",
    successMessage: "生成成功！",
    errorMessage: "生成过程中遇到错误，请重试。",
    download: "下载图片",
    noHistory: "暂无历史记录",
    searchEnabled: "启用智能网络搜索增强 (推荐)",
    searchEnabledDesc: "将自动搜索相关角色的设定、服装和风格。",
    refImageDesc: "上传草图或参考图，AI将分析其构图和特征。",
    langSwitch: "English",
  },
  [AppLanguage.EN]: {
    appTitle: "GameCG Forge",
    subtitle: "AI Powered Character Design Engine",
    tabTextToImage: "Character Gen (Text/Search)",
    tabImageToImage: "Refinement (Img2Img)",
    promptPlaceholder: "Describe your character, e.g., 'Sephiroth from FF7' or 'Cyberpunk female warrior'...",
    uploadLabel: "Upload Reference (Optional)",
    analyzeButton: "Analyze & Generate",
    generating: "Generating...",
    settingsTitle: "Settings",
    ratioLabel: "Aspect Ratio",
    resLabel: "Resolution / Quality",
    historyTitle: "History",
    stepSearch: "Searching Context...",
    stepAnalyze: "Analyzing Visuals...",
    stepGenerate: "Final Rendering...",
    successMessage: "Generation Successful!",
    errorMessage: "Error during generation. Please try again.",
    download: "Download",
    noHistory: "No history yet",
    searchEnabled: "Enable Smart Search Grounding (Recommended)",
    searchEnabledDesc: "Automatically searches for character lore, outfit, and style details.",
    refImageDesc: "Upload a sketch or reference. AI will analyze composition and features.",
    langSwitch: "中文",
  }
};

export const DEFAULT_SETTINGS = {
  aspectRatio: AspectRatio.PORTRAIT,
  resolution: ImageResolution.RES_1K
};