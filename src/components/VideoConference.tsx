import React, { useState } from 'react';
import { useJitsiMeet } from '../hooks/useJitsiMeet';
import { VideoGrid } from './VideoGrid';
import { ControlPanel } from './ControlPanel';
import { ChatPanel } from './ChatPanel';
import { ParticipantList } from './ParticipantList';
import { PollPanel } from './PollPanel';
import { NotesPanel } from './NotesPanel';
import { BreakoutRooms } from './BreakoutRooms';
import { FileShare } from './FileShare';
import { SharedDocuments } from './SharedDocuments';
import { WhiteboardOverlay } from './WhiteboardOverlay';
import { ShareLinkModal } from './ShareLinkModal';
import { SettingsPanel } from './SettingsPanel';
import { SidebarPanel } from '../types/conference';
import { X } from 'lucide-react';

interface VideoConferenceProps {
  roomName: string;
  displayName: string;
  onLeave: () => void;
}

export const VideoConference: React.FC<VideoConferenceProps> = ({
  roomName,
  displayName,
  onLeave,
}) => {
  const {
    conferenceState,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    toggleHandRaise,
    sendChatMessage,
    toggleRecording,
    sendReaction,
    createPoll,
  } = useJitsiMeet(roomName, displayName);

  const [activePanel, setActivePanel] = useState<SidebarPanel>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);

  const meetingLink = `${window.location.origin}?room=${encodeURIComponent(roomName)}`;

  const handleCreatePoll = (question: string, options: string[]) => {
    createPoll(question, options);
  };

  const handlePanelChange = (panel: SidebarPanel) => {
    // Handle special cases for popup modals
    if (panel === 'whiteboard') {
      setShowWhiteboard(true);
      return;
    }
    
    if (panel === 'documents') {
      setShowDocuments(true);
      return;
    }

    // For regular sidebar panels
    setActivePanel(activePanel === panel ? null : panel);
  };

  const renderActivePanel = () => {
    if (!activePanel) return null;

    const panelContent = () => {
      switch (activePanel) {
        case 'chat':
          return <ChatPanel messages={conferenceState.chatMessages} onSendMessage={sendChatMessage} />;
        case 'participants':
          return <ParticipantList participants={conferenceState.participants} />;
        case 'poll':
          return <PollPanel polls={conferenceState.polls} onCreatePoll={handleCreatePoll} />;
        case 'notes':
          return <NotesPanel />;
        case 'breakout':
          return <BreakoutRooms />;
        case 'files':
          return <FileShare />;
        default:
          return null;
      }
    };

    const getPanelTitle = () => {
      switch (activePanel) {
        case 'chat': return 'Chat';
        case 'participants': return 'Participants';
        case 'poll': return 'Polls';
        case 'notes': return 'Notes';
        case 'breakout': return 'Breakout Rooms';
        case 'files': return 'File Share';
        default: return '';
      }
    };

    return (
      <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
        {/* Clean header with just title and close */}
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <h3 className="text-white font-semibold">{getPanelTitle()}</h3>
          <button
            onClick={() => setActivePanel(null)}
            className="p-1 text-gray-400 hover:text-white transition-colors"
            title="Close panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Panel content - Full height without duplicate headers */}
        <div className="flex-1 overflow-hidden">
          {panelContent()}
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video area */}
        <VideoGrid
          participants={conferenceState.participants}
          isScreenSharing={conferenceState.isSharingScreen}
        />

        {/* Individual panels rendered directly */}
        {renderActivePanel()}
      </div>

      {/* Control Panel */}
      <ControlPanel
        roomName={roomName}
        participantCount={conferenceState.participants.length}
        meetingDuration={conferenceState.meetingDuration}
        connectionStatus="good"
        isRecording={conferenceState.isRecording}
        localParticipant={conferenceState.localParticipant}
        isScreenSharing={conferenceState.isSharingScreen}
        activePanel={activePanel}
        chatMessageCount={conferenceState.chatMessages.length}
        activePollCount={conferenceState.polls.filter(p => p.isActive).length}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleScreenShare={toggleScreenShare}
        onToggleHandRaise={toggleHandRaise}
        onToggleRecording={toggleRecording}
        onSendReaction={sendReaction}
        onShareLink={() => setShowShareModal(true)}
        onPanelChange={handlePanelChange}
        onOpenSettings={() => setShowSettings(true)}
        onLeave={onLeave}
      />

      {/* Whiteboard Popup Modal */}
      {showWhiteboard && (
        <WhiteboardOverlay onClose={() => setShowWhiteboard(false)} />
      )}

      {/* Shared Documents Popup Modal */}
      {showDocuments && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl">
            {/* Header */}
            <div className="p-4 border-b border-gray-700 flex items-center justify-between bg-gray-750 rounded-t-xl">
              <h2 className="text-xl font-semibold text-white">Collaborative Documents</h2>
              <button
                onClick={() => setShowDocuments(false)}
                className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-600"
                title="Close documents"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Documents Content */}
            <div className="flex-1 overflow-hidden">
              <SharedDocuments />
            </div>
          </div>
        </div>
      )}

      {/* Share Link Modal */}
      <ShareLinkModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        meetingLink={meetingLink}
        roomName={roomName}
      />

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        isInMeeting={true}
      />
    </div>
  );
}