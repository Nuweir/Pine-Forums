import type { PredictionType } from 'nsfwjs';

export interface NsfwScanResult {
  isExplicit: boolean;
  topClass: string;
  confidence: number;
  explicitScore: number;
  predictions: PredictionType[];
}

type NsfwModel = Awaited<ReturnType<typeof import('nsfwjs')['load']>>;

let modelPromise: Promise<NsfwModel | null> | null = null;
const resultCache = new Map<string, NsfwScanResult>();

/**
 * Lazily loads the quantized MobileNetV2 NSFWJS model (~2.5 MB) once per session.
 * Fails gracefully (returns null) if offline or WebGL/WASM is unavailable.
 */
async function getModel(): Promise<NsfwModel | null> {
  if (!modelPromise) {
    modelPromise = (async () => {
      try {
        const tf = await import('@tensorflow/tfjs');
        if (tf.env) {
          tf.env().set('PROD', true);
        }
        const nsfwjs = await import('nsfwjs');
        // Load locally hosted quantized MobileNetV2 (~2.6 MB, zero Buffer/CDN issues)
        return await nsfwjs.load('/models/mobilenet_v2/');
      } catch (err) {
        console.warn('[nsfwDetector] Failed to load NSFWJS model:', err);
        return null;
      }
    })();
  }
  return modelPromise;
}

function evaluatePredictions(predictions: PredictionType[]): NsfwScanResult {
  const byClass: Record<string, number> = {};
  for (const p of predictions) {
    byClass[p.className] = p.probability;
  }

  const porn = byClass.Porn ?? 0;
  const hentai = byClass.Hentai ?? 0;
  const sexy = byClass.Sexy ?? 0;
  const explicitScore = Math.max(porn + hentai, sexy);
  const isExplicit = porn + hentai >= 0.40 || sexy >= 0.55;

  const top = predictions[0] ?? { className: 'Neutral', probability: 1 };
  return {
    isExplicit,
    topClass: top.className,
    confidence: top.probability,
    explicitScore,
    predictions,
  };
}

/**
 * Classifies an already-loaded HTMLImageElement (must be same-origin, data:/blob:, or CORS-enabled).
 */
export async function classifyImageElement(
  img: HTMLImageElement,
  cacheKey?: string
): Promise<NsfwScanResult | null> {
  if (cacheKey && resultCache.has(cacheKey)) {
    return resultCache.get(cacheKey)!;
  }

  const model = await getModel();
  if (!model) return null;

  try {
    const predictions = await model.classify(img);
    const result = evaluatePredictions(predictions);
    if (cacheKey) {
      resultCache.set(cacheKey, result);
    }
    return result;
  } catch {
    // Tainted canvas (external host blocked CORS) or decode error — fail gracefully
    return null;
  }
}

/**
 * Loads an image URL (data:, blob:, same-origin, or CORS-enabled URL) offscreen and classifies it.
 */
export async function classifyImageUrl(url: string): Promise<NsfwScanResult | null> {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (resultCache.has(trimmed)) {
    return resultCache.get(trimmed)!;
  }

  const model = await getModel();
  if (!model) return null;

  return new Promise((resolve) => {
    const img = new Image();
    if (!trimmed.startsWith('data:') && !trimmed.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = async () => {
      try {
        const predictions = await model.classify(img);
        const result = evaluatePredictions(predictions);
        resultCache.set(trimmed, result);
        resolve(result);
      } catch (err) {
        console.warn('[nsfwDetector] Classification failed (possible CORS restriction):', err);
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = trimmed;
  });
}
