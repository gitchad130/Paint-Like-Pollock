export interface ImageLayerType {
  id: number;
  type: 'image';
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  visible: boolean;
  name: string;
  opacity: number;
}

export interface SplatterLayerType {
  id: number;
  type: 'splatter';
  drips: { x: number; y: number, size: number, color: string }[];
  zIndex: number;
  visible: boolean;
  name: string;
  opacity: number;
}

export type LayerType = ImageLayerType | SplatterLayerType;

export interface BrushSettings {
    color: string;
    size: number;
    density: number;
    spread: number;
    opacity: number;
}