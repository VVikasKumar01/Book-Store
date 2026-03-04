import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import './BookScroll.css';

const TOTAL_FRAMES = 40;

const getFrameUrl = (i) => {
    const num = String(i + 1).padStart(3, '0');
    return `/frames/ezgif-frame-${num}.jpg`;
};

const scenes = [
    {
        id: 'scene-0',
        text: 'Midnight Books',
        sub: 'Stories That Move You.',
        align: 'center',
        start: 0,
        peak: 0.06,
        end: 0.22,
    },
    {
        id: 'scene-1',
        text: 'Curated Classics\n& New Voices.',
        sub: null,
        align: 'left',
        start: 0.22,
        peak: 0.35,
        end: 0.52,
    },
    {
        id: 'scene-2',
        text: 'Paper. Ink. Craft.',
        sub: null,
        align: 'right',
        start: 0.52,
        peak: 0.65,
        end: 0.78,
    },
    {
        id: 'scene-3',
        text: 'Start Your\nNext Chapter.',
        sub: null,
        align: 'center',
        isCta: true,
        start: 0.78,
        peak: 0.88,
        end: 1.0,
    },
];

// Easing helper for smooth interpolation
function lerp(a, b, t) {
    return a + (b - a) * t;
}

const BookScroll = () => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const imagesRef = useRef([]);
    const currentFrameRef = useRef(0);
    const rafRef = useRef(null);

    const [loaded, setLoaded] = useState(false);
    const [loadProgress, setLoadProgress] = useState(0);

    const { scrollYProgress } = useScroll({ target: containerRef });

    // Preload all frames
    useEffect(() => {
        let loadedCount = 0;
        const images = [];

        for (let i = 0; i < TOTAL_FRAMES; i++) {
            const img = new Image();
            img.src = getFrameUrl(i);
            img.onload = () => {
                loadedCount++;
                setLoadProgress(Math.round((loadedCount / TOTAL_FRAMES) * 100));
                if (loadedCount === TOTAL_FRAMES) {
                    setLoaded(true);
                }
            };
            img.onerror = () => {
                loadedCount++;
                setLoadProgress(Math.round((loadedCount / TOTAL_FRAMES) * 100));
                if (loadedCount === TOTAL_FRAMES) {
                    setLoaded(true);
                }
            };
            images.push(img);
        }
        imagesRef.current = images;
    }, []);

    // Draw frame to canvas (contain-fit, centered)
    const drawFrame = useCallback((index) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const img = imagesRef.current[index];
        if (!img || !img.complete || !img.naturalWidth) return;

        const cw = canvas.width;
        const ch = canvas.height;
        ctx.clearRect(0, 0, cw, ch);

        // Contain-fit centering
        const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        const dx = (cw - drawW) / 2;
        const dy = (ch - drawH) / 2;

        // Draw the actual frame in the center
        ctx.drawImage(img, dx, dy, drawW, drawH);
    }, []);

    // Resize canvas to match window
    useEffect(() => {
        const resize = () => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            drawFrame(currentFrameRef.current);
        };
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, [drawFrame]);

    // Scroll → frame update using RAF
    useEffect(() => {
        const unsubscribe = scrollYProgress.on('change', (latest) => {
            const targetFrame = Math.round(latest * (TOTAL_FRAMES - 1));
            const clampedFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetFrame));

            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = requestAnimationFrame(() => {
                currentFrameRef.current = clampedFrame;
                if (loaded) drawFrame(clampedFrame);
            });
        });
        return () => {
            unsubscribe();
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [scrollYProgress, loaded, drawFrame]);

    // Draw first frame when loaded
    useEffect(() => {
        if (loaded) drawFrame(0);
    }, [loaded, drawFrame]);

    return (
        <div className="book-scroll-container" ref={containerRef}>
            {/* Sticky Canvas */}
            <div className="book-scroll-sticky">
                {!loaded && (
                    <div className="book-loader">
                        <div className="book-loader__ring">
                            <svg viewBox="0 0 80 80" fill="none">
                                <circle cx="40" cy="40" r="34" stroke="#1a1a1a" strokeWidth="6" />
                                <circle
                                    cx="40"
                                    cy="40"
                                    r="34"
                                    stroke="url(#grad)"
                                    strokeWidth="6"
                                    strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 34 * (loadProgress / 100)} ${2 * Math.PI * 34}`}
                                    strokeDashoffset={2 * Math.PI * 34 * 0.25}
                                />
                                <defs>
                                    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#cfb160" />
                                        <stop offset="100%" stopColor="#a38245" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                        <p className="book-loader__text">Opening the book… {loadProgress}%</p>
                    </div>
                )}

                <canvas
                    ref={canvasRef}
                    className="book-canvas"
                    style={{ opacity: loaded ? 1 : 0 }}
                    aria-hidden="true"
                />

                {/* Text Overlays */}
                {loaded &&
                    scenes.map((scene) => (
                        <SceneOverlay
                            key={scene.id}
                            scene={scene}
                            scrollYProgress={scrollYProgress}
                        />
                    ))}

                {/* Scroll hint */}
                <motion.div
                    className="scroll-hint"
                    style={{
                        opacity: useTransform(scrollYProgress, [0, 0.08], [1, 0]),
                    }}
                >
                    <span>scroll</span>
                    <div className="scroll-hint__line" />
                </motion.div>
            </div>
        </div>
    );
};

function buildOpacity(scrollYProgress, start, peak, end) {
    return useTransform(
        scrollYProgress,
        [start, peak, Math.min(end - 0.01, peak + 0.01), end],
        [0, 1, 1, 0]
    );
}

const SceneOverlay = ({ scene, scrollYProgress }) => {
    const { text, sub, align, isCta, start, peak, end } = scene;
    const opacity = buildOpacity(scrollYProgress, start, peak, end);

    const translateY = useTransform(
        scrollYProgress,
        [start, peak, end],
        [30, 0, -30]
    );

    const alignClass =
        align === 'left'
            ? 'scene-overlay--left'
            : align === 'right'
                ? 'scene-overlay--right'
                : 'scene-overlay--center';

    return (
        <motion.div className={`scene-overlay ${alignClass}`} style={{ opacity, y: translateY }}>
            <h2 className="scene-overlay__title">
                {text.split('\n').map((line, i) => (
                    <span key={i}>
                        {line}
                        {i < text.split('\n').length - 1 && <br />}
                    </span>
                ))}
            </h2>
            {sub && <p className="scene-overlay__sub">{sub}</p>}
            {isCta && (
                <a href="#books" className="scene-overlay__cta">
                    Explore the Collection →
                </a>
            )}
        </motion.div>
    );
};

export default BookScroll;
