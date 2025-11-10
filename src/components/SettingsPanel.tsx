import React, { useState, useRef, useEffect } from 'react';
import { Camera, Mic, Monitor, Upload, X, Check, Volume2, Wifi } from 'lucide-react';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  isInMeeting?: boolean;
}

interface MediaDevice {
  deviceId: string;
  label: string;
  kind: string;
}

interface BackgroundOption {
  id: string;
  name: string;
  type: 'none' | 'blur' | 'image';
  url?: string;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  isOpen, 
  onClose, 
  isInMeeting = false 
}) => {
  const [activeTab, setActiveTab] = useState('devices');
  const [devices, setDevices] = useState<MediaDevice[]>([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [selectedMicrophone, setSelectedMicrophone] = useState('');
  const [selectedSpeaker, setSelectedSpeaker] = useState('');
  const [cameraResolution, setCameraResolution] = useState('720p');
  const [selectedBackground, setSelectedBackground] = useState('none');
  const [customBackgrounds, setCustomBackgrounds] = useState<BackgroundOption[]>([]);
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const defaultBackgrounds: BackgroundOption[] = [
    { id: 'none', name: 'None', type: 'none' },
    { id: 'blur', name: 'Blur Background', type: 'blur' },
    { id: 'office', name: 'Modern Office', type: 'image', url: 'https://images.pexels.com/photos/380769/pexels-photo-380769.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
    { id: 'library', name: 'Library', type: 'image', url: 'https://images.pexels.com/photos/2041540/pexels-photo-2041540.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
    { id: 'nature', name: 'Nature View', type: 'image', url: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
    { id: 'city', name: 'City Skyline', type: 'image', url: 'https://images.pexels.com/photos/374870/pexels-photo-374870.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  ];

  const resolutionOptions = [
    { value: '480p', label: '480p (640x480)', width: 640, height: 480 },
    { value: '720p', label: '720p (1280x720)', width: 1280, height: 720 },
    { value: '1080p', label: '1080p (1920x1080)', width: 1920, height: 1080 },
  ];

  const tabs = [
    { id: 'devices', label: 'Devices', icon: Camera },
    { id: 'video', label: 'Video', icon: Monitor },
    { id: 'audio', label: 'Audio', icon: Volume2 },
    { id: 'network', label: 'Network', icon: Wifi },
  ];

  useEffect(() => {
    if (isOpen) {
      getMediaDevices();
      startPreview();
    } else {
      stopPreview();
    }

    return () => {
      stopPreview();
    };
  }, [isOpen]);

  useEffect(() => {
    if (selectedCamera && isOpen) {
      updatePreview();
    }
  }, [selectedCamera, cameraResolution, selectedBackground]);

  const getMediaDevices = async () => {
    try {
      // Request permissions first
      await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      const mediaDevices: MediaDevice[] = deviceList.map(device => ({
        deviceId: device.deviceId,
        label: device.label || `${device.kind} ${device.deviceId.slice(0, 8)}`,
        kind: device.kind,
      }));
      setDevices(mediaDevices);

      // Set default selections
      const cameras = mediaDevices.filter(d => d.kind === 'videoinput');
      const microphones = mediaDevices.filter(d => d.kind === 'audioinput');
      const speakers = mediaDevices.filter(d => d.kind === 'audiooutput');

      if (cameras.length > 0 && !selectedCamera) setSelectedCamera(cameras[0].deviceId);
      if (microphones.length > 0 && !selectedMicrophone) setSelectedMicrophone(microphones[0].deviceId);
      if (speakers.length > 0 && !selectedSpeaker) setSelectedSpeaker(speakers[0].deviceId);
    } catch (error) {
      console.error('Failed to get media devices:', error);
    }
  };

  const startPreview = async () => {
    try {
      const resolution = resolutionOptions.find(r => r.value === cameraResolution);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedCamera ? { exact: selectedCamera } : undefined,
          width: { ideal: resolution?.width || 1280 },
          height: { ideal: resolution?.height || 720 }
        },
        audio: false
      });
      
      setPreviewStream(stream);
      if (previewVideoRef.current) {
        previewVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Failed to start preview:', error);
    }
  };

  const updatePreview = async () => {
    stopPreview();
    await startPreview();
  };

  const stopPreview = () => {
    if (previewStream) {
      previewStream.getTracks().forEach(track => track.stop());
      setPreviewStream(null);
    }
  };

  const applyBackgroundEffect = () => {
    if (!previewVideoRef.current || !canvasRef.current) return;

    const video = previewVideoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const drawFrame = () => {
      if (video.paused || video.ended) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (selectedBackground === 'none') {
        // No background effect
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      } else if (selectedBackground === 'blur') {
        // Apply blur effect
        ctx.filter = 'blur(10px)';
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.filter = 'none';
        
        // Draw person (simplified - in real implementation you'd use ML for person segmentation)
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';
      } else {
        // Apply image background
        const selectedBg = [...defaultBackgrounds, ...customBackgrounds].find(bg => bg.id === selectedBackground);
        if (selectedBg && selectedBg.url) {
          const bgImage = new Image();
          bgImage.crossOrigin = 'anonymous';
          bgImage.onload = () => {
            ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
            // In real implementation, you'd composite the person on top
            ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = 'source-over';
          };
          bgImage.src = selectedBg.url;
        }
      }

      requestAnimationFrame(drawFrame);
    };

    drawFrame();
  };

  useEffect(() => {
    if (previewVideoRef.current && selectedBackground !== 'none') {
      previewVideoRef.current.addEventListener('loadeddata', applyBackgroundEffect);
      return () => {
        previewVideoRef.current?.removeEventListener('loadeddata', applyBackgroundEffect);
      };
    }
  }, [selectedBackground]);

  const handleCustomBackgroundUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newBackground: BackgroundOption = {
          id: `custom-${Date.now()}`,
          name: file.name,
          type: 'image',
          url: e.target?.result as string,
        };
        setCustomBackgrounds(prev => [...prev, newBackground]);
        setSelectedBackground(newBackground.id);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeCustomBackground = (id: string) => {
    setCustomBackgrounds(prev => prev.filter(bg => bg.id !== id));
    if (selectedBackground === id) {
      setSelectedBackground('none');
    }
  };

  const handleSaveSettings = () => {
    // Save settings to localStorage or send to parent component
    const settings = {
      selectedCamera,
      selectedMicrophone,
      selectedSpeaker,
      cameraResolution,
      selectedBackground,
      customBackgrounds
    };
    localStorage.setItem('videoConferenceSettings', JSON.stringify(settings));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-5xl h-[85vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 bg-gray-750 border-r border-gray-700 p-4">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 flex">
            {/* Settings Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeTab === 'devices' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Camera</h3>
                    <select
                      value={selectedCamera}
                      onChange={(e) => setSelectedCamera(e.target.value)}
                      className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {devices.filter(d => d.kind === 'videoinput').map(device => (
                        <option key={device.deviceId} value={device.deviceId}>
                          {device.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Microphone</h3>
                    <select
                      value={selectedMicrophone}
                      onChange={(e) => setSelectedMicrophone(e.target.value)}
                      className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {devices.filter(d => d.kind === 'audioinput').map(device => (
                        <option key={device.deviceId} value={device.deviceId}>
                          {device.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Speaker</h3>
                    <select
                      value={selectedSpeaker}
                      onChange={(e) => setSelectedSpeaker(e.target.value)}
                      className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {devices.filter(d => d.kind === 'audiooutput').map(device => (
                        <option key={device.deviceId} value={device.deviceId}>
                          {device.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {activeTab === 'video' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Camera Resolution</h3>
                    <select
                      value={cameraResolution}
                      onChange={(e) => setCameraResolution(e.target.value)}
                      className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {resolutionOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Background</h3>
                    
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      {[...defaultBackgrounds, ...customBackgrounds].map((bg) => (
                        <div
                          key={bg.id}
                          onClick={() => setSelectedBackground(bg.id)}
                          className={`relative aspect-video rounded-lg cursor-pointer border-2 transition-all ${
                            selectedBackground === bg.id
                              ? 'border-blue-500 ring-2 ring-blue-500/50'
                              : 'border-gray-600 hover:border-gray-500'
                          }`}
                        >
                          {bg.type === 'none' && (
                            <div className="w-full h-full bg-gray-700 rounded-lg flex items-center justify-center">
                              <span className="text-gray-400 text-sm">No Background</span>
                            </div>
                          )}
                          {bg.type === 'blur' && (
                            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center relative overflow-hidden">
                              <div className="absolute inset-0 backdrop-blur-sm bg-white/10"></div>
                              <span className="text-white text-sm font-medium relative z-10">Blur</span>
                            </div>
                          )}
                          {bg.type === 'image' && bg.url && (
                            <img
                              src={bg.url}
                              alt={bg.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          )}
                          
                          {selectedBackground === bg.id && (
                            <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-1">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          )}
                          
                          {bg.id.startsWith('custom-') && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeCustomBackground(bg.id);
                              }}
                              className="absolute top-2 left-2 bg-red-500 hover:bg-red-600 rounded-full p-1 transition-colors"
                            >
                              <X className="w-3 h-3 text-white" />
                            </button>
                          )}
                          
                          <div className="absolute bottom-2 left-2 right-2">
                            <span className="text-white text-xs font-medium bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
                              {bg.name}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Custom Background</span>
                      </button>
                      
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleCustomBackgroundUpload}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'audio' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Audio Settings</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-white">Noise Cancellation</label>
                        <input type="checkbox" className="toggle" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-white">Echo Cancellation</label>
                        <input type="checkbox" className="toggle" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-white">Auto Gain Control</label>
                        <input type="checkbox" className="toggle" defaultChecked />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Volume Levels</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-white text-sm mb-2">Microphone Volume</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          defaultValue="75"
                          className="w-full"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-white text-sm mb-2">Speaker Volume</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          defaultValue="80"
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'network' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Connection Quality</h3>
                    
                    <div className="bg-gray-700 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-300">Connection Status</span>
                        <span className="text-green-400 font-medium">Good</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Bandwidth</span>
                        <span className="text-white">2.5 Mbps</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Latency</span>
                        <span className="text-white">45ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Packet Loss</span>
                        <span className="text-white">0.1%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Bandwidth Settings</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-white text-sm mb-2">Video Quality</label>
                        <select className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                          <option value="auto">Auto (Recommended)</option>
                          <option value="high">High Quality</option>
                          <option value="medium">Medium Quality</option>
                          <option value="low">Low Quality</option>
                        </select>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-white">Limit Bandwidth Usage</label>
                        <input type="checkbox" className="toggle" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Preview Panel */}
            <div className="w-80 border-l border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Preview</h3>
              <div className="bg-gray-900 rounded-xl aspect-video relative overflow-hidden">
                <video
                  ref={previewVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className={`absolute inset-0 w-full h-full ${selectedBackground === 'none' ? 'hidden' : ''}`}
                />
                <div className="absolute bottom-3 left-3 bg-black/50 text-white px-2 py-1 rounded text-sm backdrop-blur-sm">
                  {cameraResolution} • {selectedBackground === 'none' ? 'No Background' : 
                   selectedBackground === 'blur' ? 'Blur' : 'Custom Background'}
                </div>
              </div>
              
              <div className="mt-4 text-sm text-gray-400">
                <p>This preview shows how you'll appear to others in the meeting.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveSettings}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};