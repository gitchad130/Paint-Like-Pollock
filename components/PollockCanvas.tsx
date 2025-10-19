import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { type SplatterLayerType } from '../types';

// Helper function for random values
const rand = (min: number, max: number) => Math.random() * (max - min) + min;

interface PaintingCanvasProps {
    splatterLayers: SplatterLayerType[];
    onAddSplat: (x: number, y: number) => void;
}

export interface PaintingCanvasRef {
  getCanvasElement: () => HTMLCanvasElement | null;
}

export const PaintingCanvas = forwardRef<PaintingCanvasRef, PaintingCanvasProps>(({ splatterLayers, onAddSplat }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  
  useImperativeHandle(ref, () => ({
    getCanvasElement: () => canvasRef.current,
  }));

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    onAddSplat(x, y);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;
    
    let animationFrameId: number;

    const render = () => {
        const ctx = contextRef.current;
        if (!ctx) return;

        const { width, height } = canvas.getBoundingClientRect();
        ctx.clearRect(0, 0, width, height);

        const sortedLayers = [...splatterLayers].sort((a, b) => a.zIndex - b.zIndex);

        sortedLayers.forEach(layer => {
            if (layer.visible) {
                ctx.globalAlpha = layer.opacity;
                layer.drips.forEach(drip => {
                    ctx.fillStyle = drip.color;
                    ctx.beginPath();
                    ctx.arc(drip.x, drip.y, drip.size, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
        });
        ctx.globalAlpha = 1;
        animationFrameId = requestAnimationFrame(render);
    }
    
    const resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
            const { width, height } = entry.contentRect;
            const dpr = window.devicePixelRatio || 1;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.scale(dpr, dpr);
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              contextRef.current = ctx;
            }
        }
        cancelAnimationFrame(animationFrameId);
        render();
    });

    resizeObserver.observe(parent);

    return () => {
        resizeObserver.disconnect();
        cancelAnimationFrame(animationFrameId);
    };

  }, [splatterLayers]);


  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full cursor-crosshair"
      onClick={handleCanvasClick}
    />
  );
});
