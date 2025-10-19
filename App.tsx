import React, { useState, useRef, useCallback } from 'react';
import { PaintingCanvas, type PaintingCanvasRef } from './components/PollockCanvas';
import { Toolbar } from './components/Toolbar';
import { ImageLayer } from './components/ImageLayer';
import { LayersPanel } from './components/LayersPanel';
import { type ImageLayerType, type LayerType, type SplatterLayerType, type BrushSettings } from './types';
import { POLLOCK_COLORS } from './constants';

const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const randEl = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const App: React.FC = () => {
  const [brushSettings, setBrushSettings] = useState<BrushSettings>({
      color: POLLOCK_COLORS[0],
      size: 30,
      density: 80,
      spread: 120,
      opacity: 0.8,
  });
  const [layers, setLayers] = useState<LayerType[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<number | null>(null);
  const nextLayerId = useRef<number>(1);
  const canvasRef = useRef<PaintingCanvasRef>(null);
  
  const getNextZIndex = useCallback(() => {
    return layers.length > 0 ? Math.max(...layers.map(l => l.zIndex)) + 1 : 1;
  }, [layers]);

  const handleClearCanvas = () => {
    setLayers(prev => prev.filter(l => l.type === 'image'));
  };

  const addSplatLayer = (x: number, y: number) => {
    const drips: SplatterLayerType['drips'] = [];
    for (let i = 0; i < brushSettings.density; i++) {
        const angle = rand(0, Math.PI * 2);
        const distance = rand(0, brushSettings.spread);
        const dripX = x + Math.cos(angle) * distance;
        const dripY = y + Math.sin(angle) * distance;
        const dripSize = rand(1, brushSettings.size / 3) * (1 - (distance / brushSettings.spread));

        drips.push({
            x: dripX,
            y: dripY,
            size: Math.max(0.5, dripSize),
            color: brushSettings.color,
        });
    }

    // Add central splat
     for (let i = 0; i < brushSettings.density / 4; i++) {
        const angle = rand(0, Math.PI * 2);
        const distance = rand(0, brushSettings.size * 0.8);
        const dripX = x + Math.cos(angle) * distance;
        const dripY = y + Math.sin(angle) * distance;
        const dripSize = rand(1, brushSettings.size / 2);

        drips.push({ x: dripX, y: dripY, size: dripSize, color: brushSettings.color });
    }

    const newLayer: SplatterLayerType = {
        id: nextLayerId.current++,
        type: 'splatter',
        drips,
        zIndex: getNextZIndex(),
        visible: true,
        name: `Splat ${nextLayerId.current - 1}`,
        opacity: brushSettings.opacity,
    };
    setLayers(prev => [...prev, newLayer]);
    setSelectedLayerId(null);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') {
          const img = new Image();
          img.onload = () => {
            const aspectRatio = img.width / img.height;
            const maxWidth = 300;
            const newImage: ImageLayerType = {
              id: nextLayerId.current++,
              type: 'image',
              name: file.name,
              src: e.target?.result as string,
              x: 100,
              y: 100,
              width: maxWidth,
              height: maxWidth / aspectRatio,
              zIndex: getNextZIndex(),
              visible: true,
              opacity: 1,
            };
            setLayers((prevLayers) => [...prevLayers, newImage]);
            setSelectedLayerId(newImage.id);
          };
          img.src = e.target.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const updateLayer = useCallback((id: number, updates: Partial<LayerType>) => {
    setLayers((prevLayers) =>
      // FIX: Add type assertion `as LayerType` to help TypeScript understand the resulting object's type after spreading.
      prevLayers.map((layer) => (layer.id === id ? { ...layer, ...updates } as LayerType : layer))
    );
  }, []);

  const bringToFront = (id: number) => {
    const maxZ = getNextZIndex();
    updateLayer(id, { zIndex: maxZ });
    setSelectedLayerId(id);
  };

  const deleteLayer = (id: number) => {
    setLayers((prevLayers) => prevLayers.filter((layer) => layer.id !== id));
    setSelectedLayerId(null);
  };
  
  const handleSave = () => {
    const mainCanvas = canvasRef.current?.getCanvasElement();
    if (!mainCanvas) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = mainCanvas.width;
    tempCanvas.height = mainCanvas.height;
    const ctx = tempCanvas.getContext('2d');

    if (!ctx) return;

    // 1. Draw background canvas (which has all splatters)
    ctx.drawImage(mainCanvas, 0, 0);

    // 2. Draw image layers on top
    const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);
    const imageLayersToDraw = sortedLayers.filter(l => l.type === 'image' && l.visible) as ImageLayerType[];
    
    const imagePromises = imageLayersToDraw.map(imgData => {
      return new Promise<void>(resolve => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          ctx.globalAlpha = imgData.opacity;
          ctx.drawImage(img, imgData.x, imgData.y, imgData.width, imgData.height);
          ctx.globalAlpha = 1;
          resolve();
        };
        img.onerror = () => {
           resolve();
        }
        img.src = imgData.src;
      });
    });

    Promise.all(imagePromises).then(() => {
        const dataUrl = tempCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = 'art-fusion-composition.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
  };

  const splatterLayers = layers.filter(l => l.type === 'splatter') as SplatterLayerType[];
  const imageLayers = layers.filter(l => l.type === 'image') as ImageLayerType[];
  const selectedLayer = layers.find(l => l.id === selectedLayerId) || null;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gray-800 flex flex-col">
      <h1 className="text-center text-2xl font-thin p-3 bg-gray-900 tracking-widest uppercase">
        Art Fusion
      </h1>
      <div className="flex-grow flex min-h-0">
        <Toolbar
          brushSettings={brushSettings}
          setBrushSettings={setBrushSettings}
          onClear={handleClearCanvas}
          onImageUpload={handleImageUpload}
          onSave={handleSave}
          selectedLayer={selectedLayer}
          onUpdateLayer={updateLayer}
        />
        <main className="flex-grow h-full relative bg-gray-700" onClick={() => setSelectedLayerId(null)}>
          <PaintingCanvas ref={canvasRef} splatterLayers={splatterLayers} onAddSplat={addSplatLayer}/>
          {imageLayers.map((image) => (
             image.visible && <ImageLayer
              key={image.id}
              data={image}
              onUpdate={updateLayer}
              onDelete={deleteLayer}
              onBringToFront={bringToFront}
              isSelected={image.id === selectedLayerId}
              onSelect={setSelectedLayerId}
            />
          ))}
        </main>
        <LayersPanel 
            layers={layers}
            onUpdateLayer={updateLayer}
            onDeleteLayer={deleteLayer}
            onReorderLayers={setLayers}
            selectedLayerId={selectedLayerId}
            onSelectLayer={setSelectedLayerId}
        />
      </div>
    </div>
  );
};

export default App;