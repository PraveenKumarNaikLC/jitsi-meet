import React, { useEffect, useRef, useState } from 'react';
import { Participant } from '../types/conference';
import { Mic, MicOff, Video, VideoOff, Hand, ChevronLeft, ChevronRight, Users, Maximize2 } from 'lucide-react';

interface VideoGridProps {
  participants: Participant[];
  isScreenSharing: boolean;
}

export const VideoGrid: React.FC<VideoGridProps> = ({ participants, isScreenSharing }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const participantsPerPage = 12;
  const totalPages = Math.ceil(participants.length / participantsPerPage);
  
  // Get participants for current page
  const getCurrentPageParticipants = () => {
    const startIndex = currentPage * participantsPerPage;
    const endIndex = startIndex + participantsPerPage;
    return participants.slice(startIndex, endIndex);
  };

  const getGridLayout = (count: number) => {
    if (count <= 1) return { cols: 1, rows: 1, className: 'grid-cols-1' };
    if (count <= 2) return { cols: 2, rows: 1, className: 'grid-cols-2' };
    if (count <= 4) return { cols: 2, rows: 2, className: 'grid-cols-2' };
    if (count <= 6) return { cols: 3, rows: 2, className: 'grid-cols-3' };
    if (count <= 9) return { cols: 3, rows: 3, className: 'grid-cols-3' };
    if (count <= 12) return { cols: 4, rows: 3, className: 'grid-cols-4' };
    return { cols: 4, rows: 3, className: 'grid-cols-4' };
  };

  const currentParticipants = getCurrentPageParticipants();
  const gridLayout = getGridLayout(currentParticipants.length);

  const nextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (isScreenSharing) {
    return (
      <div className="flex-1 p-4">
        <div className="h-full flex flex-col space-y-3">
          {/* Screen share area */}
          <div className="flex-1 bg-gray-900 rounded-xl flex items-center justify-center border-2 border-blue-500 shadow-2xl relative">
            <div className="text-center text-white">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Video className="w-10 h-10" />
              </div>
              <p className="text-xl font-semibold mb-2">Screen sharing in progress</p>
              <p className="text-gray-400">Shared content will appear here</p>
            </div>
            
            {/* Fullscreen button */}
            <button
              onClick={toggleFullscreen}
              className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-lg transition-colors backdrop-blur-sm"
              title="Toggle fullscreen"
            >
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
          
          {/* Participant thumbnails */}
          <div className="flex space-x-3 max-h-32 overflow-x-auto pb-2">
            {participants.map((participant) => (
              <ParticipantTile key={participant.id} participant={participant} isSmall />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 relative">
      {/* Main grid */}
      <div className={`grid ${gridLayout.className} gap-4 h-full transition-all duration-500 ease-in-out`}>
        {currentParticipants.map((participant, index) => (
          <div
            key={participant.id}
            className="transform transition-all duration-300 ease-in-out"
            style={{
              animationDelay: `${index * 50}ms`,
              animation: 'fadeInScale 0.5s ease-out forwards'
            }}
          >
            <ParticipantTile participant={participant} />
          </div>
        ))}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-4 bg-gray-800/90 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg border border-gray-700">
          <button
            onClick={prevPage}
            disabled={currentPage === 0}
            className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
            title="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-white text-sm font-medium">
              {currentPage * participantsPerPage + 1}-{Math.min((currentPage + 1) * participantsPerPage, participants.length)} of {participants.length}
            </span>
          </div>
          
          <div className="flex space-x-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i === currentPage ? 'bg-blue-500' : 'bg-gray-600 hover:bg-gray-500'
                }`}
                title={`Page ${i + 1}`}
              />
            ))}
          </div>
          
          <button
            onClick={nextPage}
            disabled={currentPage === totalPages - 1}
            className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
            title="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Fullscreen button */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 p-3 bg-gray-800/90 hover:bg-gray-700/90 text-white rounded-lg transition-colors backdrop-blur-sm shadow-lg border border-gray-700"
        title="Toggle fullscreen"
      >
        <Maximize2 className="w-5 h-5" />
      </button>

      {/* Page indicator */}
      {totalPages > 1 && (
        <div className="absolute top-4 left-4 bg-gray-800/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg border border-gray-700">
          <div className="flex items-center space-x-2 text-white text-sm">
            <Users className="w-4 h-4" />
            <span>Page {currentPage + 1} of {totalPages}</span>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

interface ParticipantTileProps {
  participant: Participant;
  isSmall?: boolean;
}

const ParticipantTile: React.FC<ParticipantTileProps> = ({ participant, isSmall = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasVideo, setHasVideo] = useState(false);
  const tileClass = isSmall 
    ? "w-36 h-28 rounded-xl flex-shrink-0" 
    : "aspect-video rounded-xl";

  useEffect(() => {
    // Check for existing video element
    const existingVideo = document.getElementById(`remoteVideo_${participant.id}`) as HTMLVideoElement;
    if (existingVideo && videoRef.current && !participant.isLocal) {
      try {
        videoRef.current.srcObject = existingVideo.srcObject;
        setHasVideo(true);
      } catch (error) {
        console.warn('Error setting video source:', error);
        setHasVideo(false);
      }
    } else if (participant.isLocal && videoRef.current) {
      // For local participant, try to get user media
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasVideo(true);
          }
        })
        .catch(() => {
          setHasVideo(false);
        });
    }
  }, [participant.id, participant.isLocal]);

  return (
    <div 
      id={`participant_${participant.id}`}
      className={`bg-gray-900 relative overflow-hidden border-2 transition-all duration-300 shadow-lg hover:shadow-xl ${tileClass} ${
        participant.dominantSpeaker 
          ? 'border-blue-400 shadow-blue-400/30 shadow-2xl ring-2 ring-blue-400/50' 
          : 'border-gray-700 hover:border-gray-600'
      }`}
    >
      {/* Video element */}
      {!participant.videoMuted && (hasVideo || participant.isLocal) ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={participant.isLocal}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 via-gray-900 to-gray-800">
          <div className="text-center text-white">
            <div className={`${isSmall ? 'w-10 h-10' : 'w-20 h-20'} bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-full flex items-center justify-center mx-auto mb-3 shadow-xl ring-2 ring-blue-500/30`}>
              <span className={`${isSmall ? 'text-lg' : 'text-2xl'} font-bold text-white`}>
                {participant.name.charAt(0).toUpperCase()}
              </span>
            </div>
            {!isSmall && (
              <p className="text-lg font-medium">{participant.name}</p>
            )}
          </div>
        </div>
      )}

      {/* Participant info overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`text-white font-semibold truncate ${isSmall ? 'text-sm' : 'text-base'}`}>
              {participant.name}
              {participant.isLocal && (
                <span className="text-blue-300 ml-1 font-normal">(You)</span>
              )}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {participant.handRaised && (
              <div className="bg-yellow-500 rounded-full p-1.5 animate-bounce">
                <Hand className={`${isSmall ? 'w-3 h-3' : 'w-4 h-4'} text-white`} />
              </div>
            )}
            
            <div className={`rounded-full p-1.5 transition-colors ${
              participant.audioMuted ? 'bg-red-500' : 'bg-green-500'
            }`}>
              {participant.audioMuted ? (
                <MicOff className={`${isSmall ? 'w-3 h-3' : 'w-4 h-4'} text-white`} />
              ) : (
                <Mic className={`${isSmall ? 'w-3 h-3' : 'w-4 h-4'} text-white`} />
              )}
            </div>
            
            {participant.videoMuted && (
              <div className="bg-red-500 rounded-full p-1.5">
                <VideoOff className={`${isSmall ? 'w-3 h-3' : 'w-4 h-4'} text-white`} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Connection status indicator */}
      <div className="absolute top-3 right-3">
        <div className={`w-3 h-3 rounded-full shadow-lg transition-colors ${
          participant.connectionStatus === 'connected' ? 'bg-green-400' :
          participant.connectionStatus === 'connecting' ? 'bg-yellow-400 animate-pulse' :
          'bg-red-400'
        }`}></div>
      </div>

      {/* Speaking indicator */}
      {participant.dominantSpeaker && (
        <div className="absolute top-3 left-3">
          <div className="flex items-center space-x-2 bg-blue-600/90 text-white px-3 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm animate-pulse">
            <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
            <span>Speaking</span>
          </div>
        </div>
      )}

      {/* Audio level indicator */}
      {!participant.audioMuted && participant.dominantSpeaker && (
        <div className="absolute bottom-16 left-3 right-3">
          <div className="bg-green-500/80 h-1 rounded-full animate-pulse"></div>
        </div>
      )}
    </div>
  );
};