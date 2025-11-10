import React, { useRef, useEffect, useState } from 'react';
import { Pen, Eraser, Square, Circle, Type, Download, Trash2, Undo, Redo, X, Move, Minus, Plus, Palette, Users, Maximize2 } from 'lucide-react';

interface WhiteboardOverlayProps {
  onClose: () => void;
}

interface DrawingPath {
  tool: string;
  color: string;
  size: number;
  points: { x: number; y: number }[];
}

export const WhiteboardOverlay: React.FC<WhiteboardOverlayProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedTool, setSelectedTool] = useState('pen');
  const [selectedColor, setSelectedColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);
  const [paths, setPaths] = useState<DrawingPath[]>([]);
  const [currentPath, setCurrentPath] = useState<DrawingPath | null>(null);
  const [undoStack, setUndoStack] = useState<DrawingPath[][]>([]);
  const [redoStack, setRedoStack] = useState<DrawingPath[][]>([]);

  const tools = [
    { id: 'select', icon: Move, label: 'Select' },
    { id: 'pen', icon: Pen, label: 'Pen' },
    { id: 'eraser', icon: Eraser, label: 'Eraser' },
    { id: 'rectangle', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'text', icon: Type, label: 'Text' },
  ];

  const colors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00',
    '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#000080',
    '#808080', '#C0C0C0', '#800000', '#808000', '#008080', '#FF69B4'
  ];

  const brushSizes = [1, 2, 3, 5, 8, 12, 16, 20];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      redrawCanvas();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw all paths
    paths.forEach(path => {
      drawPath(ctx, path);
    });

    // Draw current path
    if (currentPath) {
      drawPath(ctx, currentPath);
    }
  };

  const drawPath = (ctx: CanvasRenderingContext2D, path: DrawingPath) => {
    if (path.points.length < 2) return;

    ctx.beginPath();
    ctx.strokeStyle = path.color;
    ctx.lineWidth = path.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (path.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.moveTo(path.points[0].x, path.points[0].y);
    
    for (let i = 1; i < path.points.length; i++) {
      ctx.lineTo(path.points[i].x, path.points[i].y);
    }
    
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  };

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectedTool === 'select') return;

    setIsDrawing(true);
    const pos = getMousePos(e);
    
    const newPath: DrawingPath = {
      tool: selectedTool,
      color: selectedColor,
      size: brushSize,
      points: [pos]
    };
    
    setCurrentPath(newPath);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentPath) return;

    const pos = getMousePos(e);
    const updatedPath = {
      ...currentPath,
      points: [...currentPath.points, pos]
    };
    
    setCurrentPath(updatedPath);
    redrawCanvas();
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentPath) return;

    setIsDrawing(false);
    
    // Add current path to paths
    const newPaths = [...paths, currentPath];
    setPaths(newPaths);
    
    // Add to undo stack
    setUndoStack(prev => [...prev, paths]);
    setRedoStack([]); // Clear redo stack
    
    setCurrentPath(null);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;

    const previousState = undoStack[undoStack.length - 1];
    setRedoStack(prev => [...prev, paths]);
    setPaths(previousState);
    setUndoStack(prev => prev.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;

    const nextState = redoStack[redoStack.length - 1];
    setUndoStack(prev => [...prev, paths]);
    setPaths(nextState);
    setRedoStack(prev => prev.slice(0, -1));
  };

  const handleClearAll = () => {
    setUndoStack(prev => [...prev, paths]);
    setPaths([]);
    setRedoStack([]);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'whiteboard.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  useEffect(() => {
    redrawCanvas();
  }, [paths, currentPath]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl">
        {/* Header with Toolbar */}
        <div className="bg-gray-750 border-b border-gray-700 p-4 rounded-t-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Pen className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Interactive Whiteboard</h2>
                <p className="text-sm text-gray-400">Collaborate in real-time with your team</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2 bg-green-900/30 text-green-300 px-3 py-1.5 rounded-lg border border-green-700/50">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <Users className="w-4 h-4" />
                <span className="text-sm font-medium">3 collaborators</span>
              </div>
              
              <button
                onClick={onClose}
                className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-lg"
                title="Close whiteboard"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-between">
            {/* Left side - Tools */}
            <div className="flex items-center space-x-6">
              {/* Drawing tools */}
              <div className="flex items-center space-x-2">
                {tools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => setSelectedTool(tool.id)}
                      className={`p-2.5 rounded-lg transition-colors ${
                        selectedTool === tool.id
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                      title={tool.label}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>

              {/* Color palette */}
              <div className="flex items-center space-x-2">
                <Palette className="w-4 h-4 text-gray-400" />
                <div className="flex items-center space-x-1">
                  {colors.slice(0, 12).map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-6 h-6 rounded border-2 transition-all ${
                        selectedColor === color 
                          ? 'border-white scale-110 shadow-lg' 
                          : 'border-gray-600 hover:border-gray-400'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Brush size */}
              <div className="flex items-center space-x-2">
                <span className="text-white text-sm font-medium">Size:</span>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setBrushSize(Math.max(1, brushSize - 1))}
                    className="p-1 text-gray-400 hover:text-white transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-white text-sm w-8 text-center">{brushSize}</span>
                  <button
                    onClick={() => setBrushSize(Math.min(50, brushSize + 1))}
                    className="p-1 text-gray-400 hover:text-white transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center space-x-1">
                  {brushSizes.slice(0, 6).map((size) => (
                    <button
                      key={size}
                      onClick={() => setBrushSize(size)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        brushSize === size
                          ? 'border-blue-500 bg-blue-600 shadow-lg'
                          : 'border-gray-600 hover:border-gray-400'
                      }`}
                      title={`${size}px`}
                    >
                      <div 
                        className="rounded-full"
                        style={{ 
                          backgroundColor: selectedColor,
                          width: `${Math.min(size, 12)}px`, 
                          height: `${Math.min(size, 12)}px` 
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right side - Actions */}
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 py-2 rounded-lg transition-colors text-sm"
              >
                <Undo className="w-4 h-4" />
                <span>Undo</span>
              </button>
              <button 
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 py-2 rounded-lg transition-colors text-sm"
              >
                <Redo className="w-4 h-4" />
                <span>Redo</span>
              </button>
              <button 
                onClick={handleSave}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
              >
                <Download className="w-4 h-4" />
                <span>Save</span>
              </button>
              <button 
                onClick={handleClearAll}
                className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>

        {/* Canvas area */}
        <div className="flex-1 bg-white relative overflow-hidden">
          <canvas 
            ref={canvasRef}
            className="absolute inset-0 w-full h-full cursor-crosshair"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => setIsDrawing(false)}
            style={{ 
              cursor: selectedTool === 'pen' ? 'crosshair' : 
                     selectedTool === 'eraser' ? 'grab' :
                     selectedTool === 'select' ? 'default' : 'crosshair'
            }}
          />
          
          {/* Grid overlay */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-10"
            style={{
              backgroundImage: `
                linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
              `,
              backgroundSize: '20px 20px'
            }}
          />

          {/* Status indicator */}
          <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-2 rounded-lg backdrop-blur-sm">
            <div className="flex items-center space-x-2 text-sm">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: selectedColor }}
              />
              <span>{tools.find(t => t.id === selectedTool)?.label}</span>
              <span>•</span>
              <span>{brushSize}px</span>
            </div>
          </div>

          {/* Instructions */}
          {paths.length === 0 && !currentPath && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center text-gray-400 bg-white/90 p-8 rounded-xl shadow-lg border border-gray-200">
                <Pen className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                <h3 className="text-lg font-semibold mb-2 text-gray-700">Start Drawing</h3>
                <p className="text-gray-600">Select a tool and start drawing on the whiteboard</p>
                <p className="text-sm mt-2 text-gray-500">Your drawings will be visible to all participants</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};