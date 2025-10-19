import React, { useState, useRef, useCallback, useEffect } from 'react';
import { type ImageLayerType, type LayerType } from '../types';
import { DeleteIcon, ResizeIcon } from './icons';

interface ImageLayerProps {
  data: ImageLayerType;
  onUpdate: (id: number, updates: Partial<LayerType>) => void;
  onDelete: (id: number) => void;
  onBringToFront: (id: number) => void;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

export const ImageLayer: React.FC<ImageLayerProps> = ({ data, onUpdate, onDelete, onBringToFront, isSelected, onSelect }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  
  const dragStartPos = useRef({ x: 0, y: 0 });
  const elementStartPos = useRef({ x: 0, y: 0 });
  const elementStartSize = useRef({ width: 0, height: 0 });

  const handleInteractionStart = (e: React.MouseEvent<HTMLDivElement>, type: 'drag' | 'resize') => {
    e.preventDefault();
    e.stopPropagation();
    onBringToFront(data.id);
    onSelect(data.id);
    dragStartPos.current = { x: e.clientX, y: e.clientY };

    if (type === 'drag') {
        setIsDragging(true);
        elementStartPos.current = { x: data.x, y: data.y };
    } else {
        setIsResizing(true);
        elementStartSize.current = { width: data.width, height: data.height };
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;
      onUpdate(data.id, { x: elementStartPos.current.x + dx, y: elementStartPos.current.y + dy });
    }
    if (isResizing) {
      const dx = e.clientX - dragStartPos.current.x;
      const newWidth = Math.max(50, elementStartSize.current.width + dx);
      const aspectRatio = elementStartSize.current.width / elementStartSize.current.height;
      const newHeight = newWidth / aspectRatio;
      onUpdate(data.id, { width: newWidth, height: newHeight });
    }
  }, [isDragging, isResizing, data.id, onUpdate]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div
      className={`absolute group select-none cursor-move border-2 ${isSelected ? 'border-blue-500' : 'border-transparent hover:border-blue-500'}`}
      style={{
        left: `${data.x}px`,
        top: `${data.y}px`,
        width: `${data.width}px`,
        height: `${data.height}px`,
        zIndex: data.zIndex,
        opacity: data.opacity,
      }}
      onMouseDown={(e) => handleInteractionStart(e, 'drag')}
    >
      <img src={data.src} alt="user upload" className="w-full h-full object-contain" draggable="false" />
      <button
        onClick={(e) => {
            e.stopPropagation();
            onDelete(data.id);
        }}
        className="absolute top-0 right-0 -mt-3 -mr-3 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Delete image"
      >
        <DeleteIcon />
      </button>
      <div
        className="absolute bottom-0 right-0 -mb-2 -mr-2 w-5 h-5 bg-blue-500 rounded-full cursor-nwse-resize opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
        onMouseDown={(e) => handleInteractionStart(e, 'resize')}
      >
        <ResizeIcon />
      </div>
    </div>
  );
};