// Jitsi Meet Configuration for Production
export interface JitsiConfig {
  hosts: {
    domain: string;
    muc: string;
    focus?: string;
  };
  serviceUrl: string;
  clientNode: string;
  bosh?: string;
  websocket?: string;
  enableP2P?: boolean;
  p2pStunServers?: Array<{ urls: string }>;
  useStunTurn?: boolean;
  enableLayerSuspension?: boolean;
  channelLastN?: number;
  startBitrate?: string;
  disableSimulcast?: boolean;
  enableRemb?: boolean;
  enableTcc?: boolean;
  resolution?: number;
  constraints?: {
    video: {
      aspectRatio: number;
      height: { ideal: number; max: number; min: number };
      width: { ideal: number; max: number; min: number };
      frameRate: { ideal: number; max: number };
    };
    audio: {
      echoCancellation: boolean;
      noiseSuppression: boolean;
      autoGainControl: boolean;
    };
  };
}

// Default configuration for meet.jit.si (fallback)
export const DEFAULT_JITSI_CONFIG: JitsiConfig = {
  hosts: {
    domain: 'meet.jit.si',
    muc: 'conference.meet.jit.si',
  },
  serviceUrl: 'https://meet.jit.si/http-bind',
  clientNode: 'http://jitsi.org/jitsimeet',
  enableP2P: true,
  p2pStunServers: [
    { urls: 'stun:meet-jit-si-turnrelay.jitsi.net:443' }
  ],
  useStunTurn: true,
  enableLayerSuspension: true,
  channelLastN: 25,
  startBitrate: '800',
  disableSimulcast: false,
  enableRemb: true,
  enableTcc: true,
  resolution: 720,
  constraints: {
    video: {
      aspectRatio: 16 / 9,
      height: { ideal: 720, max: 1080, min: 240 },
      width: { ideal: 1280, max: 1920, min: 320 },
      frameRate: { ideal: 30, max: 30 }
    },
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  }
};

// Production configuration for your own Jitsi server
export const PRODUCTION_JITSI_CONFIG: JitsiConfig = {
  hosts: {
    domain: process.env.VITE_JITSI_DOMAIN || 'your-jitsi-domain.com',
    muc: process.env.VITE_JITSI_MUC || 'conference.your-jitsi-domain.com',
    focus: process.env.VITE_JITSI_FOCUS || 'focus.your-jitsi-domain.com',
  },
  serviceUrl: process.env.VITE_JITSI_BOSH_URL || 'https://your-jitsi-domain.com/http-bind',
  websocket: process.env.VITE_JITSI_WEBSOCKET_URL || 'wss://your-jitsi-domain.com/xmpp-websocket',
  clientNode: 'http://jitsi.org/jitsimeet',
  enableP2P: true,
  p2pStunServers: [
    { urls: 'stun:your-jitsi-domain.com:3478' },
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ],
  useStunTurn: true,
  enableLayerSuspension: true,
  channelLastN: 25,
  startBitrate: '800',
  disableSimulcast: false,
  enableRemb: true,
  enableTcc: true,
  resolution: 720,
  constraints: {
    video: {
      aspectRatio: 16 / 9,
      height: { ideal: 720, max: 1080, min: 240 },
      width: { ideal: 1280, max: 1920, min: 320 },
      frameRate: { ideal: 30, max: 30 }
    },
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  }
};

// Get the appropriate configuration based on environment
export const getJitsiConfig = (): JitsiConfig => {
  const isProduction = process.env.NODE_ENV === 'production';
  const hasCustomDomain = process.env.VITE_JITSI_DOMAIN;
  
  if (isProduction && hasCustomDomain) {
    return PRODUCTION_JITSI_CONFIG;
  }
  
  return DEFAULT_JITSI_CONFIG;
};

// Jitsi Meet initialization options
export const JITSI_INIT_OPTIONS = {
  disableAudioLevels: false,
  disableThirdPartyRequests: false,
  enableWindowOnErrorHandler: false,
  enableAnalyticsLogging: false,
  disableRtx: false,
  disableH264: false,
  preferH264: true,
  enableLayerSuspension: true,
  enableTcc: true,
  enableRemb: true,
  enableSimulcast: false,
  enableInsertableStreams: false,
  disableDeepCopy: true,
  enableStatsID: true,
  callStatsCustomScriptUrl: null,
  disableRtx: false,
  disableH264: false,
  preferH264: true,
};

// Conference options
export const getConferenceOptions = (roomName: string) => ({
  openBridgeChannel: true,
  recordingType: 'jibri',
  callStatsID: 'jitsi-meet',
  enableTalkWhileMuted: false,
  ignoreStartMuted: false,
  enableLayerSuspension: true,
  enableTcc: true,
  enableRemb: true,
  enableSimulcast: false,
  channelLastN: 25,
  enableInsertableStreams: false,
  disableRtx: false,
  disableH264: false,
  preferH264: true,
  startBitrate: '800',
  stereo: false,
  forceJVB121Ratio: -1,
  enableTalkWhileMuted: false,
  ignoreStartMuted: false,
  enableNoAudioDetection: true,
  enableNoisyMicDetection: true,
  enableClosePage: true,
  hiddenDomain: 'recorder.your-jitsi-domain.com',
  transcribingEnabled: false,
  liveStreamingEnabled: false,
  fileRecordingsEnabled: true,
  localRecording: {
    enabled: false,
    format: 'flac'
  },
  p2p: {
    enabled: true,
    stunServers: [
      { urls: 'stun:your-jitsi-domain.com:3478' },
      { urls: 'stun:stun.l.google.com:19302' }
    ],
    preferH264: true,
    disableH264: false,
    useStunTurn: true
  }
});