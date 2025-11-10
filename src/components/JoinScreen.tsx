import React, { useState, useEffect, useRef } from 'react';
import { Video, VideoOff, Mic, MicOff, Settings, Users, Clock, Shield, MessageSquare, BarChart3, PenTool, FileText, Users2, FolderOpen, FileEdit, Star, CheckCircle, Lock, Globe, Zap, Heart } from 'lucide-react';
import { SettingsPanel } from './SettingsPanel';

interface JoinScreenProps {
  onJoin: (displayName: string, roomName: string) => void;
  initialRoomName?: string;
}

export const JoinScreen: React.FC<JoinScreenProps> = ({ onJoin, initialRoomName = '' }) => {
  const [displayName, setDisplayName] = useState('');
  const [roomName, setRoomName] = useState(initialRoomName);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Get user media for preview
  useEffect(() => {
    const getUserMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoEnabled,
          audio: audioEnabled
        });
        
        streamRef.current = stream;
        
        if (videoRef.current && videoEnabled) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Failed to get user media:', error);
      }
    };

    getUserMedia();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [videoEnabled, audioEnabled]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim() && roomName.trim()) {
      setIsLoading(true);
      
      // Stop preview stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      // Small delay for better UX
      setTimeout(() => {
        onJoin(displayName.trim(), roomName.trim());
      }, 500);
    }
  };

  const toggleAudio = () => {
    setAudioEnabled(!audioEnabled);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !audioEnabled;
      });
    }
  };

  const toggleVideo = () => {
    setVideoEnabled(!videoEnabled);
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach(track => {
        track.enabled = !videoEnabled;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold mb-2">Joining meeting...</h2>
          <p className="text-gray-400">Please wait while we connect you</p>
        </div>
      </div>
    );
  }

  const features = [
    {
      icon: MessageSquare,
      title: 'Real-time Chat',
      description: 'Instant messaging with emoji support and file sharing'
    },
    {
      icon: BarChart3,
      title: 'Live Polls',
      description: 'Create interactive polls and get instant feedback'
    },
    {
      icon: PenTool,
      title: 'Interactive Whiteboard',
      description: 'Collaborate visually with drawing tools and shapes'
    },
    {
      icon: FileText,
      title: 'Meeting Notes',
      description: 'Take and share notes that sync across all participants'
    },
    {
      icon: Users2,
      title: 'Breakout Rooms',
      description: 'Split into smaller groups for focused discussions'
    },
    {
      icon: FileEdit,
      title: 'Shared Documents',
      description: 'Collaborate on documents in real-time like Google Docs'
    },
    {
      icon: FolderOpen,
      title: 'File Sharing',
      description: 'Share files instantly with all meeting participants'
    },
    {
      icon: Settings,
      title: 'Advanced Settings',
      description: 'Customize video quality, backgrounds, and audio settings'
    }
  ];

  const securityFeatures = [
    {
      icon: Lock,
      title: 'End-to-End Encryption',
      description: 'All communications are encrypted and secure'
    },
    {
      icon: Shield,
      title: 'Privacy Protected',
      description: 'No data collection or tracking of personal information'
    },
    {
      icon: Globe,
      title: 'Open Source',
      description: 'Built on trusted open-source technology'
    }
  ];

  const stats = [
    { number: '10M+', label: 'Meetings Hosted' },
    { number: '99.9%', label: 'Uptime' },
    { number: '256-bit', label: 'Encryption' },
    { number: '50+', label: 'Countries' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, #3b82f6 0%, transparent 50%),
                             radial-gradient(circle at 75% 75%, #8b5cf6 0%, transparent 50%)`
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Hero Content */}
            <div className="space-y-8">
              {/* Header */}
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start space-x-2 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-white">VideoMeet Pro</span>
                </div>
                
                <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                  Professional Video
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"> Conferencing</span>
                </h1>
                
                <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                  Connect, collaborate, and create together with enterprise-grade video conferencing. 
                  Packed with advanced features for modern teams.
                </p>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {stats.map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-2xl lg:text-3xl font-bold text-white mb-1">{stat.number}</div>
                      <div className="text-sm text-gray-400">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Trust Indicators */}
                <div className="flex items-center justify-center lg:justify-start space-x-6 text-sm text-gray-400">
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span>4.9/5 Rating</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>SOC 2 Compliant</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4 text-red-400" />
                    <span>Loved by 10M+ users</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Join Form */}
            <div className="lg:max-w-md mx-auto w-full">
              <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-gray-700/50">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Join Meeting</h2>
                  <p className="text-gray-400">Get ready to join your video call</p>
                </div>

                {/* Preview area */}
                <div className="bg-gray-900 rounded-xl aspect-video mb-6 relative overflow-hidden border-2 border-gray-700">
                  {videoEnabled ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                      <div className="text-center text-white">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <span className="text-xl font-semibold">
                            {displayName ? displayName.charAt(0).toUpperCase() : '?'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400">Camera is off</p>
                      </div>
                    </div>
                  )}

                  {/* Controls overlay */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-3">
                    <button
                      onClick={toggleAudio}
                      className={`p-3 rounded-full transition-all duration-200 ${
                        audioEnabled
                          ? 'bg-gray-700/80 hover:bg-gray-600/80 text-white backdrop-blur-sm'
                          : 'bg-red-600/90 hover:bg-red-700/90 text-white backdrop-blur-sm'
                      }`}
                      title={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
                    >
                      {audioEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    </button>
                    
                    <button
                      onClick={toggleVideo}
                      className={`p-3 rounded-full transition-all duration-200 ${
                        videoEnabled
                          ? 'bg-gray-700/80 hover:bg-gray-600/80 text-white backdrop-blur-sm'
                          : 'bg-red-600/90 hover:bg-red-700/90 text-white backdrop-blur-sm'
                      }`}
                      title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
                    >
                      {videoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                    </button>
                    
                    <button 
                      onClick={() => setShowSettings(true)}
                      className="p-3 rounded-full bg-gray-700/80 hover:bg-gray-600/80 text-white transition-all duration-200 backdrop-blur-sm"
                      title="Settings"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Join form */}
                <form onSubmit={handleJoin} className="space-y-4">
                  <div>
                    <label className="block text-white text-sm font-medium mb-2">
                      Your name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full bg-gray-700/50 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600 transition-all duration-200 backdrop-blur-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-white text-sm font-medium mb-2">
                      Meeting ID
                    </label>
                    <input
                      type="text"
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      placeholder="Enter meeting ID"
                      className="w-full bg-gray-700/50 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600 transition-all duration-200 backdrop-blur-sm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!displayName.trim() || !roomName.trim()}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                  >
                    Join Meeting
                  </button>
                </form>

                <div className="mt-6 p-4 bg-blue-900/20 rounded-lg border border-blue-800/30">
                  <div className="flex items-center space-x-2 text-blue-300 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>Meetings are secure and encrypted end-to-end</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Powerful Features for Modern Teams
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Everything you need for productive meetings, all in one platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:transform hover:scale-105">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="py-20 bg-gradient-to-r from-gray-900 to-blue-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Enterprise-Grade Security
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Your privacy and security are our top priorities
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {securityFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-16 text-center">
            <div className="inline-flex items-center space-x-2 bg-green-900/30 text-green-300 px-6 py-3 rounded-full border border-green-700/50">
              <Shield className="w-5 h-5" />
              <span className="font-medium">SOC 2 Type II Certified • GDPR Compliant • HIPAA Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Transform Your Meetings?
          </h2>
          <p className="text-xl text-gray-400 mb-8">
            Join millions of users who trust VideoMeet Pro for their most important conversations
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
              Start Free Meeting
            </button>
            <button className="bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 border border-gray-600">
              Learn More
            </button>
          </div>

          <div className="mt-8 flex items-center justify-center space-x-8 text-sm text-gray-500">
            <span>✓ No downloads required</span>
            <span>✓ Works in any browser</span>
            <span>✓ Free to use</span>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        isInMeeting={false}
      />
    </div>
  );
};