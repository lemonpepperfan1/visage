import * as FileSystem from 'expo-file-system';

const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN || '';
const REPLICATE_BASE_URL = 'https://api.replicate.com/v1';
const TIMEOUT_MS = 60000; // 60 seconds

// Convert local image URI to base64 data URL
const imageToBase64 = async (imageUri) => {
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return `data:image/jpeg;base64,${base64}`;
};

// Poll prediction until complete
const pollPrediction = async (predictionId, startTime) => {
  while (true) {
    const elapsed = Date.now() - startTime;
    if (elapsed > TIMEOUT_MS) {
      throw new Error('TIMEOUT');
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const response = await fetch(`${REPLICATE_BASE_URL}/predictions/${predictionId}`, {
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Poll failed: ${response.status}`);
    }

    const prediction = await response.json();

    if (prediction.status === 'succeeded') {
      const outputUrl = Array.isArray(prediction.output)
        ? prediction.output[0]
        : prediction.output;

      if (!outputUrl) {
        throw new Error('POOR_RESULT');
      }
      return outputUrl;
    }

    if (prediction.status === 'failed' || prediction.status === 'canceled') {
      throw new Error('POOR_RESULT');
    }
  }
};

export const runProcedure = async (imageUri, procedure, onProgress) => {
  if (!REPLICATE_API_TOKEN || REPLICATE_API_TOKEN === '') {
    throw new Error('MISSING_TOKEN');
  }

  onProgress?.('Preparing your photo...');
  const imageBase64 = await imageToBase64(imageUri);

  onProgress?.('Sending to AI...');
  const startTime = Date.now();

  const response = await fetch(`${REPLICATE_BASE_URL}/predictions`, {
    method: 'POST',
    headers: {
      Authorization: `Token ${REPLICATE_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version: 'ac732df83cea7fff18b8472768c88ad041fa750ff7682a21affe81863cbe77e4',
      input: {
        image: imageBase64,
        prompt: procedure.prompt,
        negative_prompt: procedure.negativePrompt,
        prompt_strength: 0.65,
        num_inference_steps: 30,
        guidance_scale: 7.5,
        scheduler: 'K_EULER_ANCESTRAL',
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401) throw new Error('INVALID_TOKEN');
    if (response.status === 402) throw new Error('PAYMENT_REQUIRED');
    throw new Error(`API_ERROR: ${errorData.detail || response.status}`);
  }

  const prediction = await response.json();
  onProgress?.('AI is working its magic...');

  const resultUrl = await pollPrediction(prediction.id, startTime);
  onProgress?.('Almost there...');

  return resultUrl;
};

// Download result image to local filesystem
export const downloadResultImage = async (url, filename) => {
  const localUri = `${FileSystem.documentDirectory}${filename}.jpg`;

  const downloadResult = await FileSystem.downloadAsync(url, localUri);

  if (downloadResult.status !== 200) {
    throw new Error('Download failed');
  }

  return downloadResult.uri;
};
