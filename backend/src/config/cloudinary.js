import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';
import logger from './logger.js';

let configuredSignature = null;

function ensureCloudinaryConfigured() {
  if (!isCloudinaryConfigured()) {
    return false;
  }
  const sig = `${env.CLOUDINARY_CLOUD_NAME}:${env.CLOUDINARY_API_KEY}`;
  if (configuredSignature !== sig) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configuredSignature = sig;
  }
  return true;
}

export function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET &&
      !env.CLOUDINARY_CLOUD_NAME.startsWith('your_') &&
      !env.CLOUDINARY_API_KEY.startsWith('your_') &&
      !env.CLOUDINARY_API_SECRET.startsWith('your_')
  );
}

export function getCloudinaryFolder() {
  return env.CLOUDINARY_FOLDER || 'incubyte';
}

export async function uploadImageBuffer(buffer, { publicIdHint, folder } = {}) {
  if (!ensureCloudinaryConfigured()) {
    throw new Error('Cloudinary credentials are not configured');
  }

  const targetFolder = folder || getCloudinaryFolder();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: targetFolder,
        ...(publicIdHint ? { public_id: publicIdHint } : {}),
        overwrite: true,
        resource_type: 'image',
        transformation: [{ width: 1400, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error('Empty response from Cloudinary upload'));
          return;
        }
        resolve({
          imageUrl: result.secure_url,
          imagePublicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function uploadImageFromUrl(sourceUrl, { publicIdHint, folder } = {}) {
  if (!ensureCloudinaryConfigured()) {
    throw new Error('Cloudinary credentials are not configured');
  }

  const targetFolder = folder || getCloudinaryFolder();
  const result = await cloudinary.uploader.upload(sourceUrl, {
    folder: targetFolder,
    ...(publicIdHint ? { public_id: publicIdHint } : {}),
    overwrite: true,
    resource_type: 'image',
    transformation: [{ width: 1400, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
  });

  return {
    imageUrl: result.secure_url,
    imagePublicId: result.public_id,
  };
}

export async function deleteCloudinaryAsset(publicId) {
  if (!publicId || !ensureCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error) {
    logger.warn({ err: error, publicId }, 'Failed to delete Cloudinary asset');
  }
}
