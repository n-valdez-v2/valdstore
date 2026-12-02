'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

const SLIDES = [
    {
        id: 1,
        image: '/modelo-hero.png', // El modelo agachado en pose estilo referencia
        alt: 'Modelo Under Armour Colección Urbana',
        scaleClass: 'h-[96%] md:h-[104%] scale-105 origin-bottom',
    },
    {
        id: 2,
        image: '/modelo-everlast-clean.png', // 👈 NUEVA MODELO EVERLAST SIN FONDO
        alt: 'Modelo Everlast Conjunto Deportivo',
        scaleClass: 'h-[95%] md:h-[102%] scale-100 origin-bottom',
    },
];

export default function Hero3DShowcase() {
    const [current, setCurrent] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);

    const prevSlide = () =>
        setCurrent((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
    const nextSlide = () =>
        setCurrent((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));

    // Cambio automático animado cada 5 segundos
    useEffect(() => {
        if (!isPlaying) return;
        const timer = setInterval(() => {
            nextSlide();
        }, 5000);
        return () => clearInterval(timer);
    }, [isPlaying, current]);

    return (
        <div className="relative w-full h-[520px] sm:h-[620px] lg:h-[680px] flex items-end justify-center lg:justify-end select-none">
            {/* Imagen del modelo a gran escala */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={SLIDES[current].id}
                    initial={{ opacity: 0, x: 45, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -45, scale: 0.98 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 w-full h-full flex items-end justify-center lg:justify-end"
                >
                    {/* Movimiento sutil continuo para darle vida al modelo */}
                    <motion.img
                        src={SLIDES[current].image}
                        alt={SLIDES[current].alt}
                        fetchPriority="high"
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                        className={`${SLIDES[current].scaleClass} w-auto max-w-none object-contain object-bottom drop-shadow-[0_24px_32px_rgba(20,14,9,0.4)]`}
                    />
                </motion.div>
            </AnimatePresence>

            {/* Controles inferiores derechos estilo referencia (Play/Pause + Flechas) */}
            <div className="absolute bottom-7 right-0 z-20 flex items-center gap-2.5">
                <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    aria-label={isPlaying ? 'Pausar carrusel' : 'Reproducir carrusel'}
                    className="w-9 h-9 rounded-full border-2 border-espresso-dark/40 bg-cream-light/30 backdrop-blur-xs hover:bg-cream-light text-espresso-dark flex items-center justify-center transition cursor-pointer"
                >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                </button>
                <button
                    onClick={prevSlide}
                    aria-label="Anterior"
                    className="w-9 h-9 rounded-full bg-espresso-dark hover:bg-brand-bronze text-cream-light flex items-center justify-center transition cursor-pointer shadow-md"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                    onClick={nextSlide}
                    aria-label="Siguiente"
                    className="w-9 h-9 rounded-full bg-espresso-dark hover:bg-brand-bronze text-cream-light flex items-center justify-center transition cursor-pointer shadow-md"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}