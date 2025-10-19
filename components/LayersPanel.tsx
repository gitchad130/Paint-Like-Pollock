import React, { useState } from 'react';
import { type LayerType } from '../types';
import { DeleteIcon, VisibilityOnIcon, VisibilityOffIcon, SplatterIcon, ImageIcon, DragHandleIcon, LayersIcon } from './icons';

interface LayersPanelProps {
    layers: LayerType[];
    onUpdateLayer: (id: number, updates: Partial<LayerType>) => void;
    onDeleteLayer: (id: number) => void;
    onReorderLayers: (layers: LayerType[]) => void;
    selectedLayerId: number | null;
    onSelectLayer: (id: number | null) => void;
}

export const LayersPanel: React.FC<LayersPanelProps> = ({ layers, onUpdateLayer, onDeleteLayer, onReorderLayers, selectedLayerId, onSelectLayer }) => {
    const [draggedItemId, setDraggedItemId] = useState<number | null>(null);

    const handleDragStart = (e: React.DragEvent<HTMLLIElement>, id: number) => {
        setDraggedItemId(id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLLIElement>) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent<HTMLLIElement>, targetId: number) => {
        e.preventDefault();
        if (draggedItemId === null || draggedItemId === targetId) {
            setDraggedItemId(null);
            return;
        }

        const reorderedLayers = [...layers];
        const draggedItem = reorderedLayers.find(l => l.id === draggedItemId);
        if (!draggedItem) return;

        const targetIndex = reorderedLayers.findIndex(l => l.id === targetId);
        const draggedIndex = reorderedLayers.findIndex(l => l.id === draggedItemId);
        
        reorderedLayers.splice(draggedIndex, 1);
        reorderedLayers.splice(targetIndex, 0, draggedItem);
        
        // Update zIndex based on new order (higher in list = higher zIndex)
        const updatedZLayers = reorderedLayers.reverse().map((layer, index) => ({
            ...layer,
            zIndex: index + 1
        })).reverse();

        onReorderLayers(updatedZLayers);
        setDraggedItemId(null);
    };

    const toggleVisibility = (layer: LayerType) => {
        onUpdateLayer(layer.id, { visible: !layer.visible });
    };

    // Render layers from top to bottom (highest z-index first)
    const sortedLayers = [...layers].sort((a, b) => b.zIndex - a.zIndex);

    return (
        <aside className="w-64 bg-gray-900 p-4 flex flex-col">
            <h2 className="text-lg font-semibold text-gray-300 mb-3 flex items-center gap-2">
                <span className="w-5 h-5"><LayersIcon /></span>
                <span>Layers</span>
            </h2>
            <ul className="space-y-2 overflow-y-auto flex-grow">
                {sortedLayers.map(layer => (
                    <li
                        key={layer.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, layer.id)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, layer.id)}
                        onClick={() => onSelectLayer(layer.id)}
                        className={`p-2 rounded-md flex items-center space-x-2 text-sm transition-colors cursor-pointer ${draggedItemId === layer.id ? 'bg-blue-800' : selectedLayerId === layer.id ? 'bg-gray-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                    >
                        <span className="cursor-move text-gray-500 hover:text-white">
                            <DragHandleIcon />
                        </span>
                        <span className="w-5 h-5">
                            {layer.type === 'splatter' ? <SplatterIcon /> : <ImageIcon />}
                        </span>
                        <span className="flex-grow truncate">{layer.name}</span>
                        <button onClick={(e) => { e.stopPropagation(); toggleVisibility(layer); }} className="w-5 h-5 text-gray-400 hover:text-white">
                            {layer.visible ? <VisibilityOnIcon /> : <VisibilityOffIcon />}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); onDeleteLayer(layer.id); }} className="w-5 h-5 text-gray-400 hover:text-red-500">
                            <DeleteIcon />
                        </button>
                    </li>
                ))}
                 {layers.length === 0 && (
                    <div className="text-center text-gray-500 text-sm pt-4">
                        Click on the canvas to start painting.
                    </div>
                )}
            </ul>
        </aside>
    );
};