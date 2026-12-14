import { v2 as cloudinary } from 'cloudinary';

const CLOUDINARY_TRANSFORMATION_SEGMENT =
  /^(?:a|ac|af|ar|b|bo|br|c|co|cs|dpr|du|e|f|fl|g|h|if|ki|l|nr|o|p|pg|q|r|s|so|sp|t|u|w|x|y|z)_[^/]+$/i;

export function getOpenGraphImageUrl(url) {
  if (typeof url !== 'string') return url;

  let imageUrl;
  try {
    imageUrl = new URL(url);
  } catch {
    return url;
  }

  if (imageUrl.hostname.toLowerCase() !== 'res.cloudinary.com') return url;

  const uploadPrefixMatch = imageUrl.pathname.match(
    /^(\/[^/]+\/image\/upload\/)(.*)$/i
  );
  if (!uploadPrefixMatch) return url;

  const [, uploadPrefix, remainder] = uploadPrefixMatch;
  const pathSegments = remainder.split('/');
  while (
    pathSegments.length > 0 &&
    CLOUDINARY_TRANSFORMATION_SEGMENT.test(pathSegments[0])
  ) {
    pathSegments.shift();
  }

  const assetIndex = pathSegments.length - 1;
  if (assetIndex >= 0) {
    pathSegments[assetIndex] = pathSegments[assetIndex].replace(
      /\.(?:jpe?g|png|webp|avif)$/i,
      '.jpg'
    );
  }

  imageUrl.pathname = `${uploadPrefix}c_fill,g_auto,w_1200,h_630,f_jpg,q_auto:eco/${pathSegments.join('/')}`;
  return imageUrl.toString();
}

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function getCloudinary() {
  if (!isCloudinaryConfigured()) return null;

  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
}

export function uploadImageToCloudinary(buffer, filename) {
  const client = getCloudinary();
  if (!client) return Promise.reject(new Error('Cloudinary no está configurado.'));

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder: 'nyj-muebles',
        resource_type: 'image',
        context: { original_filename: String(filename || '').slice(0, 120) },
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    stream.end(buffer);
  });
}
