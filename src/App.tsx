import React, { useState, useEffect } from 'react';
import { JoinScreen } from './components/JoinScreen';
import { VideoConference } from './components/VideoConference';

function App() {
  const [isInMeeting, setIsInMeeting] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [roomName, setRoomName] = useState('');

  // Check URL parameters for room joining
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const roomParam = urlParams.get('room');
    if (roomParam) {
      setRoomName(decodeURIComponent(roomParam));
    }
  }, []);

  const handleJoin = (name: string, room: string) => {
    setDisplayName(name);
    setRoomName(room);
    setIsInMeeting(true);
  };

  const handleLeave = () => {
    setIsInMeeting(false);
    setDisplayName('');
    setRoomName('');
    // Clear URL parameters
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  return (
    <>
      {isInMeeting ? (
        <VideoConference
          roomName={roomName}
          displayName={displayName}
          onLeave={handleLeave}
        />
      ) : (
        <JoinScreen
          onJoin={handleJoin}
          initialRoomName={roomName}
        />
      )}
    </>
  );
}

export default App;