'use client';

import React from 'react';
import { preload } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import Image from 'next/image';

export const HERO_VIDEO = '/LandingPageVideo2.mp4';
/** First frame of the hero video, shown until the video can play. */
export const HERO_POSTER = '/LandingPageVideo2-poster.jpg';

export default function LandingPage() {
    // The poster is the first thing visitors see; fetch it before anything below the fold.
    preload(HERO_POSTER, { as: 'image', fetchPriority: 'high' });

    return (
        <div className="relative h-screen w-full overflow-hidden">
            {/* Main Video */}
            <video
                autoPlay
                loop
                muted
                playsInline
                poster={HERO_POSTER}
                className="absolute inset-0 w-full h-full object-cover"
            >
                <source src={HERO_VIDEO} type="video/mp4" />
                Your browser does not support the video tag.
            </video>

            {/* Dark Border Overlay */}
            <div className="absolute inset-0 bg-black/20" />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/60" />

            {/* Content Overlay */}
            <div className="relative z-10 flex flex-col items-center justify-center h-full">
                <div className="w-48 h-48 mb-8">
                    <Image 
                        src="/sanjislogo.svg" 
                        alt="Sanji's Kitchen Logo" 
                        width={192}
                        height={192}
                        preload
                        className="w-full h-full invert"
                    />
                </div>
                <ChevronDown 
                className="w-12 h-12 text-white animate-bounce cursor-pointer" 
                onClick={() => {
                    if (typeof window !== 'undefined') {
                        window.scrollTo({
                            top: window.innerHeight,
                            behavior: 'smooth'
                        });
                    }
                }} />
            </div>
        </div>
    );
}