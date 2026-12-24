import Image from 'next/image';

import Link from '@/components/Link';

import featured from '@/data/gallery-featured.json';

import galleryData from '@/app/gallery-data.json';

import { type GalleryPhoto, describePhoto } from './types';

/** 一大两小，第一张是大图 */
const STRIP_SIZE = 3;

/**
 * 按 data/gallery-featured.json 取首页展示的照片。
 * 照片被改名或删掉时跳过它，用相册里的其他照片补位，版面不会缺一块。
 */
function pickPhotos(photos: GalleryPhoto[]): GalleryPhoto[] {
  const picked = featured.home
    .map((id) => photos.find((photo) => photo.id === id))
    .filter((photo): photo is GalleryPhoto => photo !== undefined);
  const rest = photos.filter((photo) => !picked.includes(photo));
  return [...picked, ...rest].slice(0, STRIP_SIZE);
}

/** 带上这张照片的全部标签，点进相册后看到的就是它 */
function photoHref(photo: GalleryPhoto): string {
  const params = new URLSearchParams(photo.tags.map((tag) => ['tag', tag]));
  const query = params.toString();
  return query ? `/gallery?${query}` : '/gallery';
}

/** 首页的相册入口。保持为服务端组件，避免整份照片清单被打进客户端包 */
export default function FeaturedStrip() {
  const photos = galleryData as GalleryPhoto[];
  if (photos.length < STRIP_SIZE) return null;

  return (
    <section className="py-8">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl leading-8 font-bold tracking-tight text-gray-900 dark:text-gray-100">
          相册
        </h2>
        <Link
          href="/gallery"
          className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 text-base leading-6 font-medium"
        >
          {photos.length} 张照片 · 全部相册 &rarr;
        </Link>
      </div>
      {/* 手机上大图独占一行、两张小图并排；sm 以上大图占左侧两行，小图高度由它撑开 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:grid-rows-2">
        {pickPhotos(photos).map((photo, index) => (
          <Link
            key={photo.id}
            href={photoHref(photo)}
            className={`group relative block overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800 ${
              index === 0
                ? 'col-span-2 aspect-[3/2] sm:row-span-2 xl:aspect-[2/1]'
                : 'aspect-[3/2] sm:aspect-auto'
            }`}
          >
            <Image
              src={photo.src}
              alt={describePhoto(photo)}
              fill
              priority={index === 0}
              // 飞机多在画面下半部，裁切时往下偏
              className="object-cover object-[50%_75%] transition duration-300 group-hover:scale-105"
              sizes={
                index === 0
                  ? '(min-width: 1280px) 850px, (min-width: 768px) 480px, 100vw'
                  : '(min-width: 1280px) 420px, (min-width: 768px) 240px, 50vw'
              }
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
