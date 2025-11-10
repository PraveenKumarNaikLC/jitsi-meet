import React from 'react';
import { Participant } from '../types/conference';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Hand, 
  MoreHorizontal,
  UserX,
  Shield,
  Volume2,
  VolumeX 
} from 'lucide-react';

interface ParticipantListProps {
  participants: Participant[];
}

export const ParticipantList: React.FC<ParticipantListProps> = ({ participants }) => {
  const [selectedParticipant, setSelectedParticipant] = React.useState<string | null>(null);

  return (
    <div className="h-full flex flex-col">
      {/* Participants list - No duplicate header */}
      <div className="flex-1 overflow-y-auto">
        {participants.map((participant) => (
          <div key={participant.id} className="p-3 hover:bg-gray-700 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {/* Avatar */}
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {participant.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                
                {/* Name and status */}
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-white text-sm font-medium">
                      {participant.name}
                    </span>
                    {participant.isLocal && (
                      <span className="text-xs text-gray-400">(You)</span>
                    )}
                    {participant.dominantSpeaker && (
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    )}
                  </div>
                  
                  {/* Connection status */}
                  <div className="flex items-center space-x-1 mt-1">
                    <div className={`w-2 h-2 rounded-full ${
                      participant.connectionStatus === 'connected' ? 'bg-green-400' :
                      participant.connectionStatus === 'connecting' ? 'bg-yellow-400 animate-pulse' :
                      'bg-red-400'
                    }`}></div>
                    <span className="text-xs text-gray-400 capitalize">
                      {participant.connectionStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center space-x-1">
                {/* Hand raised indicator */}
                {participant.handRaised && (
                  <Hand className="w-4 h-4 text-yellow-400" />
                )}

                {/* Audio status */}
                {participant.audioMuted ? (
                  <MicOff className="w-4 h-4 text-red-400" />
                ) : (
                  <Mic className="w-4 h-4 text-green-400" />
                )}

                {/* Video status */}
                {participant.videoMuted ? (
                  <VideoOff className="w-4 h-4 text-red-400" />
                ) : (
                  <Video className="w-4 h-4 text-green-400" />
                )}

                {/* More options (only for non-local participants) */}
                {!participant.isLocal && (
                  <div className="relative">
                    <button
                      onClick={() => setSelectedParticipant(
                        selectedParticipant === participant.id ? null : participant.id
                      )}
                      className="p-1 text-gray-400 hover:text-white transition-colors"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    
                    {selectedParticipant === participant.id && (
                      <div className="absolute right-0 top-full mt-1 bg-gray-700 rounded-lg py-2 min-w-40 z-10">
                        <button className="w-full px-3 py-2 text-left text-white hover:bg-gray-600 transition-colors flex items-center space-x-2">
                          <Volume2 className="w-4 h-4" />
                          <span>Mute for me</span>
                        </button>
                        <button className="w-full px-3 py-2 text-left text-white hover:bg-gray-600 transition-colors flex items-center space-x-2">
                          <Shield className="w-4 h-4" />
                          <span>Make presenter</span>
                        </button>
                        <hr className="border-gray-600 my-1" />
                        <button className="w-full px-3 py-2 text-left text-red-400 hover:bg-gray-600 transition-colors flex items-center space-x-2">
                          <UserX className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium">
          Invite people
        </button>
      </div>
    </div>
  );
};