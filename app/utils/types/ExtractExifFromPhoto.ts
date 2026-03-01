import * as exifr from 'exifr';

// function to extract EXIF data from photos
export async function extractExifForPhotos(photos: File[]) {
  const results = [];

  for (const file of photos) {
    const buffer = Buffer.from(await file.arrayBuffer());

    const exif = await exifr.parse(buffer).catch(() => null);

    results.push({
      hasExif: !!exif,
      exif,
    });
  }

  return results;
}
