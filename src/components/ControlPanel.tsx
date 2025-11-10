import React from 'react';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  MonitorOff,
  Hand,
  Phone,
  Settings,
  MoreHorizontal,
  Circle,
  Square,
  Heart,
  ThumbsUp,
  Smile,
  Clock,
  Users,
  Wifi,
  Link2,
  Shield,
  MessageSquare,
  BarChart3,
  PenTool,
  FileText,
  Users2,
  FolderOpen,
  FileEdit
} from 'lucide-react';
import { Participant, SidebarPanel } from '../types/conference';

interface ControlPanelProps {
  roomName: string;
  participantCount: number;
  meetingDuration: number;
  connectionStatus: 'good' | 'fair' | 'poor';
  isRecording: boolean;
  localParticipant: Participant | null;
  isScreenSharing: boolean;
  activePanel: SidebarPanel;
  chatMessageCount: number;
  activePollCount: number;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleHandRaise: () => void;
  onToggleRecording: () => void;
  onSendReaction: (reaction: string) => void;
  onShareLink: () => void;
  onPanelChange: (panel: SidebarPanel) => void;
  onOpenSettings: () => void;
  onLeave: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  roomName,
  participantCount,
  meetingDuration,
  connectionStatus,
  isRecording,
  localParticipant,
  isScreenSharing,
  activePanel,
  chatMessageCount,
  activePollCount,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onToggleHandRaise,
  onToggleRecording,
  onSendReaction,
  onShareLink,
  onPanelChange,
  onOpenSettings,
  onLeave,
}) => {
  const [showReactions, setShowReactions] = React.useState(false);
  const [showMoreOptions, setShowMoreOptions] = React.useState(false);

  const reactions = [
    { emoji: '👍', name: 'thumbsup' },
    { emoji: '❤️', name: 'heart' },
    { emoji: '😊', name: 'smile' },
    { emoji: '👏', name: 'clap' },
    { emoji: '🎉', name: 'celebrate' },
  ];

  const advancedFeatures = [
    { id: 'poll', icon: BarChart3, label: 'Polls', badge: activePollCount },
    { id: 'notes', icon: FileText, label: 'Notes' },
    { id: 'breakout', icon: Users2, label: 'Breakout Rooms' },
    { id: 'files', icon: FolderOpen, label: 'File Share' },
    { id: 'documents', icon: FileEdit, label: 'Collaborative Documents' },
  ];

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionColor = () => {
    switch (connectionStatus) {
      case 'good': return 'text-green-400';
      case 'fair': return 'text-yellow-400';
      case 'poor': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="bg-gray-800 border-t border-gray-700 px-4 py-2">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Left side - Meeting info */}
        <div className="flex items-center space-x-4">
          <div>
            <div className="flex items-center space-x-4">
              <h1 className="text-white font-medium text-base truncate max-w-48">{roomName}</h1>
              
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1 text-gray-400">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(meetingDuration)}</span>
                </div>
                
                <div className="flex items-center space-x-1 text-gray-400">
                  <Users className="w-4 h-4" />
                  <span>{participantCount} participants</span>
                </div>
                
                <div className={`flex items-center space-x-1 ${getConnectionColor()}`}>
                  <Wifi className="w-4 h-4" />
                  <span className="capitalize">{connectionStatus}</span>
                </div>
              </div>
            </div>
          </div>

          {isRecording && (
            <div className="flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Recording</span>
            </div>
          )}
        </div>

        {/* Center - Main controls */}
        <div className="flex items-center space-x-2">
          {/* Audio control */}
          <button
            onClick={onToggleAudio}
            className={`p-3 rounded-full transition-colors ${
              localParticipant?.audioMuted 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-gray-600 hover:bg-gray-500 text-white'
            }`}
            title={localParticipant?.audioMuted ? 'Unmute' : 'Mute'}
          >
            {localParticipant?.audioMuted ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          {/* Video control */}
          <button
            onClick={onToggleVideo}
            className={`p-3 rounded-full transition-colors ${
              localParticipant?.videoMuted 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-gray-600 hover:bg-gray-500 text-white'
            }`}
            title={localParticipant?.videoMuted ? 'Turn on camera' : 'Turn off camera'}
          >
            {localParticipant?.videoMuted ? (
              <VideoOff className="w-5 h-5" />
            ) : (
              <Video className="w-5 h-5" />
            )}
          </button>

          {/* Screen share */}
          <button
            onClick={onToggleScreenShare}
            className={`p-3 rounded-full transition-colors ${
              isScreenSharing 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-gray-600 hover:bg-gray-500 text-white'
            }`}
            title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
          >
            {isScreenSharing ? (
              <MonitorOff className="w-5 h-5" />
            ) : (
              <Monitor className="w-5 h-5" />
            )}
          </button>

          {/* Hand raise */}
          <button
            onClick={onToggleHandRaise}
            className={`p-3 rounded-full transition-colors ${
              localParticipant?.handRaised 
                ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                : 'bg-gray-600 hover:bg-gray-500 text-white'
            }`}
            title={localParticipant?.handRaised ? 'Lower hand' : 'Raise hand'}
          >
            <Hand className="w-5 h-5" />
          </button>

          {/* Chat - Next to hand raise */}
          <button
            onClick={() => onPanelChange(activePanel === 'chat' ? null : 'chat')}
            className={`p-3 rounded-full relative transition-colors ${
              activePanel === 'chat'
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-600 hover:bg-gray-500 text-white'
            }`}
            title="Chat"
          >
            <MessageSquare className="w-5 h-5" />
            {chatMessageCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {chatMessageCount > 99 ? '99+' : chatMessageCount}
              </span>
            )}
          </button>

          {/* Participants - Next to chat */}
          <button
            onClick={() => onPanelChange(activePanel === 'participants' ? null : 'participants')}
            className={`p-3 rounded-full relative transition-colors ${
              activePanel === 'participants'
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-600 hover:bg-gray-500 text-white'
            }`}
            title="Participants"
          >
            <Users className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {participantCount}
            </span>
          </button>

          {/* Reactions */}
          <div className="relative">
            <button
              onClick={() => setShowReactions(!showReactions)}
              className="p-3 rounded-full bg-gray-600 hover:bg-gray-500 text-white transition-colors"
              title="Send reaction"
            >
              <Smile className="w-5 h-5" />
            </button>
            
            {showReactions && (
              <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-lg p-2 flex space-x-2 z-50">
                {reactions.map((reaction) => (
                  <button
                    key={reaction.name}
                    onClick={() => {
                      onSendReaction(reaction.name);
                      setShowReactions(false);
                    }}
                    className="p-2 rounded hover:bg-gray-600 transition-colors text-lg"
                    title={`Send ${reaction.name}`}
                  >
                    {reaction.emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* More options - Contains advanced features */}
          <div className="relative">
            <button
              onClick={() => setShowMoreOptions(!showMoreOptions)}
              className="p-3 rounded-full bg-gray-600 hover:bg-gray-500 text-white transition-colors"
              title="More options"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            
            {showMoreOptions && (
              <div className="absolute bottom-full mb-2 right-0 bg-gray-700 rounded-lg py-2 min-w-56 z-50">
                {/* Advanced Features */}
                <div className="px-3 py-2 text-xs text-gray-400 font-medium uppercase tracking-wide border-b border-gray-600 mb-1">
                  Advanced Features
                </div>
                
                {/* Whiteboard - Special case, opens in full screen */}
                <button
                  onClick={() => {
                    onPanelChange(activePanel === 'whiteboard' ? null : 'whiteboard');
                    setShowMoreOptions(false);
                  }}
                  className={`w-full px-4 py-2 text-left hover:bg-gray-600 transition-colors flex items-center space-x-3 ${
                    activePanel === 'whiteboard' ? 'text-blue-400 bg-gray-600' : 'text-white'
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  <span>Whiteboard</span>
                </button>

                {advancedFeatures.map((feature) => {
                  const Icon = feature.icon;
                  const isActive = activePanel === feature.id;
                  
                  return (
                    <button
                      key={feature.id}
                      onClick={() => {
                        onPanelChange(isActive ? null : feature.id as SidebarPanel);
                        setShowMoreOptions(false);
                      }}
                      className={`w-full px-4 py-2 text-left hover:bg-gray-600 transition-colors flex items-center justify-between ${
                        isActive ? 'text-blue-400 bg-gray-600' : 'text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-4 h-4" />
                        <span>{feature.label}</span>
                      </div>
                      {feature.badge && feature.badge > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {feature.badge > 99 ? '99+' : feature.badge}
                        </span>
                      )}
                    </button>
                  );
                })}

                <hr className="border-gray-600 my-2" />
                
                {/* Recording */}
                <button
                  onClick={() => {
                    onToggleRecording();
                    setShowMoreOptions(false);
                  }}
                  className="w-full px-4 py-2 text-left text-white hover:bg-gray-600 transition-colors flex items-center space-x-3"
                >
                  {isRecording ? (
                    <>
                      <Square className="w-4 h-4 text-red-400" />
                      <span>Stop recording</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 text-red-400" />
                      <span>Start recording</span>
                    </>
                  )}
                </button>
                
                {/* Settings */}
                <button 
                  onClick={() => {
                    onOpenSettings();
                    setShowMoreOptions(false);
                  }}
                  className="w-full px-4 py-2 text-left text-white hover:bg-gray-600 transition-colors flex items-center space-x-3"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
              </div>
            )}
          </div>

          {/* Leave call */}
          <button
            onClick={onLeave}
            className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors ml-4"
            title="Leave call"
          >
            <Phone className="w-5 h-5 transform rotate-135" />
          </button>
        </div>

        {/* Right side - Share and security */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onShareLink}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Link2 className="w-4 h-4" />
            <span>Share link</span>
          </button>
          
          <div className="flex items-center space-x-1 text-green-400 text-sm">
            <Shield className="w-4 h-4" />
            <span>Secure</span>
          </div>
        </div>
      </div>
    </div>
  );
};