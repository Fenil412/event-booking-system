import {
  getCloudinaryFolder,
  isCloudinaryConfigured,
  uploadImageFromUrl,
} from '../src/config/cloudinary.js';
import { disconnectDatabase, getPrismaClient } from '../src/config/database.js';
import logger from '../src/config/logger.js';

const CATEGORY_SOURCE_IMAGES = {
  Music:
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  Technology:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  Business:
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
  Sports:
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
  Entertainment:
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  Conferences:
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
  Theatre:
    'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
  Workshops:
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
};

const DEFAULT_SOURCE_IMAGE =
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80';

function getSourceImage(category) {
  if (!category) return DEFAULT_SOURCE_IMAGE;
  const key = Object.keys(CATEGORY_SOURCE_IMAGES).find(
    (k) => k.toLowerCase() === String(category).trim().toLowerCase()
  );
  return key ? CATEGORY_SOURCE_IMAGES[key] : DEFAULT_SOURCE_IMAGE;
}

async function main() {
  if (!isCloudinaryConfigured()) {
    console.error(
      'Cloudinary credentials in backend/.env are placeholders or missing. Set real CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET first.'
    );
    process.exitCode = 1;
    return;
  }

  const prisma = getPrismaClient();
  const folder = getCloudinaryFolder();
  const events = await prisma.event.findMany({
    where: {
      OR: [{ imageUrl: null }, { imagePublicId: null }],
    },
    orderBy: { createdAt: 'asc' },
  });

  if (events.length === 0) {
    console.log('All existing events already have Cloudinary image URLs.');
    return;
  }

  let updatedCount = 0;
  for (const ev of events) {
    const sourceUrl = getSourceImage(ev.category);
    const publicIdHint = `event-${ev.eventCode.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}`;
    const uploaded = await uploadImageFromUrl(sourceUrl, {
      folder,
      publicIdHint,
    });

    await prisma.event.update({
      where: { id: ev.id },
      data: {
        imageUrl: uploaded.imageUrl,
        imagePublicId: uploaded.imagePublicId,
      },
    });
    updatedCount += 1;
    logger.info(
      { eventId: ev.id, eventCode: ev.eventCode, folder, imagePublicId: uploaded.imagePublicId },
      'Uploaded event cover to Cloudinary'
    );
  }

  console.log(`CLOUDINARY_SYNC_COMPLETE=${updatedCount} folder=${folder}`);
}

main()
  .catch((err) => {
    logger.error({ err }, 'Cloudinary existing event backfill failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
