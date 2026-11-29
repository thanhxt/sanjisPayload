'use client'
import Image from 'next/image';
import type { CSSProperties } from 'react';
import LazyVideo from '@/components/lazy-video';
import { Gallery } from '@/type/galleryType';

export const GALLERY_VIDEOS = ['/gallery1.mp4', '/gallery2.mp4'] as const;

/** Grid cell width: half of the middle third on desktop, half the screen when stacked. */
export const GALLERY_IMAGE_SIZES = '(max-width: 900px) 47vw, 15vw';

// Inline because styled-jsx below does not reach into the LazyVideo child.
const sideVideoStyle: CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '8px',
};

export default function GalleryContent({ gallery }: { gallery: Gallery[] }) {

    return (
        <div className="gallery-outer">
            <div className="gallery-inner">
                <div className="side left">
                    <LazyVideo src={GALLERY_VIDEOS[0]} style={sideVideoStyle} />
                </div>
                <div className="center-grid">
                    {gallery.map((item) => (
                        <div className="grid-item" key={item.id || item.images.id || item.images.filename}>
                            <Image
                                src={item.images.url}
                                alt={item.images.alt || 'Gallery Image'}
                                width={400}
                                height={400}
                                sizes={GALLERY_IMAGE_SIZES}
                                style={{ objectFit: 'cover', borderRadius: '8px' }}
                            />
                        </div>
                    ))}
                </div>
                <div className="side right">
                    <LazyVideo src={GALLERY_VIDEOS[1]} style={sideVideoStyle} />
                </div>
            </div>
            <style jsx>{`
                .gallery-outer {
                    background: black;
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 2rem 0;
                }
                .gallery-inner {
                    display: flex;
                    gap: 1vw;
                    width: 95vw;
                    max-width: 1800px;
                    aspect-ratio: 3/1;
                    height: auto;
                }
                .side {
                    flex: 1;
                    aspect-ratio: 1/1;
                    height: auto;
                    position: relative;
                }
                .center-grid {
                    display: grid;
                    flex: 1;
                    grid-template-columns: 1fr 1fr;
                    grid-template-rows: 1fr 1fr;
                    gap: 1vw;
                    height: 100%;
                }
                .grid-item {
                    position: relative;
                    width: 100%;
                    height: 100%;
                    aspect-ratio: 1;
                    overflow: hidden;
                }
                .grid-item img {
                    width: 100%;
                    height: 100%;
                    transition: transform 0.3s ease;
                }
                @media (max-width: 900px) {
                    .gallery-inner {
                        flex-direction: column;
                        height: auto;
                        max-height: none;
                        gap: 2vw;
                        aspect-ratio: unset;
                    }
                    .side, .center-grid {
                        width: 100%;
                        aspect-ratio: 1/1;
                        height: auto;
                        min-height: unset;
                        max-height: unset;
                    }
                    .center-grid {
                        order: 1;
                    }
                    .side.left {
                        order: 2;
                    }
                    .side.right {
                        order: 3;
                    }
                }
            `}</style>
        </div>
    );
}
