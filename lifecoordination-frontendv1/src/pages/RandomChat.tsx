import { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useWebRTC } from '@/hooks/useWebRTC';
import { Card } from '@/components/ui/card';
import { 
  Video, VideoOff, Mic, MicOff, SkipForward, Flag, Ban, MessageSquare, 
  ArrowLeft, Loader2, Users, Heart, Shield, Sparkles, Globe, Star,
  Church, BookOpen, HandHeart, Crown, Zap, MessageCircle, UserCheck,
  Quote, MapPin, Play, Phone, Search, AtSign, UserPlus, Calendar,
  Coffee, Wifi, HeartHandshake, ArrowRight, Check
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { getDevModeUser } from '@/lib/devMode';
import { WaitingNotification } from '@/components/random-chat/WaitingNotification';
import { CameraPermissionDialog } from '@/components/random-chat/CameraPermissionDialog';
import { LeftSidebarProvider } from '@/components/layout/LeftSidebarContext';
import { LeftSidebarToggle } from '@/components/layout/LeftSidebarToggle';

// Import images
import meetPeopleHero from '@/assets/meet-people-hero.jpg';
import videoChatConnection from '@/assets/video-chat-connection.jpg';
import prayerGroupVideo from '@/assets/prayer-group-video.jpg';
import videoChatWoman from '@/assets/video-chat-woman.jpg';
import videoChatMan from '@/assets/video-chat-man.jpg';
import intergenerationalChat from '@/assets/intergenerational-chat.jpg';

// Mock testimonials - Online first-time meetings
const testimonials = [
  {
    name: "Sarah M.",
    location: "Austin, TX",
    image: videoChatWoman,
    quote: "We met online through random chat and discovered we're both passionate about missions. Now we're planning a ministry trip together!",
    matchType: "Perfect Match",
    rating: 5,
    connectionType: "Online First Meeting"
  },
  {
    name: "David K.",
    location: "London, UK",
    image: videoChatMan,
    quote: "As a new believer, I was nervous about random chat. My first connection was with a pastor who became my virtual mentor. Changed my life!",
    matchType: "Strong Match",
    rating: 5,
    connectionType: "Mentorship Connection"
  },
  {
    name: "Grace O.",
    location: "Lagos, Nigeria",
    image: videoChatWoman,
    quote: "I found my prayer partner here! We've never met in person but pray together every morning on video call. God is so faithful!",
    matchType: "Perfect Match",
    rating: 5,
    connectionType: "Prayer Partnership"
  }
];

// Featured online connection types
const featuredConnections = [
  {
    title: "Prayer Partners",
    subtitle: "Find someone to pray with online",
    image: prayerGroupVideo,
    gradient: "from-blue-500/80 to-indigo-600/80",
    badge: "Most Popular",
    icon: HeartHandshake
  },
  {
    title: "Cross-Cultural",
    subtitle: "Connect across nations virtually",
    image: meetPeopleHero,
    gradient: "from-green-500/80 to-emerald-600/80",
    badge: "40+ Countries",
    icon: Globe
  },
  {
    title: "Mentorship",
    subtitle: "Learn from experienced believers",
    image: intergenerationalChat,
    gradient: "from-purple-500/80 to-violet-600/80",
    badge: "Growth",
    icon: BookOpen
  },
  {
    title: "Fellowship",
    subtitle: "Casual faith conversations",
    image: videoChatConnection,
    gradient: "from-orange-500/80 to-amber-600/80",
    badge: "Community",
    icon: Coffee
  }
];

// Online users mock with more details
const onlineNow = [
  { name: "Maria", country: "Brazil", maturity: 8, online: true, avatar: "🙏", interests: ["Worship", "Prayer"] },
  { name: "James", country: "USA", maturity: 6, online: true, avatar: "📖", interests: ["Bible Study", "Youth"] },
  { name: "Esther", country: "Ghana", maturity: 9, online: true, avatar: "✝️", interests: ["Missions", "Evangelism"] },
  { name: "Peter", country: "Germany", maturity: 7, online: true, avatar: "🎵", interests: ["Music", "Praise"] },
  { name: "Ruth", country: "Philippines", maturity: 5, online: true, avatar: "💖", interests: ["Women's Ministry"] },
  { name: "John", country: "Canada", maturity: 8, online: true, avatar: "🕊️", interests: ["Counseling", "Healing"] },
];

// Mock Sphere friends for invite feature
const sphereFriends = [
  { id: "1", name: "Anna Thompson", username: "@anna_t", avatar: "👩", online: true, relation: "Family" },
  { id: "2", name: "Marcus Chen", username: "@marcus_c", avatar: "👨", online: true, relation: "Acquaintance" },
  { id: "3", name: "Rebecca Joy", username: "@becca_joy", avatar: "👧", online: false, relation: "Church" },
  { id: "4", name: "Daniel Wright", username: "@dan_w", avatar: "🧑", online: true, relation: "Friend" },
  { id: "5", name: "Sofia Martinez", username: "@sofia_m", avatar: "👩", online: true, relation: "Relative" },
];

// How online meets complements dating
const soulConnectIntegration = [
  {
    title: "Start as Strangers",
    description: "Meet through AI-matched random chat. No pressure, just conversation.",
    icon: Users,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  {
    title: "Discover Compatibility",
    description: "Find someone special? Check their Soulmate profile for deeper compatibility.",
    icon: Heart,
    color: "text-pink-500",
    bgColor: "bg-pink-500/10"
  },
  {
    title: "Move to Dating",
    description: "Ready for more? Transition your connection to Soulmate dating platform.",
    icon: HeartHandshake,
    color: "text-red-500",
    bgColor: "bg-red-500/10"
  }
];

// Global stream tracker - ensures cleanup even after component unmount
let activeStream: MediaStream | null = null;

const stopActiveStream = () => {
  console.log('[RandomChat] stopActiveStream called');
  if (activeStream) {
    const tracks = activeStream.getTracks();
    console.log('[RandomChat] Found', tracks.length, 'tracks to stop');
    tracks.forEach(track => {
      console.log('[RandomChat] Stopping:', track.kind, track.readyState);
      track.stop();
    });
    activeStream = null;
    console.log('[RandomChat] Stream cleared');
  }
};

export default function RandomChat() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const chatMode = searchParams.get('mode') || 'video';
  
  const [isSearching, setIsSearching] = useState(false);
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [peerConnectionState, setPeerConnectionState] = useState<string>('new');
  const [isTestMode, setIsTestMode] = useState(false);
  
  // Invite feature state
  const [showInvitePanel, setShowInvitePanel] = useState(false);
  const [inviteSearch, setInviteSearch] = useState('');
  const [filteredFriends, setFilteredFriends] = useState(sphereFriends);
  
  // Camera permission state
  const [showCameraPermission, setShowCameraPermission] = useState(false);
  const [cameraStarted, setCameraStarted] = useState(false);
  const [showNoUsersNotification, setShowNoUsersNotification] = useState(false);
  
  // Update filtered friends when search changes
  useEffect(() => {
    if (inviteSearch.trim()) {
      const search = inviteSearch.toLowerCase();
      setFilteredFriends(sphereFriends.filter(f => 
        f.name.toLowerCase().includes(search) || 
        f.username.toLowerCase().includes(search)
      ));
    } else {
      setFilteredFriends(sphereFriends);
    }
  }, [inviteSearch]);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const webrtc = useWebRTC();

  // Track if component is mounted
  const isMountedRef = useRef(true);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera - more robust cleanup using global tracker
  const stopCamera = useCallback(() => {
    console.log('[RandomChat] Stopping camera...');
    
    // Use global stream tracker
    stopActiveStream();
    
    // Also clean local refs
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }
    
    // Also check the video element
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => {
        track.stop();
      });
      localVideoRef.current.srcObject = null;
    }
    
    setCameraStarted(false);
    console.log('[RandomChat] Camera fully stopped');
  }, []);

  // Check if user has previously granted camera permission
  const checkCameraPreference = useCallback(() => {
    const preference = localStorage.getItem('randomchat_camera_preference');
    return preference;
  }, []);

  // Cleanup on unmount - CRITICAL for route changes
  useEffect(() => {
    isMountedRef.current = true;
    console.log('[RandomChat] Component mounted, path:', location.pathname);
    
    // Handle browser/tab close
    const handleBeforeUnload = () => {
      console.log('[RandomChat] beforeunload triggered');
      stopActiveStream();
    };
    
    // Handle page unload
    const handlePageHide = () => {
      console.log('[RandomChat] pagehide triggered');
      stopActiveStream();
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handlePageHide);
    
    return () => {
      isMountedRef.current = false;
      console.log('[RandomChat] Component UNMOUNTING - stopping camera NOW');
      
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handlePageHide);
      
      // FORCE stop everything
      stopActiveStream();
      
      // Also clean local refs
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      if (localVideoRef.current?.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        localVideoRef.current.srcObject = null;
      }
      
      console.log('[RandomChat] Cleanup complete');
    };
  }, [location.pathname]);

  // Synchronous cleanup using useLayoutEffect - runs BEFORE DOM updates
  useLayoutEffect(() => {
    return () => {
      console.log('[RandomChat] useLayoutEffect cleanup - SYNC stop');
      // This runs synchronously before the component is removed from DOM
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
        activeStream = null;
      }
    };
  }, []);

  // Auto-start camera when page loads for video mode
  useEffect(() => {
    if (chatMode === 'video' && isMountedRef.current) {
      const preference = checkCameraPreference();
      
      if (preference === 'always') {
        // User previously allowed "always" - auto start
        startLocalCamera();
      } else if (preference === 'ask' || !preference) {
        // First time or user chose "only this time" - show dialog
        setShowCameraPermission(true);
      }
    }
  }, [chatMode, checkCameraPreference]);

  // Handle visibility change (tab switching)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User left the tab/page - stop camera
        stopCamera();
      } else if (chatMode === 'video' && !cameraStarted && isMountedRef.current) {
        // User came back - restart camera based on preference
        const preference = checkCameraPreference();
        if (preference === 'always') {
          startLocalCamera();
        } else {
          setShowCameraPermission(true);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [chatMode, cameraStarted, stopCamera, checkCameraPreference]);

  const handleCameraPermission = async (remember: boolean) => {
    setShowCameraPermission(false);
    
    if (remember) {
      localStorage.setItem('randomchat_camera_preference', 'always');
    } else {
      localStorage.setItem('randomchat_camera_preference', 'ask');
    }
    
    await startLocalCamera();
  };

  const startLocalCamera = async () => {
    if (!isMountedRef.current) return;
    
    // Stop any existing stream first
    stopActiveStream();
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      // Store in BOTH global tracker and ref
      activeStream = stream;
      streamRef.current = stream;
      
      if (localVideoRef.current && isMountedRef.current) {
        localVideoRef.current.srcObject = stream;
        setCameraStarted(true);
        console.log('[RandomChat] Local camera started');
      } else {
        // Component unmounted while getting stream - stop it
        stream.getTracks().forEach(track => track.stop());
        activeStream = null;
      }
    } catch (error) {
      console.error('[RandomChat] Error starting camera:', error);
      toast({
        title: "Camera Access Required",
        description: "Please allow camera access in your browser settings to use video chat.",
        variant: "destructive"
      });
    }
  };

  // Test mode - simulate a fake peer with a test video
  const startTestMode = async () => {
    setIsTestMode(true);
    setIsSearching(true);

    // Start local camera if not already started
    if (!localVideoRef.current?.srcObject) {
      await startLocalCamera();
    }

    // Simulate finding a match
    setTimeout(async () => {
      setIsSearching(false);
      
      // Create a fake session
      setCurrentSession({
        id: 'test-session-' + Date.now(),
        user1_id: currentUserId || 'test-user-1',
        user2_id: 'test-user-2',
        mode: chatMode,
        is_active: true
      });

      setPeerConnectionState('connected');

      // Create a test video for the remote peer using canvas
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d')!;
      
      // Animated test pattern
      let hue = 0;
      const drawTestPattern = () => {
        if (!isTestMode) return;
        
        // Gradient background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, `hsl(${hue}, 70%, 50%)`);
        gradient.addColorStop(1, `hsl(${(hue + 60) % 360}, 70%, 50%)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw avatar circle
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2 - 40, 80, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fill();

        // Draw face features
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(canvas.width / 2 - 25, canvas.height / 2 - 55, 10, 0, Math.PI * 2);
        ctx.arc(canvas.width / 2 + 25, canvas.height / 2 - 55, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Smile
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2 - 30, 35, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Test User - Sarah', canvas.width / 2, canvas.height / 2 + 80);
        ctx.font = '16px sans-serif';
        ctx.fillText('Simulated Peer Connection', canvas.width / 2, canvas.height / 2 + 110);
        ctx.fillText('🙏 Faith • ❤️ Community • 🌟 Growth', canvas.width / 2, canvas.height / 2 + 140);

        hue = (hue + 0.5) % 360;
        requestAnimationFrame(drawTestPattern);
      };
      drawTestPattern();

      // Create stream from canvas
      const testStream = canvas.captureStream(30);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = testStream;
      }

      toast({
        title: "Test Mode Active",
        description: "Connected to simulated test user 'Sarah'",
      });
    }, 1500);
  };

  useEffect(() => {
    checkVerification();
  }, []);

  const checkVerification = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/auth');
      return;
    }
    
    setCurrentUserId(user.id);

    // For development, skip verification check
    // In production, uncomment this:
    /*
    const { data: verification } = await supabase
      .from('id_verifications')
      .select('*')
      .eq('user_id', user.id)
      .eq('verification_status', 'verified')
      .single();

    if (!verification) {
      toast({
        title: "Verification Required",
        description: "Please complete identity verification to use video chat.",
        variant: "destructive"
      });
      navigate('/auth');
    }
    */
  };

  const handleRemoteStream = useCallback((stream: MediaStream) => {
    console.log('[RandomChat] Received remote stream');
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = stream;
    }
  }, []);

  const handleConnectionStateChange = useCallback((state: RTCPeerConnectionState) => {
    console.log('[RandomChat] Connection state changed:', state);
    setPeerConnectionState(state);
    
    if (state === 'connected') {
      toast({
        title: "Connected!",
        description: "You are now connected with another user.",
      });
    } else if (state === 'disconnected' || state === 'failed') {
      toast({
        title: "Connection Lost",
        description: "The other user has disconnected.",
        variant: "destructive"
      });
    }
  }, [toast]);

  const findMatch = async () => {
    setIsSearching(true);
    
    try {
      let userId = currentUserId;
      
      // Get current user if not already set
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate('/auth');
          return;
        }
        userId = user.id;
      }

      // Get blocked users
      const { data: blockedUsers } = await supabase
        .from('blocked_users')
        .select('blocked_id')
        .eq('blocker_id', userId);

      const blockedIds = blockedUsers?.map(b => b.blocked_id) || [];

      // Try smart matching first (uses DeepSeek AI + interest/profile matching)
      let matchedUserId: string | null = null;
      let matchReason = '';

      try {
        const { data: smartMatchResult, error: smartMatchError } = await supabase.functions.invoke('smart-match', {
          body: { blockedIds, devMode: false, devUserId: null }
        });

        if (!smartMatchError && smartMatchResult?.match) {
          matchedUserId = smartMatchResult.match;
          matchReason = smartMatchResult.reasons?.join(', ') || 'Compatible match';
          console.log('[RandomChat] Smart match found:', matchedUserId, 'Reasons:', matchReason);
        }
      } catch (smartError) {
        console.log('[RandomChat] Smart matching unavailable, using random match');
      }

      // Fallback to random matching if smart match fails
      if (!matchedUserId) {
        const { data: availableUsers } = await supabase
          .from('profiles')
          .select('user_id')
          .neq('user_id', userId);

        const filteredUsers = availableUsers?.filter(u => !blockedIds.includes(u.user_id)) || [];

        if (filteredUsers.length === 0) {
          setShowNoUsersNotification(true);
          toast({
            title: "No Users Available",
            description: "Waiting for other believers to join...",
          });
          setTimeout(() => setIsSearching(false), 3000);
          return;
        }

        matchedUserId = filteredUsers[Math.floor(Math.random() * filteredUsers.length)].user_id;
        matchReason = 'Random match';
      }

      // Create chat session
      const { data: session, error } = await supabase
        .from('chat_sessions')
        .insert([{
          user1_id: userId,
          user2_id: matchedUserId,
          mode: chatMode as 'video' | 'text',
          is_active: true
        }])
        .select()
        .single();

      if (error) throw error;

      setCurrentSession(session);
      
      // For video mode, establish WebRTC connection
      if (chatMode === 'video') {
        const localStream = await webrtc.startLocalStream(true);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStream;
        }

        await webrtc.connect({
          sessionId: session.id,
          localUserId: userId,
          remoteUserId: matchedUserId,
          isInitiator: true,
          onRemoteStream: handleRemoteStream,
          onConnectionStateChange: handleConnectionStateChange,
        });
      }
      
      toast({
        title: "Match Found!",
        description: matchReason ? `Connected: ${matchReason}` : "Connecting to user...",
      });
      
    } catch (error) {
      console.error('Error finding match:', error);
      toast({
        title: "Error",
        description: "Failed to find a match. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSearching(false);
    }
  };

  const endSession = async () => {
    // Only update database for real sessions (not test mode)
    if (currentSession && !isTestMode) {
      await supabase
        .from('chat_sessions')
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .eq('id', currentSession.id);
    }

    webrtc.cleanup();
    
    // Stop remote video stream but keep local camera running
    if (remoteVideoRef.current?.srcObject) {
      const stream = remoteVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      remoteVideoRef.current.srcObject = null;
    }

    setCurrentSession(null);
    setMessages([]);
    setPeerConnectionState('new');
    setIsTestMode(false);

    // Restart local camera preview
    if (chatMode === 'video') {
      startLocalCamera();
    }
  };

  const nextUser = async () => {
    await endSession();
    if (isTestMode) {
      await startTestMode();
    } else {
      await findMatch();
    }
  };

  const toggleVideo = () => {
    const newState = !isVideoEnabled;
    setIsVideoEnabled(newState);
    webrtc.toggleVideo(newState);
  };

  const toggleAudio = () => {
    const newState = !isAudioEnabled;
    setIsAudioEnabled(newState);
    webrtc.toggleAudio(newState);
  };

  const handleReport = async () => {
    if (!currentSession || !reportReason) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const reportedUserId = currentSession.user1_id === user.id 
      ? currentSession.user2_id 
      : currentSession.user1_id;

    const { error } = await supabase
      .from('chat_reports')
      .insert({
        reporter_id: user.id,
        reported_id: reportedUserId,
        session_id: currentSession.id,
        reason: reportReason,
        description: reportDescription
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to submit report",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Report Submitted",
        description: "Thank you for helping keep our community safe",
      });
      setShowReportDialog(false);
      setReportReason('');
      setReportDescription('');
    }
  };

  const handleBlock = async () => {
    if (!currentSession) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const blockedUserId = currentSession.user1_id === user.id 
      ? currentSession.user2_id 
      : currentSession.user1_id;

    const { error } = await supabase
      .from('blocked_users')
      .insert({
        blocker_id: user.id,
        blocked_id: blockedUserId,
        reason: 'Blocked during chat'
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to block user",
        variant: "destructive"
      });
    } else {
      toast({
        title: "User Blocked",
        description: "You won't be matched with this user again",
      });
      await nextUser();
    }
  };

  const sendMessage = async () => {
    if (!messageInput.trim() || !currentSession) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('chat_messages')
      .insert({
        session_id: currentSession.id,
        sender_id: user.id,
        message: messageInput
      });

    if (!error) {
      setMessageInput('');
    }
  };

  // Real-time message subscription
  useEffect(() => {
    if (!currentSession) return;

    const channel = supabase
      .channel(`chat-${currentSession.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${currentSession.id}`
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentSession]);

  const getConnectionStatusBadge = () => {
    const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      'new': { label: 'Initializing...', variant: 'secondary' },
      'connecting': { label: 'Connecting...', variant: 'secondary' },
      'connected': { label: 'Connected', variant: 'default' },
      'disconnected': { label: 'Disconnected', variant: 'destructive' },
      'failed': { label: 'Connection Failed', variant: 'destructive' },
      'closed': { label: 'Closed', variant: 'outline' },
    };
    
    const status = statusMap[peerConnectionState] || { label: peerConnectionState, variant: 'secondary' as const };
    return <Badge variant={status.variant}>{status.label}</Badge>;
  };

  return (
    <LeftSidebarProvider>
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <LeftSidebarToggle />
      <div className="container mx-auto px-4 py-8">

        <Button variant="ghost" onClick={() => navigate('/video-chat')} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Video Chat
        </Button>

        <div className="max-w-7xl mx-auto">
          {!currentSession ? (
            <>
              {/* Hero Section */}
              <div className="relative mb-12 rounded-3xl overflow-hidden border border-primary/20">
                <div className="absolute inset-0">
                  <img src={meetPeopleHero} alt="Faith community connecting" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
                </div>
                <div className="relative z-10 grid lg:grid-cols-2 gap-8 p-8 lg:p-12">
                  {/* Left - Content */}
                  <div className="flex flex-col justify-center">
                    <Badge className="w-fit mb-4 bg-primary/20 text-primary border-primary/30">
                      <Sparkles className="w-3 h-3 mr-1" />
                      AI-Powered Faith Matching
                    </Badge>
                    <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                      Meet New Believers
                    </h1>
                    <p className="text-lg text-muted-foreground mb-6 max-w-lg">
                      Connect with verified believers from around the world. Our smart matching 
                      considers your doctrine, interests, and spiritual maturity for meaningful conversations.
                    </p>
                    
                    <div className="flex flex-wrap gap-3 mb-8">
                      <Badge variant="outline" className="px-3 py-1">
                        <Shield className="w-3 h-3 mr-1" /> ID Verified
                      </Badge>
                      <Badge variant="outline" className="px-3 py-1">
                        <Heart className="w-3 h-3 mr-1" /> Faith-Centered
                      </Badge>
                      <Badge variant="outline" className="px-3 py-1">
                        <Zap className="w-3 h-3 mr-1" /> Instant Connect
                      </Badge>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button 
                        onClick={findMatch}
                        disabled={isSearching}
                        size="lg"
                        className="text-lg px-8"
                      >
                        {isSearching ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Finding Your Match...
                          </>
                        ) : (
                          <>
                            <Users className="mr-2 h-5 w-5" />
                            Start Connecting
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Right - Camera Preview */}
                  {chatMode === 'video' && (
                    <div className="flex items-center justify-center">
                      <div className="relative w-full max-w-md">
                        <div className="aspect-video bg-black rounded-2xl overflow-hidden border-4 border-primary/30 shadow-2xl shadow-primary/20">
                          <video
                            ref={localVideoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                            <Badge className="bg-green-500/80 text-white border-0">
                              <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
                              Camera Ready
                            </Badge>
                            <Badge variant="secondary" className="bg-black/50 text-white border-0">
                              You
                            </Badge>
                          </div>
                        </div>
                        {/* Decorative elements */}
                        <div className="absolute -top-4 -right-4 w-20 h-20 bg-primary/20 rounded-full blur-xl" />
                        <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-accent/20 rounded-full blur-xl" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Match Levels Bento Grid */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Smart Matching Levels</h2>
                    <p className="text-muted-foreground">AI matches you based on compatibility</p>
                  </div>
                  <Badge variant="secondary" className="hidden sm:flex">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Powered by DeepSeek AI
                  </Badge>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Perfect Match */}
                  <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-2 border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-amber-500/5">
                    <div className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Crown className="w-6 h-6 text-yellow-500" />
                      </div>
                      <h3 className="font-bold text-lg mb-2">Perfect Match</h3>
                      <p className="text-sm text-muted-foreground mb-3">Same doctrine, denomination & shared interests</p>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                        ))}
                      </div>
                    </div>
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-yellow-500 text-black text-xs">90%+ Match</Badge>
                    </div>
                  </Card>

                  {/* Strong Match */}
                  <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-2 border-green-500/30 bg-gradient-to-br from-green-500/10 to-emerald-500/5">
                    <div className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Heart className="w-6 h-6 text-green-500" />
                      </div>
                      <h3 className="font-bold text-lg mb-2">Strong Match</h3>
                      <p className="text-sm text-muted-foreground mb-3">Compatible beliefs & similar maturity level</p>
                      <div className="flex gap-1">
                        {[1,2,3,4].map(i => (
                          <Star key={i} className="w-4 h-4 fill-green-500 text-green-500" />
                        ))}
                        <Star className="w-4 h-4 text-muted-foreground/30" />
                      </div>
                    </div>
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-green-500 text-white text-xs">70%+ Match</Badge>
                    </div>
                  </Card>

                  {/* Good Match */}
                  <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-sky-500/5">
                    <div className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Globe className="w-6 h-6 text-blue-500" />
                      </div>
                      <h3 className="font-bold text-lg mb-2">Good Match</h3>
                      <p className="text-sm text-muted-foreground mb-3">Shared interests or complementary journey</p>
                      <div className="flex gap-1">
                        {[1,2,3].map(i => (
                          <Star key={i} className="w-4 h-4 fill-blue-500 text-blue-500" />
                        ))}
                        {[1,2].map(i => (
                          <Star key={i} className="w-4 h-4 text-muted-foreground/30" />
                        ))}
                      </div>
                    </div>
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-blue-500 text-white text-xs">50%+ Match</Badge>
                    </div>
                  </Card>

                  {/* Discovery Match */}
                  <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-2 border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-violet-500/5">
                    <div className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Sparkles className="w-6 h-6 text-purple-500" />
                      </div>
                      <h3 className="font-bold text-lg mb-2">Discovery</h3>
                      <p className="text-sm text-muted-foreground mb-3">Meet believers from different backgrounds</p>
                      <div className="flex gap-1">
                        {[1,2].map(i => (
                          <Star key={i} className="w-4 h-4 fill-purple-500 text-purple-500" />
                        ))}
                        {[1,2,3].map(i => (
                          <Star key={i} className="w-4 h-4 text-muted-foreground/30" />
                        ))}
                      </div>
                    </div>
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-purple-500 text-white text-xs">New Friends</Badge>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Invite a Friend from Sphere - Direct Call */}
              <div className="mb-12">
                <Card className="overflow-hidden border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5">
                  <div className="p-6 md:p-8">
                    <div className="flex flex-col lg:flex-row gap-8">
                      {/* Left - Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                            <Phone className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold">Invite Someone to Call</h2>
                            <p className="text-muted-foreground">Tag a friend from Sphere for direct video call</p>
                          </div>
                        </div>
                        
                        <p className="text-muted-foreground mb-6">
                          Know someone you'd like to connect with? Search by name or @username from your 
                          Sphere connections and invite them to a private video call. Perfect for:
                        </p>
                        
                        <div className="grid grid-cols-2 gap-3 mb-6">
                          <div className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500" />
                            <span>Prayer sessions</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500" />
                            <span>Bible study</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500" />
                            <span>Mentorship calls</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500" />
                            <span>Family catch-ups</span>
                          </div>
                        </div>

                        <Button 
                          onClick={() => setShowInvitePanel(!showInvitePanel)}
                          size="lg"
                          variant={showInvitePanel ? "secondary" : "default"}
                        >
                          <UserPlus className="mr-2 h-5 w-5" />
                          {showInvitePanel ? "Hide Invite Panel" : "Invite from Sphere"}
                        </Button>
                      </div>

                      {/* Right - Invite Search Panel */}
                      {showInvitePanel && (
                        <div className="flex-1 lg:max-w-md">
                          <Card className="p-4 bg-card">
                            <div className="relative mb-4">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                placeholder="Search by name or @username..."
                                value={inviteSearch}
                                onChange={(e) => setInviteSearch(e.target.value)}
                                className="pl-10"
                              />
                            </div>
                            
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                              {filteredFriends.map((friend) => (
                                <div 
                                  key={friend.id}
                                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="relative">
                                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-lg">
                                        {friend.avatar}
                                      </div>
                                      {friend.online && (
                                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-card" />
                                      )}
                                    </div>
                                    <div>
                                      <p className="font-medium text-sm">{friend.name}</p>
                                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <AtSign className="w-3 h-3" />
                                        {friend.username.slice(1)}
                                        <span className="mx-1">•</span>
                                        {friend.relation}
                                      </p>
                                    </div>
                                  </div>
                                  <Button 
                                    size="sm" 
                                    variant="ghost"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => {
                                      toast({
                                        title: "Invitation Sent!",
                                        description: `Video call invite sent to ${friend.name}`,
                                      });
                                    }}
                                  >
                                    <Phone className="w-4 h-4 mr-1" />
                                    Call
                                  </Button>
                                </div>
                              ))}
                              
                              {filteredFriends.length === 0 && (
                                <div className="text-center py-8 text-muted-foreground">
                                  <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                  <p className="text-sm">No friends found matching "{inviteSearch}"</p>
                                </div>
                              )}
                            </div>
                          </Card>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </div>

              {/* Soulmate Integration - Dating Complement */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                      <Heart className="w-6 h-6 text-pink-500" />
                      From Random Chat to Soulmate
                    </h2>
                    <p className="text-muted-foreground">How online meetings complement our dating platform</p>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => navigate('/soulmate')}
                    className="hidden md:flex border-pink-500/30 text-pink-600 hover:bg-pink-500/10"
                  >
                    Visit Soulmate
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {soulConnectIntegration.map((step, idx) => (
                    <Card key={idx} className={`relative overflow-hidden group hover:shadow-xl transition-all ${step.bgColor} border-${step.color.split('-')[1]}-500/20`}>
                      <div className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`w-10 h-10 rounded-full ${step.bgColor} flex items-center justify-center font-bold ${step.color}`}>
                            {idx + 1}
                          </div>
                          <div className={`w-12 h-12 rounded-xl ${step.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <step.icon className={`w-6 h-6 ${step.color}`} />
                          </div>
                        </div>
                        <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                      {idx < 2 && (
                        <div className="absolute top-1/2 -right-4 w-8 h-8 hidden md:flex items-center justify-center">
                          <ArrowRight className="w-5 h-5 text-muted-foreground/30" />
                        </div>
                      )}
                    </Card>
                  ))}
                </div>

                <Card className="mt-6 p-6 bg-gradient-to-r from-pink-500/10 via-red-500/10 to-orange-500/10 border-pink-500/20">
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-2">Found Someone Special?</h3>
                      <p className="text-muted-foreground">
                        If you meet someone in random chat who might be a potential match for dating, 
                        you can view their Soulmate profile for deeper compatibility insights.
                      </p>
                    </div>
                    <Button 
                      onClick={() => navigate('/soulmate')}
                      className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
                    >
                      <Heart className="mr-2 h-4 w-4" />
                      Explore Soulmate
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Features Bento Grid */}
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6">Why Connect Online Here?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Large Feature Card */}
                  <Card className="md:row-span-2 relative overflow-hidden group bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                    <div className="absolute inset-0 bg-[url('/images/church-community.jpg')] bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity" />
                    <div className="relative z-10 p-8 h-full flex flex-col justify-between">
                      <div>
                        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mb-6">
                          <Wifi className="w-7 h-7 text-primary" />
                        </div>
                        <Badge className="mb-4 bg-primary/20 text-primary border-0">Online First</Badge>
                        <h3 className="text-2xl font-bold mb-3">Meet Strangers Who Become Friends</h3>
                        <p className="text-muted-foreground">
                          Every great friendship starts with a first meeting. Connect with believers worldwide
                          from the comfort of your home. No travel, no awkwardness - just genuine online fellowship.
                        </p>
                      </div>
                      <div className="mt-6 flex gap-2 flex-wrap">
                        <Badge variant="secondary">Video Calls</Badge>
                        <Badge variant="secondary">Text Chat</Badge>
                        <Badge variant="secondary">Global Reach</Badge>
                      </div>
                    </div>
                  </Card>

                  {/* Smaller Feature Cards */}
                  <Card className="p-6 group hover:shadow-lg transition-all bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
                    <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Shield className="w-6 h-6 text-green-500" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Safe Online Space</h3>
                    <p className="text-sm text-muted-foreground">
                      All users are verified. Moderation, reporting, and blocking keep online conversations safe and respectful.
                    </p>
                  </Card>

                  <Card className="p-6 group hover:shadow-lg transition-all bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Globe className="w-6 h-6 text-blue-500" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Borderless Fellowship</h3>
                    <p className="text-sm text-muted-foreground">
                      Connect with believers from 40+ countries. Meet people you'd never encounter otherwise.
                    </p>
                  </Card>

                  <Card className="p-6 group hover:shadow-lg transition-all bg-gradient-to-br from-orange-500/10 to-orange-500/5 border-orange-500/20">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Calendar className="w-6 h-6 text-orange-500" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Schedule Calls</h3>
                    <p className="text-sm text-muted-foreground">
                      Met someone you want to talk to again? Schedule future calls and build ongoing relationships.
                    </p>
                  </Card>

                  <Card className="p-6 group hover:shadow-lg transition-all bg-gradient-to-br from-pink-500/10 to-pink-500/5 border-pink-500/20">
                    <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Heart className="w-6 h-6 text-pink-500" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Dating Gateway</h3>
                    <p className="text-sm text-muted-foreground">
                      Discovered a potential match? Seamlessly transition to Soulmate for deeper compatibility matching.
                    </p>
                  </Card>
                </div>
              </div>

              {/* Featured Connections - Image Grid */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Ways to Connect Online</h2>
                    <p className="text-muted-foreground">Find the connection style that fits you</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {featuredConnections.map((connection, idx) => (
                    <Card 
                      key={idx}
                      className="relative overflow-hidden group cursor-pointer aspect-[4/5] hover:shadow-2xl transition-all duration-300"
                      onClick={findMatch}
                    >
                      <img 
                        src={connection.image} 
                        alt={connection.title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className={`absolute inset-0 bg-gradient-to-t ${connection.gradient} opacity-70 group-hover:opacity-80 transition-opacity`} />
                      <div className="absolute top-3 left-3">
                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <connection.icon className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">
                          {connection.badge}
                        </Badge>
                      </div>
                      <div className="absolute inset-0 p-4 flex flex-col justify-end text-white">
                        <h3 className="font-bold text-xl mb-1">{connection.title}</h3>
                        <p className="text-sm text-white/80">{connection.subtitle}</p>
                        <div className="mt-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Play className="w-4 h-4" />
                          <span className="text-sm">Connect Now</span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Believers Online Now - Enhanced */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Believers Online Now</h2>
                    <p className="text-muted-foreground">First-time online connections waiting for you</p>
                  </div>
                  <Badge className="bg-green-500/20 text-green-600 border-green-500/30">
                    <Wifi className="w-3 h-3 mr-1" />
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
                    {onlineNow.length} Online
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {onlineNow.map((user, idx) => (
                    <Card 
                      key={idx} 
                      className="p-4 text-center group hover:shadow-lg transition-all cursor-pointer hover:border-primary/50"
                      onClick={findMatch}
                    >
                      <div className="relative w-16 h-16 mx-auto mb-3">
                        <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-2xl">
                          {user.avatar}
                        </div>
                        <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-background" />
                      </div>
                      <h4 className="font-semibold text-sm">{user.name}</h4>
                      <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {user.country}
                      </p>
                      <div className="mt-2 flex flex-wrap justify-center gap-1">
                        {user.interests.slice(0, 1).map((interest, i) => (
                          <Badge key={i} variant="outline" className="text-[10px] px-1.5 py-0">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-2 flex justify-center gap-0.5">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <div 
                            key={i}
                            className={`w-1.5 h-1.5 rounded-full ${i < user.maturity ? 'bg-primary' : 'bg-muted'}`}
                          />
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Online Connection Stories */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">First-Time Online Meetings</h2>
                    <p className="text-muted-foreground">Stories from believers who met as strangers online</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {testimonials.map((testimonial, idx) => (
                    <Card key={idx} className="overflow-hidden group hover:shadow-xl transition-all">
                      <div className="relative h-48">
                        <img 
                          src={testimonial.image} 
                          alt={testimonial.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-blue-500/80 text-white border-0 text-[10px]">
                            <Wifi className="w-3 h-3 mr-1" />
                            {testimonial.connectionType}
                          </Badge>
                        </div>
                        <div className="absolute bottom-3 left-3 right-3">
                          <Badge className="bg-primary/80 text-white border-0 mb-2">
                            {testimonial.matchType}
                          </Badge>
                          <h4 className="text-white font-bold">{testimonial.name}</h4>
                          <p className="text-white/70 text-sm flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {testimonial.location}
                          </p>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="flex gap-0.5 mb-3">
                          {Array.from({ length: testimonial.rating }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                          ))}
                        </div>
                        <div className="relative">
                          <Quote className="absolute -top-1 -left-1 w-6 h-6 text-primary/20" />
                          <p className="text-sm text-muted-foreground pl-4">
                            {testimonial.quote}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Large Connection Image */}
              <div className="mb-12">
                <Card className="overflow-hidden">
                  <div className="relative h-80">
                    <img 
                      src={videoChatConnection} 
                      alt="Video chat connection"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
                    <div className="absolute inset-0 p-8 flex flex-col justify-center max-w-xl">
                      <Badge className="w-fit mb-4 bg-white/20 text-white border-0">
                        <Heart className="w-3 h-3 mr-1" />
                        Real Connections
                      </Badge>
                      <h2 className="text-3xl font-bold text-white mb-4">
                        More Than Just a Video Call
                      </h2>
                      <p className="text-white/80 mb-6">
                        Every conversation is an opportunity to grow in faith, share testimonies, 
                        pray together, and build lasting friendships with believers worldwide.
                      </p>
                      <Button 
                        onClick={findMatch}
                        size="lg"
                        className="w-fit"
                      >
                        <Users className="mr-2 h-5 w-5" />
                        Find Your Connection
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Stats Section */}
              <div className="mb-12 grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
                  <div className="text-4xl font-bold text-primary mb-2">10K+</div>
                  <p className="text-sm text-muted-foreground">Verified Believers</p>
                </Card>
                <Card className="p-6 text-center bg-gradient-to-br from-green-500/5 to-transparent">
                  <div className="text-4xl font-bold text-green-500 mb-2">50K+</div>
                  <p className="text-sm text-muted-foreground">Connections Made</p>
                </Card>
                <Card className="p-6 text-center bg-gradient-to-br from-blue-500/5 to-transparent">
                  <div className="text-4xl font-bold text-blue-500 mb-2">40+</div>
                  <p className="text-sm text-muted-foreground">Countries</p>
                </Card>
                <Card className="p-6 text-center bg-gradient-to-br from-purple-500/5 to-transparent">
                  <div className="text-4xl font-bold text-purple-500 mb-2">95%</div>
                  <p className="text-sm text-muted-foreground">Positive Ratings</p>
                </Card>
              </div>

              {/* Final CTA */}
              <Card className="relative overflow-hidden mb-8">
                <div className="absolute inset-0">
                  <img src={prayerGroupVideo} alt="Prayer group" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/70" />
                </div>
                <div className="relative z-10 p-8 md:p-12 text-center text-white">
                  <h2 className="text-3xl font-bold mb-4">Ready to Meet Your Next Faith Friend?</h2>
                  <p className="text-white/80 mb-8 max-w-lg mx-auto">
                    Join thousands of believers connecting daily. Your next meaningful conversation is just one click away.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button 
                      onClick={findMatch}
                      disabled={isSearching}
                      size="lg"
                      variant="secondary"
                      className="text-lg px-12"
                    >
                      {isSearching ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Finding Match...
                        </>
                      ) : (
                        <>
                          <Video className="mr-2 h-5 w-5" />
                          Video Chat
                        </>
                      )}
                    </Button>
                    <Button 
                      onClick={() => navigate('/random-chat?mode=text')}
                      size="lg"
                      variant="outline"
                      className="text-lg px-12 bg-white/10 border-white/30 text-white hover:bg-white/20"
                    >
                      <MessageSquare className="mr-2 h-5 w-5" />
                      Text Chat
                    </Button>
                  </div>
                </div>
              </Card>
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Video/Chat Area */}
              <div className="lg:col-span-2">
                <div className="bg-card rounded-xl overflow-hidden shadow-lg border">
                  {chatMode === 'video' ? (
                    <div className="relative aspect-video bg-black">
                      {/* Remote Video (Main) */}
                      <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Connection Status Overlay */}
                      {peerConnectionState !== 'connected' && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <div className="text-center text-white">
                            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
                            <p className="text-lg">Connecting to peer...</p>
                            {getConnectionStatusBadge()}
                          </div>
                        </div>
                      )}
                      
                      {/* Local Video (Picture-in-Picture) */}
                      <div className="absolute bottom-4 right-4 w-48 aspect-video bg-muted rounded-lg overflow-hidden shadow-lg border-2 border-background">
                        <video
                          ref={localVideoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover"
                        />
                        {!isVideoEnabled && (
                          <div className="absolute inset-0 flex items-center justify-center bg-muted">
                            <VideoOff className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="h-96 overflow-y-auto p-4 space-y-3">
                      {messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-muted-foreground">
                          <p>Start the conversation...</p>
                        </div>
                      ) : (
                        messages.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-xs px-4 py-2 rounded-2xl ${
                              msg.sender_id === currentUserId
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            }`}>
                              {msg.message}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Controls Bar */}
                  <div className="p-4 border-t flex items-center justify-between bg-muted/30">
                    <div className="flex gap-2">
                      {chatMode === 'video' && (
                        <>
                          <Button
                            variant={isVideoEnabled ? "secondary" : "destructive"}
                            size="icon"
                            onClick={toggleVideo}
                            title={isVideoEnabled ? "Turn off camera" : "Turn on camera"}
                          >
                            {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant={isAudioEnabled ? "secondary" : "destructive"}
                            size="icon"
                            onClick={toggleAudio}
                            title={isAudioEnabled ? "Mute" : "Unmute"}
                          >
                            {isAudioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                          </Button>
                        </>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={nextUser} variant="outline" size="sm">
                        <SkipForward className="h-4 w-4 mr-2" />
                        Next
                      </Button>
                      <Button onClick={() => setShowReportDialog(true)} variant="outline" size="sm">
                        <Flag className="h-4 w-4 mr-2" />
                        Report
                      </Button>
                      <Button onClick={handleBlock} variant="destructive" size="sm">
                        <Ban className="h-4 w-4 mr-2" />
                        Block
                      </Button>
                    </div>
                  </div>

                  {/* Text Input for Text Mode */}
                  {chatMode === 'text' && (
                    <div className="p-4 border-t flex gap-2">
                      <Input
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Type a message..."
                        className="flex-1"
                      />
                      <Button onClick={sendMessage}>
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <div className="bg-card rounded-xl p-4 shadow border">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Session Info
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Status</span>
                      {getConnectionStatusBadge()}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Mode</span>
                      <Badge variant="outline">{chatMode === 'video' ? 'Video' : 'Text'}</Badge>
                    </div>
                  </div>
                </div>

                <div className="bg-card rounded-xl p-4 shadow border">
                  <h3 className="font-semibold mb-3">🛡️ Safety Tips</h3>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-start gap-2">
                      <span>•</span>
                      <span>Don't share personal information</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span>•</span>
                      <span>Report inappropriate behavior</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span>•</span>
                      <span>Use the Next button anytime</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span>•</span>
                      <span>Block users you don't want to see again</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-card rounded-xl p-4 shadow border">
                  <h3 className="font-semibold mb-3">✝️ Community Values</h3>
                  <p className="text-sm text-muted-foreground">
                    This is a faith-centered space. Please be respectful, kind, and uplifting in all conversations.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Report Dialog */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report User</DialogTitle>
            <DialogDescription>
              Help us keep the community safe by reporting inappropriate behavior
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Reason</Label>
              <Select value={reportReason} onValueChange={setReportReason}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="explicit_content">Explicit Content</SelectItem>
                  <SelectItem value="hate_speech">Hate Speech</SelectItem>
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Textarea
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Provide additional details..."
              />
            </div>
            <Button onClick={handleReport} className="w-full">
              Submit Report
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Camera Permission Dialog */}
      <CameraPermissionDialog
        open={showCameraPermission}
        onClose={() => setShowCameraPermission(false)}
        onAllow={handleCameraPermission}
      />

      {/* No Users Waiting Notification */}
      {showNoUsersNotification && !currentSession && (
        <WaitingNotification
          interval={5000}
          onClose={() => setShowNoUsersNotification(false)}
        />
      )}
    </div>
    </LeftSidebarProvider>
  );
}
