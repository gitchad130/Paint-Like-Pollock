import React, { useRef } from 'react';
import { ClearIcon, UploadIcon, SaveIcon } from './icons';
import { type BrushSettings, type LayerType, type ImageLayerType } from '../types';

interface ToolbarProps {
  brushSettings: BrushSettings;
  setBrushSettings: (settings: React.SetStateAction<BrushSettings>) => void;
  onClear: () => void;
  onImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSave: () => void;
  selectedLayer: LayerType | null;
  onUpdateLayer: (id: number, updates: Partial<LayerType>) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  brushSettings,
  setBrushSettings,
  onClear,
  onImageUpload,
  onSave,
  selectedLayer,
  onUpdateLayer
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleBrushSettingChange = (param: keyof BrushSettings, value: string | number) => {
    setBrushSettings(prev => ({ ...prev, [param]: value }));
  };
  
  const handleLayerSettingChange = (param: keyof LayerType, value: string | number) => {
    if (selectedLayer) {
        onUpdateLayer(selectedLayer.id, { [param]: value });
    }
  };

  return (
    <aside className="w-64 bg-gray-900 p-4 flex flex-col space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-300 mb-3">Brush Settings</h2>
        <div className="space-y-4">
            <div>
                <label htmlFor="color-picker" className="block text-sm font-medium text-gray-400 mb-1 flex justify-between">
                    <span>Color</span>
                </label>
                <input
                    id="color-picker"
                    type="color"
                    value={brushSettings.color}
                    onChange={(e) => handleBrushSettingChange('color', e.target.value)}
                    className="w-full h-10 p-1 bg-gray-700 border border-gray-600 rounded-md cursor-pointer"
                />
            </div>

            <SliderControl 
                label="Size"
                value={brushSettings.size}
                min={5} max={100} step={1}
                onChange={v => handleBrushSettingChange('size', v)}
            />
            <SliderControl 
                label="Splat Density"
                value={brushSettings.density}
                min={10} max={200} step={5}
                onChange={v => handleBrushSettingChange('density', v)}
            />
            <SliderControl 
                label="Spread"
                value={brushSettings.spread}
                min={10} max={300} step={5}
                onChange={v => handleBrushSettingChange('spread', v)}
            />
             <SliderControl 
                label="Opacity"
                value={brushSettings.opacity}
                min={0.1} max={1} step={0.05}
                onChange={v => handleBrushSettingChange('opacity', v)}
            />
        </div>
      </div>
      
      {selectedLayer && selectedLayer.type === 'image' && (
        <div>
            <h2 className="text-lg font-semibold text-gray-300 mb-3 pt-4 border-t border-gray-700">Image Settings</h2>
            <div className="space-y-4">
                <SliderControl
                    label="Opacity"
                    value={(selectedLayer as ImageLayerType).opacity}
                    min={0} max={1} step={0.05}
                    onChange={v => handleLayerSettingChange('opacity', v)}
                />
            </div>
        </div>
      )}

      <div className="flex-grow"></div>

      <div className="space-y-3 pt-4 border-t border-gray-700">
        <ActionButton onClick={onClear} icon={<ClearIcon />} text="Clear Canvas" />
        <ActionButton onClick={handleUploadClick} icon={<UploadIcon />} text="Upload Image" />
        <ActionButton onClick={onSave} icon={<SaveIcon />} text="Save Creation" />
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={onImageUpload}
        className="hidden"
        accept="image/png, image/jpeg, image/gif"
      />
    </aside>
  );
};

interface SliderControlProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({label, value, min, max, step, onChange}) => (
    <div>
        <label className="block text-sm font-medium text-gray-400 mb-1 flex justify-between">
            <span>{label}</span>
            <span>{value.toFixed ? value.toFixed(2) : value}</span>
        </label>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
    </div>
);

interface ActionButtonProps {
  onClick: () => void;
  icon: React.ReactNode;
  text: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({ onClick, icon, text }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center justify-start p-2 space-x-3 text-left bg-gray-800 hover:bg-gray-700 rounded-md transition-colors"
  >
    <span className="w-5 h-5 text-gray-400">{icon}</span>
    <span className="text-sm font-medium">{text}</span>
  </button>
);