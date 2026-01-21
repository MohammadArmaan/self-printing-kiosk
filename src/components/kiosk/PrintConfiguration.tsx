import React from 'react';
import { 
  FileText, 
  RotateCcw, 
  Palette, 
  Copy, 
  Maximize,
  Percent
} from 'lucide-react';
import { PrintConfiguration as PrintConfig, PaperSize, Orientation, PrintMode } from '@/context/PrintSessionContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PrintConfigurationProps {
  configuration: PrintConfig;
  onUpdate: (config: Partial<PrintConfig>) => void;
  disabled?: boolean;
}
const PrintConfiguration: React.FC<PrintConfigurationProps> = ({ 
  configuration, 
  onUpdate,
  disabled = false 
}) => {
  const paperSizes: PaperSize[] = ['A4', 'A3', 'A2'];
  const orientations: Orientation[] = ['Portrait', 'Landscape'];
  const printModes: PrintMode[] = ['Color', 'BlackWhite'];

  return (
    <div className={`space-y-6 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* Paper Size */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <FileText className="w-4 h-4" />
          Paper Size
        </Label>
        <div className="grid grid-cols-3 gap-2">
          {paperSizes.map((size) => (
            <Button
              key={size}
              variant={configuration.paperSize === size ? 'default' : 'outline'}
              className="h-12"
              onClick={() => onUpdate({ paperSize: size })}
            >
              {size}
            </Button>
          ))}
        </div>
      </div>

      {/* Orientation */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <RotateCcw className="w-4 h-4" />
          Orientation
        </Label>
        <div className="grid grid-cols-2 gap-2">
          {orientations.map((orientation) => (
            <Button
              key={orientation}
              variant={configuration.orientation === orientation ? 'default' : 'outline'}
              className="h-12"
              onClick={() => onUpdate({ orientation })}
            >
              <div className="flex items-center gap-2">
                <div 
                  className={`border-2 border-current ${
                    orientation === 'Portrait' 
                      ? 'w-3 h-4' 
                      : 'w-4 h-3'
                  }`}
                />
                {orientation}
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Print Mode */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Palette className="w-4 h-4" />
          Print Mode
        </Label>
        <div className="grid grid-cols-2 gap-2">
          {printModes.map((mode) => (
            <Button
              key={mode}
              variant={configuration.printMode === mode ? 'default' : 'outline'}
              className="h-12"
              onClick={() => onUpdate({ printMode: mode })}
            >
              <div className="flex items-center gap-2">
                <div 
                  className={`w-4 h-4 rounded-full ${
                    mode === 'Color' 
                      ? 'bg-gradient-to-br from-red-500 via-green-500 to-blue-500' 
                      : 'bg-gradient-to-br from-gray-700 to-gray-300'
                  }`}
                />
                {mode === 'BlackWhite' ? 'B&W' : mode}
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Copies */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Copy className="w-4 h-4" />
          Number of Copies
        </Label>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-10 w-10"
            onClick={() => onUpdate({ copies: Math.max(1, configuration.copies - 1) })}
          >
            -
          </Button>
          <Input
            type="number"
            value={configuration.copies}
            onChange={(e) => onUpdate({ copies: Math.max(1, parseInt(e.target.value) || 1) })}
            className="h-10 text-center font-semibold"
            min={1}
            max={99}
          />
          <Button
            variant="outline"
            size="sm"
            className="h-10 w-10"
            onClick={() => onUpdate({ copies: Math.min(99, configuration.copies + 1) })}
          >
            +
          </Button>
        </div>
      </div>

      {/* Dimensions */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Maximize className="w-4 h-4" />
          Dimensions (mm)
        </Label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-500">Width</Label>
            <Input
              type="number"
              value={configuration.width}
              onChange={(e) => onUpdate({ width: parseInt(e.target.value) || 0 })}
              className="h-10"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-500">Height</Label>
            <Input
              type="number"
              value={configuration.height}
              onChange={(e) => onUpdate({ height: parseInt(e.target.value) || 0 })}
              className="h-10"
            />
          </div>
        </div>
      </div>

      {/* Scale */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Percent className="w-4 h-4" />
          Scale
        </Label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={25}
            max={200}
            value={configuration.scale}
            onChange={(e) => onUpdate({ scale: parseInt(e.target.value) })}
            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <span className="text-sm font-medium min-w-[50px] text-right">
            {configuration.scale}%
          </span>
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>25%</span>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-6 text-xs"
            onClick={() => onUpdate({ scale: 100 })}
          >
            Fit to Page
          </Button>
          <span>200%</span>
        </div>
      </div>
    </div>
  );
};

export default PrintConfiguration;
