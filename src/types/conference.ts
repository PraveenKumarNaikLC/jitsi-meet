export interface Participant {
  id: string;
  name: string;
  isLocal: boolean;
  audioMuted: boolean;
  videoMuted: boolean;
  handRaised: boolean;
  dominantSpeaker: boolean;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
}

export interface ChatMessage {
  id: string;
  participantId: string;
  participantName: string;
  message: string;
  timestamp: Date;
  type: 'text' | 'system';
}

export interface Poll {
  id: string;
  question: string;
  options: string[];
  votes: Record<string, number>;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
}

export interface ConferenceState {
  isConnected: boolean;
  isConnecting: boolean;
  participants: Participant[];
  localParticipant: Participant | null;
  chatMessages: ChatMessage[];
  polls: Poll[];
  isRecording: boolean;
  isSharingScreen: boolean;
  meetingDuration: number;
  roomName: string;
}

export type SidebarPanel = 'chat' | 'participants' | 'poll' | 'whiteboard' | 'notes' | 'breakout' | 'files' | 'documents' | null;