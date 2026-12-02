import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';

/**
 * CursorMaskReveal
 * Adapted from Framer CursorMaskReveal (CursorMaskReveal-MSVA)
 * Renders the foreground image in grayscale and reveals the full-color image
 * underneath through a cursor-following radial mask spotlight.
 */
export default function CursorMaskReveal({
  src,
  alt = '',
  maskWidth = 220,
  sourceRect = null,
  enableHoverReveal = true,
  className = '',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [containerSize, setContainerSize] = useState({ w: 460, h: 380 });
  const [maskPos, setMaskPos] = useState({ x: 0.5, y: 0.5 });
  const [isInside, setIsInside] = useState(false);
  const [loadedImg, setLoadedImg] = useState(null);
  const [maskCanvas, setMaskCanvas] = useState(null);

  // Create soft radial spotlight mask offscreen (zero CORS/network issues)
  useEffect(() => {
    const size = 256;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const mctx = off.getContext('2d');
    if (!mctx) return;

    const grad = mctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.12,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    mctx.fillStyle = grad;
    mctx.fillRect(0, 0, size, size);
    setMaskCanvas(off);
  }, []);

  // Load portrait image
  useEffect(() => {
    if (!src || typeof window === 'undefined') return;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedImg(img);
    img.src = src;
  }, [src]);

  // Track container size with ResizeObserver
  useLayoutEffect(() => {
    const ref = containerRef.current;
    if (!ref || typeof window === 'undefined') return;

    const updateSize = () => {
      const rect = ref.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize({
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        });
      }
    };
    updateSize();

    const ro = new window.ResizeObserver(updateSize);
    ro.observe(ref);
    return () => ro.disconnect();
  }, []);

  // Pointer & scroll tracking
  useEffect(() => {
    const ref = containerRef.current;
    if (!ref || typeof window === 'undefined') return;

    let lastMouse = { x: null, y: null };

    const updateMaskFromPointer = (clientX, clientY) => {
      lastMouse.x = clientX;
      lastMouse.y = clientY;
      const rect = ref.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        setIsInside(true);
        setMaskPos({ x: x / rect.width, y: y / rect.height });
      } else {
        setIsInside(false);
      }
    };

    const handlePointerMove = (e) => updateMaskFromPointer(e.clientX, e.clientY);
    const handlePointerLeave = () => setIsInside(false);
    const handleScroll = () => {
      if (lastMouse.x !== null && lastMouse.y !== null) {
        updateMaskFromPointer(lastMouse.x, lastMouse.y);
      }
    };

    ref.addEventListener('pointermove', handlePointerMove);
    ref.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      ref.removeEventListener('pointermove', handlePointerMove);
      ref.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  // Draw B/W foreground + cursor-masked color reveal underneath
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg || !maskCanvas) return;

    const { w, h } = containerSize;
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(w * DPR));
    canvas.height = Math.max(1, Math.round(h * DPR));

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const drawContain = (image, filter = 'none') => {
      const natW = image.naturalWidth || image.width;
      const natH = image.naturalHeight || image.height;
      if (!natW || !natH) return;

      const sx = sourceRect ? sourceRect.sx : 0;
      const sy = sourceRect ? sourceRect.sy : 0;
      const sw = sourceRect ? sourceRect.sw : natW;
      const sh = sourceRect ? sourceRect.sh : natH;

      const scale = Math.min(w / sw, h / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      const dx = (w - dw) / 2;
      const dy = h - dh; // Anchor bottom cleanly
      ctx.save();
      ctx.filter = filter;
      ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
      ctx.restore();
    };

    if (!enableHoverReveal) {
      // Black/Dark theme: always show full natural color, no hover color change
      drawContain(loadedImg, 'grayscale(0%) saturate(1.06)');
      return;
    }

    // Light/White theme: Color foreground + cursor-masked B/W reveal on hover
    drawContain(loadedImg, 'grayscale(0%) saturate(1.06)');

    if (isInside) {
      const cx = maskPos.x * w;
      const cy = maskPos.y * h;
      const half = maskWidth / 2;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(maskCanvas, cx - half, cy - half, maskWidth, maskWidth);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'destination-over';
      drawContain(loadedImg, 'grayscale(100%) contrast(1.08)');
      ctx.restore();
    }
  }, [loadedImg, maskCanvas, containerSize, maskPos, maskWidth, isInside, sourceRect, enableHoverReveal]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden select-none ${enableHoverReveal ? 'cursor-crosshair' : 'cursor-default'} ${className}`}
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
      />
      {!loadedImg && (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain"
        />
      )}
    </div>
  );
}
