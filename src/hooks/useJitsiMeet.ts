import { useState, useEffect, useCallback, useRef } from 'react';
import { ConferenceState, Participant, ChatMessage, Poll } from '../types/conference';
import { v4 as uuidv4 } from 'uuid';
import { getJitsiConfig, JITSI_INIT_OPTIONS, getConferenceOptions } from '../config/jitsi';

declare global {
  interface Window {
    JitsiMeetJS: any;
  }
}

export const useJitsiMeet = (roomName: string, displayName: string) => {
  const [conferenceState, setConferenceState] = useState<ConferenceState>({
    isConnected: false,
    isConnecting: false,
    participants: [],
    localParticipant: null,
    chatMessages: [],
    polls: [],
    isRecording: false,
    isSharingScreen: false,
    meetingDuration: 0,
    roomName,
  });

  const connectionRef = useRef<any>(null);
  const conferenceRef = useRef<any>(null);
  const localTracksRef = useRef<any[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const JitsiMeetJS = useRef<any>(null);
  const initializationAttempted = useRef(false);
  const jitsiConfig = getJitsiConfig();

  // Initialize Jitsi Meet
  useEffect(() => {
    const initJitsi = async () => {
      if (initializationAttempted.current) return;
      initializationAttempted.current = true;

      console.log('Starting Jitsi initialization with config:', jitsiConfig);
      setConferenceState(prev => ({ ...prev, isConnecting: true }));

      // Wait for JitsiMeetJS to be available
      let attempts = 0;
      const maxAttempts = 100;
      
      while (!window.JitsiMeetJS && attempts < maxAttempts) {
        console.log(`Waiting for JitsiMeetJS... attempt ${attempts + 1}`);
        await new Promise(resolve => setTimeout(resolve, 200));
        attempts++;
      }

      if (!window.JitsiMeetJS) {
        console.warn('JitsiMeetJS not loaded, creating demo conference');
        createDemoConference();
        return;
      }

      JitsiMeetJS.current = window.JitsiMeetJS;
      
      try {
        console.log('Initializing JitsiMeetJS...');
        JitsiMeetJS.current.init(JITSI_INIT_OPTIONS);
        JitsiMeetJS.current.setLogLevel(JitsiMeetJS.current.logLevels.ERROR);
        
        await connectToJitsi();
      } catch (error) {
        console.error('Failed to initialize Jitsi:', error);
        createDemoConference();
      }
    };

    initJitsi();

    return () => {
      cleanup();
    };
  }, [roomName, displayName]);

  const createDemoConference = () => {
    console.log('Creating demo conference with multiple participants...');
    
    const localParticipant: Participant = {
      id: 'local',
      name: displayName,
      isLocal: true,
      audioMuted: false,
      videoMuted: false,
      handRaised: false,
      dominantSpeaker: false,
      connectionStatus: 'connected',
    };

    // Create demo participants for testing grid layout
    const demoParticipants: Participant[] = [
      {
        id: 'demo-1',
        name: 'Alice Johnson',
        isLocal: false,
        audioMuted: false,
        videoMuted: false,
        handRaised: false,
        dominantSpeaker: true,
        connectionStatus: 'connected',
      },
      {
        id: 'demo-2',
        name: 'Bob Smith',
        isLocal: false,
        audioMuted: true,
        videoMuted: false,
        handRaised: false,
        dominantSpeaker: false,
        connectionStatus: 'connected',
      },
      {
        id: 'demo-3',
        name: 'Carol Davis',
        isLocal: false,
        audioMuted: false,
        videoMuted: true,
        handRaised: true,
        dominantSpeaker: false,
        connectionStatus: 'connected',
      },
      {
        id: 'demo-4',
        name: 'David Wilson',
        isLocal: false,
        audioMuted: false,
        videoMuted: false,
        handRaised: false,
        dominantSpeaker: false,
        connectionStatus: 'connected',
      },
      {
        id: 'demo-5',
        name: 'Emma Brown',
        isLocal: false,
        audioMuted: false,
        videoMuted: false,
        handRaised: false,
        dominantSpeaker: false,
        connectionStatus: 'connected',
      },
      {
        id: 'demo-6',
        name: 'Frank Miller',
        isLocal: false,
        audioMuted: true,
        videoMuted: false,
        handRaised: false,
        dominantSpeaker: false,
        connectionStatus: 'connected',
      },
      {
        id: 'demo-7',
        name: 'Grace Lee',
        isLocal: false,
        audioMuted: false,
        videoMuted: false,
        handRaised: false,
        dominantSpeaker: false,
        connectionStatus: 'connected',
      },
      {
        id: 'demo-8',
        name: 'Henry Taylor',
        isLocal: false,
        audioMuted: false,
        videoMuted: true,
        handRaised: false,
        dominantSpeaker: false,
        connectionStatus: 'connected',
      },
    ];

    const welcomeMessage: ChatMessage = {
      id: uuidv4(),
      participantId: 'system',
      participantName: 'System',
      message: 'Welcome to the meeting! This is a demo conference showing the video grid layout.',
      timestamp: new Date(),
      type: 'system',
    };

    setConferenceState(prev => ({
      ...prev,
      isConnected: true,
      isConnecting: false,
      localParticipant,
      participants: [localParticipant, ...demoParticipants],
      chatMessages: [welcomeMessage],
    }));

    // Start meeting timer
    timerRef.current = setInterval(() => {
      setConferenceState(prev => ({
        ...prev,
        meetingDuration: prev.meetingDuration + 1,
      }));
    }, 1000);

    // Simulate participants joining over time
    setTimeout(() => {
      const additionalParticipants: Participant[] = [
        {
          id: 'demo-9',
          name: 'Ivy Chen',
          isLocal: false,
          audioMuted: false,
          videoMuted: false,
          handRaised: false,
          dominantSpeaker: false,
          connectionStatus: 'connected',
        },
        {
          id: 'demo-10',
          name: 'Jack Robinson',
          isLocal: false,
          audioMuted: false,
          videoMuted: false,
          handRaised: false,
          dominantSpeaker: false,
          connectionStatus: 'connected',
        },
        {
          id: 'demo-11',
          name: 'Kate Anderson',
          isLocal: false,
          audioMuted: true,
          videoMuted: false,
          handRaised: false,
          dominantSpeaker: false,
          connectionStatus: 'connected',
        },
        {
          id: 'demo-12',
          name: 'Liam Garcia',
          isLocal: false,
          audioMuted: false,
          videoMuted: false,
          handRaised: false,
          dominantSpeaker: false,
          connectionStatus: 'connected',
        },
      ];

      setConferenceState(prev => ({
        ...prev,
        participants: [...prev.participants, ...additionalParticipants],
      }));

      // Add more participants after another delay
      setTimeout(() => {
        const moreParticipants: Participant[] = [
          {
            id: 'demo-13',
            name: 'Maya Patel',
            isLocal: false,
            audioMuted: false,
            videoMuted: false,
            handRaised: false,
            dominantSpeaker: false,
            connectionStatus: 'connected',
          },
          {
            id: 'demo-14',
            name: 'Noah Kim',
            isLocal: false,
            audioMuted: false,
            videoMuted: true,
            handRaised: false,
            dominantSpeaker: false,
            connectionStatus: 'connected',
          },
          {
            id: 'demo-15',
            name: 'Olivia Martinez',
            isLocal: false,
            audioMuted: false,
            videoMuted: false,
            handRaised: true,
            dominantSpeaker: false,
            connectionStatus: 'connected',
          },
        ];

        setConferenceState(prev => ({
          ...prev,
          participants: [...prev.participants, ...moreParticipants],
        }));
      }, 5000);
    }, 3000);
  };

  const connectToJitsi = async () => {
    try {
      console.log('Creating Jitsi connection with config:', jitsiConfig);
      
      // Create connection with production configuration
      const connection = new JitsiMeetJS.current.JitsiConnection(null, null, {
        hosts: jitsiConfig.hosts,
        serviceUrl: jitsiConfig.serviceUrl,
        clientNode: jitsiConfig.clientNode,
        websocket: jitsiConfig.websocket,
        bosh: jitsiConfig.serviceUrl,
      });
      
      connectionRef.current = connection;

      connection.addEventListener(
        JitsiMeetJS.current.events.connection.CONNECTION_ESTABLISHED,
        onConnectionSuccess
      );
      connection.addEventListener(
        JitsiMeetJS.current.events.connection.CONNECTION_FAILED,
        onConnectionFailed
      );
      connection.addEventListener(
        JitsiMeetJS.current.events.connection.CONNECTION_DISCONNECTED,
        onConnectionDisconnected
      );

      console.log('Connecting to Jitsi server...');
      connection.connect();
    } catch (error) {
      console.error('Failed to connect:', error);
      createDemoConference();
    }
  };

  const onConnectionSuccess = async () => {
    console.log('Connection established successfully');
    try {
      // Create local tracks with production settings
      let tracks: any[] = [];
      try {
        console.log('Creating local tracks...');
        tracks = await JitsiMeetJS.current.createLocalTracks({
          devices: ['audio', 'video'],
          resolution: jitsiConfig.resolution,
          constraints: jitsiConfig.constraints
        });
        console.log('Local tracks created successfully:', tracks.length);
      } catch (trackError) {
        console.warn('Failed to create local tracks:', trackError);
        // Continue without local tracks
      }

      localTracksRef.current = tracks;

      // Create conference with production options
      const conferenceOptions = getConferenceOptions(roomName);
      const conference = connectionRef.current.initJitsiConference(
        roomName.toLowerCase(), 
        conferenceOptions
      );

      conferenceRef.current = conference;
      console.log('Conference created with options:', conferenceOptions);

      // Add comprehensive event listeners
      conference.addEventListener(JitsiMeetJS.current.events.conference.TRACK_ADDED, onRemoteTrack);
      conference.addEventListener(JitsiMeetJS.current.events.conference.TRACK_REMOVED, onTrackRemoved);
      conference.addEventListener(JitsiMeetJS.current.events.conference.CONFERENCE_JOINED, onConferenceJoined);
      conference.addEventListener(JitsiMeetJS.current.events.conference.CONFERENCE_FAILED, onConferenceFailed);
      conference.addEventListener(JitsiMeetJS.current.events.conference.USER_JOINED, onUserJoined);
      conference.addEventListener(JitsiMeetJS.current.events.conference.USER_LEFT, onUserLeft);
      conference.addEventListener(JitsiMeetJS.current.events.conference.DISPLAY_NAME_CHANGED, onDisplayNameChanged);
      conference.addEventListener(JitsiMeetJS.current.events.conference.TRACK_MUTE_CHANGED, onTrackMuteChanged);
      conference.addEventListener(JitsiMeetJS.current.events.conference.DOMINANT_SPEAKER_CHANGED, onDominantSpeakerChanged);
      conference.addEventListener(JitsiMeetJS.current.events.conference.MESSAGE_RECEIVED, onMessageReceived);
      conference.addEventListener(JitsiMeetJS.current.events.conference.PARTICIPANT_PROPERTY_CHANGED, onParticipantPropertyChanged);
      conference.addEventListener(JitsiMeetJS.current.events.conference.RECORDING_STATE_CHANGED, onRecordingStateChanged);
      conference.addEventListener(JitsiMeetJS.current.events.conference.CONFERENCE_ERROR, onConferenceError);
      conference.addEventListener(JitsiMeetJS.current.events.conference.KICKED, onKicked);
      conference.addEventListener(JitsiMeetJS.current.events.conference.PARTICIPANT_KICKED, onParticipantKicked);

      // Add local tracks to conference
      tracks.forEach(track => {
        try {
          conference.addTrack(track);
          console.log('Added track to conference:', track.getType());
        } catch (error) {
          console.warn('Failed to add track:', error);
        }
      });

      // Set display name and join
      conference.setDisplayName(displayName);
      console.log('Joining conference...');
      conference.join();

    } catch (error) {
      console.error('Failed to create conference:', error);
      createDemoConference();
    }
  };

  const onConnectionFailed = (error: any) => {
    console.error('Connection failed:', error);
    setConferenceState(prev => ({ 
      ...prev, 
      isConnecting: false,
      isConnected: false 
    }));
    
    // Show user-friendly error message
    const errorMessage: ChatMessage = {
      id: uuidv4(),
      participantId: 'system',
      participantName: 'System',
      message: `Connection failed: ${error.message || 'Unable to connect to the server'}. Switching to demo mode.`,
      timestamp: new Date(),
      type: 'system',
    };
    
    setConferenceState(prev => ({
      ...prev,
      chatMessages: [errorMessage],
    }));
    
    // Fallback to demo mode
    setTimeout(() => createDemoConference(), 2000);
  };

  const onConnectionDisconnected = () => {
    console.log('Connection disconnected');
    setConferenceState(prev => ({ 
      ...prev, 
      isConnected: false,
      isConnecting: false 
    }));
  };

  const onConferenceFailed = (error: any) => {
    console.error('Conference failed:', error);
    createDemoConference();
  };

  const onConferenceError = (error: any) => {
    console.error('Conference error:', error);
  };

  const onKicked = (participant: any, reason: string) => {
    console.log('Kicked from conference:', participant, reason);
    // Handle being kicked from the conference
  };

  const onParticipantKicked = (kicked: any, kicker: any, reason: string) => {
    console.log('Participant kicked:', kicked, 'by', kicker, 'reason:', reason);
  };

  const onConferenceJoined = () => {
    console.log('Conference joined successfully');
    
    const localParticipant: Participant = {
      id: 'local',
      name: displayName,
      isLocal: true,
      audioMuted: false,
      videoMuted: false,
      handRaised: false,
      dominantSpeaker: false,
      connectionStatus: 'connected',
    };

    setConferenceState(prev => ({
      ...prev,
      isConnected: true,
      isConnecting: false,
      localParticipant,
      participants: [localParticipant],
    }));

    // Start meeting timer
    timerRef.current = setInterval(() => {
      setConferenceState(prev => ({
        ...prev,
        meetingDuration: prev.meetingDuration + 1,
      }));
    }, 1000);

    // Add welcome message
    setTimeout(() => {
      const welcomeMessage: ChatMessage = {
        id: uuidv4(),
        participantId: 'system',
        participantName: 'System',
        message: 'Welcome to the meeting! You have successfully joined.',
        timestamp: new Date(),
        type: 'system',
      };
      
      setConferenceState(prev => ({
        ...prev,
        chatMessages: [welcomeMessage],
      }));
    }, 1000);
  };

  const onUserJoined = (id: string) => {
    console.log('User joined:', id);
    const participant: Participant = {
      id,
      name: conferenceRef.current?.getParticipantById(id)?.getDisplayName() || `User ${id.slice(0, 8)}`,
      isLocal: false,
      audioMuted: false,
      videoMuted: false,
      handRaised: false,
      dominantSpeaker: false,
      connectionStatus: 'connected',
    };

    setConferenceState(prev => ({
      ...prev,
      participants: [...prev.participants, participant],
    }));

    const joinMessage: ChatMessage = {
      id: uuidv4(),
      participantId: 'system',
      participantName: 'System',
      message: `${participant.name} joined the meeting`,
      timestamp: new Date(),
      type: 'system',
    };

    setConferenceState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, joinMessage],
    }));
  };

  const onUserLeft = (id: string) => {
    console.log('User left:', id);
    const participant = conferenceState.participants.find(p => p.id === id);
    
    setConferenceState(prev => ({
      ...prev,
      participants: prev.participants.filter(p => p.id !== id),
    }));

    if (participant) {
      const leaveMessage: ChatMessage = {
        id: uuidv4(),
        participantId: 'system',
        participantName: 'System',
        message: `${participant.name} left the meeting`,
        timestamp: new Date(),
        type: 'system',
      };

      setConferenceState(prev => ({
        ...prev,
        chatMessages: [...prev.chatMessages, leaveMessage],
      }));
    }
  };

  const onDisplayNameChanged = (id: string, displayName: string) => {
    setConferenceState(prev => ({
      ...prev,
      participants: prev.participants.map(p => 
        p.id === id ? { ...p, name: displayName } : p
      ),
    }));
  };

  const onTrackMuteChanged = (track: any) => {
    const participantId = track.getParticipantId() || 'local';
    const isMuted = track.isMuted();
    const isAudio = track.getType() === 'audio';

    setConferenceState(prev => ({
      ...prev,
      participants: prev.participants.map(p => 
        p.id === participantId ? {
          ...p,
          audioMuted: isAudio ? isMuted : p.audioMuted,
          videoMuted: !isAudio ? isMuted : p.videoMuted,
        } : p
      ),
      localParticipant: prev.localParticipant && prev.localParticipant.id === participantId ? {
        ...prev.localParticipant,
        audioMuted: isAudio ? isMuted : prev.localParticipant.audioMuted,
        videoMuted: !isAudio ? isMuted : prev.localParticipant.videoMuted,
      } : prev.localParticipant,
    }));
  };

  const onDominantSpeakerChanged = (id: string) => {
    setConferenceState(prev => ({
      ...prev,
      participants: prev.participants.map(p => ({
        ...p,
        dominantSpeaker: p.id === id,
      })),
    }));
  };

  const onRemoteTrack = (track: any) => {
    if (track.isLocal()) return;

    const participantId = track.getParticipantId();
    console.log('Remote track added:', participantId, track.getType());

    if (track.getType() === 'video') {
      const videoElement = document.createElement('video');
      videoElement.autoplay = true;
      videoElement.playsInline = true;
      videoElement.muted = true;
      videoElement.id = `remoteVideo_${participantId}`;
      videoElement.style.width = '100%';
      videoElement.style.height = '100%';
      videoElement.style.objectFit = 'cover';
      
      track.attach(videoElement);
      
      // Store reference for later use
      const container = document.getElementById(`participant_${participantId}`);
      if (container) {
        const existingVideo = container.querySelector('video');
        if (existingVideo) {
          existingVideo.remove();
        }
        container.appendChild(videoElement);
      }
    } else if (track.getType() === 'audio') {
      const audioElement = document.createElement('audio');
      audioElement.autoplay = true;
      audioElement.id = `remoteAudio_${participantId}`;
      track.attach(audioElement);
      document.body.appendChild(audioElement);
    }
  };

  const onTrackRemoved = (track: any) => {
    console.log('Track removed:', track.getParticipantId(), track.getType());
    const participantId = track.getParticipantId();
    
    if (track.getType() === 'video') {
      const videoElement = document.getElementById(`remoteVideo_${participantId}`);
      if (videoElement) {
        videoElement.remove();
      }
    } else if (track.getType() === 'audio') {
      const audioElement = document.getElementById(`remoteAudio_${participantId}`);
      if (audioElement) {
        audioElement.remove();
      }
    }
  };

  const onMessageReceived = (id: string, text: string, ts: number) => {
    const participant = conferenceState.participants.find(p => p.id === id);
    const message: ChatMessage = {
      id: uuidv4(),
      participantId: id,
      participantName: participant?.name || 'Unknown',
      message: text,
      timestamp: new Date(ts),
      type: 'text',
    };

    setConferenceState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, message],
    }));
  };

  const onParticipantPropertyChanged = (participant: any, propertyName: string, oldValue: any, newValue: any) => {
    console.log('Participant property changed:', participant.getId(), propertyName, oldValue, newValue);
    
    if (propertyName === 'raisedHand') {
      const participantId = participant.getId();
      setConferenceState(prev => ({
        ...prev,
        participants: prev.participants.map(p => 
          p.id === participantId ? { ...p, handRaised: newValue === 'true' } : p
        ),
      }));
    }
  };

  const onRecordingStateChanged = (status: string, error?: string) => {
    console.log('Recording state changed:', status, error);
    setConferenceState(prev => ({
      ...prev,
      isRecording: status === 'on',
    }));
  };

  const toggleAudio = useCallback(() => {
    const audioTrack = localTracksRef.current.find(track => track.getType() === 'audio');
    if (audioTrack) {
      if (audioTrack.isMuted()) {
        audioTrack.unmute();
      } else {
        audioTrack.mute();
      }
    } else {
      setConferenceState(prev => ({
        ...prev,
        localParticipant: prev.localParticipant ? {
          ...prev.localParticipant,
          audioMuted: !prev.localParticipant.audioMuted,
        } : null,
        participants: prev.participants.map(p => 
          p.isLocal ? { ...p, audioMuted: !p.audioMuted } : p
        ),
      }));
    }
  }, []);

  const toggleVideo = useCallback(() => {
    const videoTrack = localTracksRef.current.find(track => track.getType() === 'video');
    if (videoTrack) {
      if (videoTrack.isMuted()) {
        videoTrack.unmute();
      } else {
        videoTrack.mute();
      }
    } else {
      setConferenceState(prev => ({
        ...prev,
        localParticipant: prev.localParticipant ? {
          ...prev.localParticipant,
          videoMuted: !prev.localParticipant.videoMuted,
        } : null,
        participants: prev.participants.map(p => 
          p.isLocal ? { ...p, videoMuted: !p.videoMuted } : p
        ),
      }));
    }
  }, []);

  const toggleScreenShare = useCallback(async () => {
    try {
      if (conferenceState.isSharingScreen) {
        const desktopTrack = localTracksRef.current.find(track => 
          track.getVideoType && track.getVideoType() === 'desktop'
        );
        if (desktopTrack) {
          conferenceRef.current?.removeTrack(desktopTrack);
          desktopTrack.dispose();
          localTracksRef.current = localTracksRef.current.filter(track => track !== desktopTrack);
        }
        
        setConferenceState(prev => ({ ...prev, isSharingScreen: false }));
      } else {
        if (JitsiMeetJS.current) {
          const desktopTrack = await JitsiMeetJS.current.createLocalTracks({
            devices: ['desktop']
          });
          
          if (desktopTrack && desktopTrack.length > 0) {
            conferenceRef.current?.addTrack(desktopTrack[0]);
            localTracksRef.current.push(desktopTrack[0]);
            setConferenceState(prev => ({ ...prev, isSharingScreen: true }));
          }
        } else {
          setConferenceState(prev => ({ ...prev, isSharingScreen: !prev.isSharingScreen }));
        }
      }
    } catch (error) {
      console.error('Screen share toggle failed:', error);
      setConferenceState(prev => ({ ...prev, isSharingScreen: !prev.isSharingScreen }));
    }
  }, [conferenceState.isSharingScreen]);

  const toggleHandRaise = useCallback(() => {
    const newHandRaised = !conferenceState.localParticipant?.handRaised;
    
    if (conferenceRef.current) {
      conferenceRef.current.setLocalParticipantProperty('raisedHand', newHandRaised.toString());
    }
    
    setConferenceState(prev => ({
      ...prev,
      localParticipant: prev.localParticipant ? {
        ...prev.localParticipant,
        handRaised: newHandRaised,
      } : null,
      participants: prev.participants.map(p => 
        p.isLocal ? { ...p, handRaised: newHandRaised } : p
      ),
    }));
  }, [conferenceState.localParticipant?.handRaised]);

  const sendChatMessage = useCallback((message: string) => {
    if (conferenceRef.current) {
      conferenceRef.current.sendTextMessage(message);
    }
    
    const chatMessage: ChatMessage = {
      id: uuidv4(),
      participantId: 'local',
      participantName: displayName,
      message: message,
      timestamp: new Date(),
      type: 'text',
    };

    setConferenceState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, chatMessage],
    }));
  }, [displayName]);

  const toggleRecording = useCallback(() => {
    if (conferenceRef.current) {
      if (conferenceState.isRecording) {
        conferenceRef.current.stopRecording();
      } else {
        conferenceRef.current.startRecording({
          mode: 'stream',
          appData: JSON.stringify({
            'file_recording_metadata': {
              'share': false
            }
          })
        });
      }
    } else {
      setConferenceState(prev => ({
        ...prev,
        isRecording: !prev.isRecording,
      }));
    }
  }, [conferenceState.isRecording]);

  const sendReaction = useCallback((reaction: string) => {
    if (conferenceRef.current) {
      conferenceRef.current.broadcastEndpointMessage({
        type: 'reaction',
        reaction: reaction,
        participantId: 'local',
        timestamp: Date.now()
      });
    }
    
    console.log('Reaction sent:', reaction);
  }, []);

  const createPoll = useCallback((question: string, options: string[]) => {
    const poll: Poll = {
      id: uuidv4(),
      question,
      options,
      votes: {},
      isActive: true,
      createdBy: displayName,
      createdAt: new Date(),
    };

    if (conferenceRef.current) {
      conferenceRef.current.broadcastEndpointMessage({
        type: 'poll',
        action: 'create',
        poll: poll
      });
    }

    setConferenceState(prev => ({
      ...prev,
      polls: [...prev.polls, poll],
    }));

    return poll;
  }, [displayName]);

  const votePoll = useCallback((pollId: string, optionIndex: number) => {
    if (conferenceRef.current) {
      conferenceRef.current.broadcastEndpointMessage({
        type: 'poll',
        action: 'vote',
        pollId: pollId,
        optionIndex: optionIndex,
        participantId: 'local'
      });
    }

    setConferenceState(prev => ({
      ...prev,
      polls: prev.polls.map(poll => 
        poll.id === pollId ? {
          ...poll,
          votes: {
            ...poll.votes,
            [optionIndex]: (poll.votes[optionIndex] || 0) + 1
          }
        } : poll
      ),
    }));
  }, []);

  const cleanup = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    localTracksRef.current.forEach(track => {
      try {
        track.dispose();
      } catch (error) {
        console.warn('Error disposing track:', error);
      }
    });

    if (conferenceRef.current) {
      try {
        conferenceRef.current.leave();
      } catch (error) {
        console.warn('Error leaving conference:', error);
      }
    }

    if (connectionRef.current) {
      try {
        connectionRef.current.disconnect();
      } catch (error) {
        console.warn('Error disconnecting:', error);
      }
    }
  };

  return {
    conferenceState,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    toggleHandRaise,
    sendChatMessage,
    toggleRecording,
    sendReaction,
    createPoll,
    votePoll,
    cleanup,
  };
};