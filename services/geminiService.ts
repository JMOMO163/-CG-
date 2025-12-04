import { GoogleGenAI, Type } from "@google/genai";
import { GenerationRequest, ImageResolution } from "../types";

// 初始化 Gemini 客户端 / Initialize Gemini Client
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

/**
 * Stage 1: Search for character details using Search Grounding.
 * 阶段 1: 使用搜索落地查找角色详情。
 */
export const searchCharacterContext = async (query: string): Promise<string> => {
  const ai = getAiClient();
  
  // 使用 Flash 模型进行快速搜索 / Use Flash for fast search
  const model = "gemini-2.5-flash"; 
  
  const prompt = `
    Find detailed visual descriptions for the following character or game style: "${query}".
    Focus on:
    1. Physical appearance (hair, eyes, build).
    2. Clothing/Armor details.
    3. Art style and color palette.
    4. Key accessories or weapons.
    Summarize this into a concise visual prompt paragraph.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Enable Search Grounding
      },
    });

    // 提取文本结果 / Extract text result
    const text = response.text || "";
    return text;
  } catch (error) {
    console.error("Search failed:", error);
    return ""; // Return empty string if search fails to allow graceful degradation
  }
};

/**
 * Stage 2: Analyze reference image using Multimodal capabilities.
 * 阶段 2: 使用多模态能力分析参考图。
 */
export const analyzeReferenceImage = async (base64Data: string, mimeType: string): Promise<string> => {
  const ai = getAiClient();
  
  // 使用 Pro Preview 模型进行深度图像理解 / Use Pro Preview for deep image understanding
  const model = "gemini-3-pro-preview";

  const prompt = `
    Analyze this image detailedly for a Game CG artist.
    Describe:
    1. The composition and pose.
    2. The character's features and clothing.
    3. The lighting and mood.
    4. The art style.
    Provide a descriptive prompt that would recreate this vibe.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: prompt }
        ]
      }
    });

    return response.text || "";
  } catch (error) {
    console.error("Image analysis failed:", error);
    return "";
  }
};

/**
 * Stage 3: Generate the final image.
 * 阶段 3: 生成最终图片。
 */
export const generateCGImage = async (
  request: GenerationRequest, 
  enhancedContext: string
): Promise<string> => {
  const ai = getAiClient();

  // 使用最新的 Pro Image Preview 模型 / Use latest Pro Image Preview model
  // This model supports high-res output (4K)
  const model = "gemini-3-pro-image-preview";

  // 构建最终提示词 / Construct final prompt
  // 结合用户输入、搜索结果和图片分析 / Combine user input, search results, and image analysis
  const finalPrompt = `
    Create a high-quality Game CG masterpiece.
    
    User Request: ${request.prompt}
    
    Context & Style Info:
    ${enhancedContext}
    
    Requirements:
    - Highly detailed, 8k resolution, cinematic lighting.
    - Professional digital painting style.
    - If a character is described, ensure anatomical correctness and detailed textures.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { text: finalPrompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: request.settings.aspectRatio,
          imageSize: request.settings.resolution // 1K, 2K, 4K
        }
      }
    });

    // Extract image from response
    // The SDK returns candidates -> content -> parts -> inlineData
    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    
    if (part && part.inlineData && part.inlineData.data) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
    
    throw new Error("No image data received from API");

  } catch (error) {
    console.error("Generation failed:", error);
    throw error;
  }
};

/**
 * Main Orchestrator Function
 * 主流程控制函数
 */
export const processGameCGGeneration = async (
  request: GenerationRequest,
  onStepUpdate: (step: string, status: 'loading' | 'complete' | 'error') => void
): Promise<string> => {
  
  let contextAccumulator = "";

  // 1. Search Grounding (if relevant text is present)
  // 如果有足够的文本描述，先进行搜索
  if (request.prompt.length > 2) {
    onStepUpdate('search', 'loading');
    const searchResult = await searchCharacterContext(request.prompt);
    contextAccumulator += `\n[Search Context]: ${searchResult}\n`;
    onStepUpdate('search', 'complete');
  } else {
    onStepUpdate('search', 'complete'); // Skip visually
  }

  // 2. Image Analysis (if image is present)
  // 如果有参考图，进行分析
  if (request.referenceImage && request.referenceImageMimeType) {
    onStepUpdate('analyze', 'loading');
    const analysisResult = await analyzeReferenceImage(request.referenceImage, request.referenceImageMimeType);
    contextAccumulator += `\n[Visual Reference Analysis]: ${analysisResult}\n`;
    onStepUpdate('analyze', 'complete');
  } else {
    onStepUpdate('analyze', 'complete'); // Skip visually
  }

  // 3. Final Generation
  // 最终生成
  onStepUpdate('generate', 'loading');
  const imageUrl = await generateCGImage(request, contextAccumulator);
  onStepUpdate('generate', 'complete');

  return imageUrl;
};