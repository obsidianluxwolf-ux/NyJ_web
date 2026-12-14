const CLOUDINARY_UPLOAD_PREFIX = /^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i;
const TRANSFORM_SEGMENT = /^(?:a|ac|af|ar|b|bo|br|c|co|cs|dpr|du|e|f|fl|g|h|if|ki|l|nr|o|p|pg|q|r|s|so|sp|t|u|w|x|y|z)_[^/]+(?:,(?:[a-z]{1,3})_[^/]+)*$/i;
const FORMAT_OR_QUALITY = /(?:^|,)(?:f|q)_[^,/]+(?:,|$)/i;

export function getOptimizedImageUrl(url, { width = 800 } = {}) {
  if (typeof url !== 'string' || !CLOUDINARY_UPLOAD_PREFIX.test(url)) {
    return url;
  }

  const uploadPrefix = url.match(CLOUDINARY_UPLOAD_PREFIX)?.[0];
  if (!uploadPrefix) return url;

  const remainder = url.slice(uploadPrefix.length);
  const segments = remainder.split('/');
  const transformationSegments = [];

  for (const segment of segments) {
    if (/^v\d+$/.test(segment) || !TRANSFORM_SEGMENT.test(segment)) break;
    transformationSegments.push(segment);
  }

  if (transformationSegments.some((segment) => FORMAT_OR_QUALITY.test(segment))) {
    return url;
  }

  const safeWidth = Number.isFinite(Number(width))
    ? Math.max(1, Math.round(Number(width)))
    : 800;

  return `${uploadPrefix}f_auto,q_auto,c_limit,w_${safeWidth}/${remainder}`;
}
