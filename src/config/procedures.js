export const CATEGORIES = {
  FACE: 'Face',
  BODY: 'Body',
};

export const UPLOAD_GUIDANCE = {
  [CATEGORIES.FACE]: {
    title: 'Upload a clear face photo',
    subtitle: 'Position your face within the oval guide for best results',
    guideType: 'face',
    tips: [
      'Face the camera directly',
      'Ensure good lighting',
      'Remove glasses if possible',
      'Neutral expression works best',
    ],
  },
  [CATEGORIES.BODY]: {
    title: 'Upload a full body photo',
    subtitle: 'Position your body within the guide for best results',
    guideType: 'body',
    tips: [
      'Stand straight facing the camera',
      'Full body should be visible',
      'Wear fitted clothing',
      'Ensure good lighting',
    ],
  },
};

export const PROCEDURES = [
  {
    id: 'rhinoplasty',
    name: 'Rhinoplasty',
    description: 'Refine and reshape your nose profile',
    category: CATEGORIES.FACE,
    icon: '👃',
    popularityTag: 'Most Popular',
    prompt:
      'same person, refined nose bridge, subtle rhinoplasty result, natural looking, high quality portrait photo, photorealistic, professional photography',
    negativePrompt:
      'cartoon, drawing, illustration, unrealistic, distorted, ugly, low quality',
  },
  {
    id: 'lip-filler',
    name: 'Lip Filler',
    description: 'Achieve fuller, perfectly shaped lips',
    category: CATEGORIES.FACE,
    icon: '💋',
    popularityTag: 'Trending',
    prompt:
      'same person, fuller lips, natural lip filler result, symmetrical, high quality portrait photo, photorealistic, professional photography',
    negativePrompt:
      'cartoon, drawing, illustration, unrealistic, distorted, ugly, low quality, overdone',
  },
  {
    id: 'jawline-contouring',
    name: 'Jawline Contouring',
    description: 'Define and sculpt your jawline',
    category: CATEGORIES.FACE,
    icon: '✨',
    popularityTag: 'Fan Favorite',
    prompt:
      'same person, defined jawline, subtle contouring, natural result, high quality portrait photo, photorealistic, professional photography',
    negativePrompt:
      'cartoon, drawing, illustration, unrealistic, distorted, ugly, low quality',
  },
  {
    id: 'blepharoplasty',
    name: 'Blepharoplasty',
    description: 'Refresh and lift your eye area',
    category: CATEGORIES.FACE,
    icon: '👁',
    popularityTag: 'Trending',
    prompt:
      'same person, refined eyelids, natural blepharoplasty result, refreshed appearance, high quality portrait photo, photorealistic, professional photography',
    negativePrompt:
      'cartoon, drawing, illustration, unrealistic, distorted, ugly, low quality',
  },
  {
    id: 'breast-augmentation',
    name: 'Breast Augmentation',
    description: 'Enhance your curves naturally',
    category: CATEGORIES.BODY,
    icon: '🌸',
    popularityTag: 'Most Popular',
    prompt:
      'same person, natural breast augmentation result, proportional and symmetrical, subtle enhancement, high quality full body photo, photorealistic, professional photography',
    negativePrompt:
      'cartoon, drawing, illustration, unrealistic, distorted, ugly, low quality, unnatural',
  },
  {
    id: 'bbl',
    name: 'BBL',
    description: 'Sculpt your body and enhance your silhouette',
    category: CATEGORIES.BODY,
    icon: '💎',
    popularityTag: 'Fan Favorite',
    prompt:
      'same person, natural Brazilian butt lift result, enhanced curves, proportional, high quality full body photo, photorealistic, professional photography',
    negativePrompt:
      'cartoon, drawing, illustration, unrealistic, distorted, ugly, low quality, unnatural',
  },
];

export const getFaceProcedures = () =>
  PROCEDURES.filter((p) => p.category === CATEGORIES.FACE);

export const getBodyProcedures = () =>
  PROCEDURES.filter((p) => p.category === CATEGORIES.BODY);

export const getProcedureById = (id) => PROCEDURES.find((p) => p.id === id);
