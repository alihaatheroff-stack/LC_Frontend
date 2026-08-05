import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useGroupWebRTC } from '@/hooks/useGroupWebRTC';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Users, ArrowLeft, Lock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { getDevModeUser } from '@/lib/devMode';
import { LeftSidebarProvider } from '@/components/layout/LeftSidebarContext';
import { LeftSidebarToggle } from '@/components/layout/LeftSidebarToggle';

interface RoomData {
  id: string;
  name: string;
  host_id: string;
  password: string | null;
  max_participants: number;
  participants: string[];
}

export default function VideoRoomView() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [room, setRoom] = useState<RoomData | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [isJoining, setIsJoining] = useState(true);
  const [participantStreams, setParticipantStreams] = useState<Map<string, MediaStream>>(new Map());
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  
  const webrtc = useGroupWebRTC();

  useEffect(() => {
    checkAuthAndLoadRoom();
  }, [roomId]);

  const checkAuthAndLoadRoom = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/auth');
      return;
    }
    const userId = user.id;
    
    setCurrentUserId(userId);
    
    // Load room data
    const { data: roomData, error } = await supabase
      .from('conference_rooms')
      .select('*')
      .eq('id', roomId)
      .single();

    if (error || !roomData) {
      toast({
        title: "Room Not Found",
        description: "This video room doesn't exist.",
        variant: "destructive"
      });
      navigate('/video-rooms');
      return;
    }

    setRoom(roomData as unknown as RoomData);
    
    // Check if room has password
    if (roomData.password) {
      setShowPasswordDialog(true);
    } else {
      joinRoom(userId!);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!room || !currentUserId) return;
    
    if (passwordInput === room.password) {
      setShowPasswordDialog(false);
      joinRoom(currentUserId);
    } else {
      toast({
        title: "Incorrect Password",
        description: "Please enter the correct room password.",
        variant: "destructive"
      });
    }
  };

  const handleParticipantJoined = useCallback((userId: string, stream: MediaStream) => {
    console.log('[VideoRoomView] Participant joined:', userId);
    setParticipantStreams(prev => {
      const updated = new Map(prev);
      updated.set(userId, stream);
      return updated;
    });
    toast({
      title: "Participant Joined",
      description: "A new participant has joined the room.",
    });
  }, [toast]);

  const handleParticipantLeft = useCallback((userId: string) => {
    console.log('[VideoRoomView] Participant left:', userId);
    setParticipantStreams(prev => {
      const updated = new Map(prev);
      updated.delete(userId);
      return updated;
    });
  }, []);

  const joinRoom = async (userId: string) => {
    if (!roomId) return;
    
    try {
      // Start local stream and show preview
      const localStream = await webrtc.startLocalStream(true);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream;
      }
      
      // Join WebRTC room
      await webrtc.joinRoom({
        roomId,
        localUserId: userId,
        onParticipantJoined: handleParticipantJoined,
        onParticipantLeft: handleParticipantLeft,
      });
      
      // Update room participants in database
      const currentParticipants = room?.participants || [];
      if (!currentParticipants.includes(userId)) {
        await supabase
          .from('conference_rooms')
          .update({
            participants: [...currentParticipants, userId]
          })
          .eq('id', roomId);
      }
      
      setIsJoining(false);
      
      toast({
        title: "Joined Room",
        description: `Welcome to ${room?.name}`,
      });
      
    } catch (error) {
      console.error('Error joining room:', error);
      toast({
        title: "Error",
        description: "Failed to join the room. Please check your camera/microphone permissions.",
        variant: "destructive"
      });
    }
  };

  const leaveRoom = async () => {
    await webrtc.leaveRoom();
    
    // Update room participants
    if (roomId && currentUserId && room) {
      await supabase
        .from('conference_rooms')
        .update({
          participants: (room.participants || []).filter(p => p !== currentUserId)
        })
        .eq('id', roomId);
    }
    
    navigate('/video-rooms');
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

  // Calculate grid layout based on participant count
  const getGridClass = () => {
    const count = participantStreams.size + 1; // +1 for local
    if (count <= 1) return 'grid-cols-1';
    if (count <= 2) return 'grid-cols-2';
    if (count <= 4) return 'grid-cols-2';
    if (count <= 6) return 'grid-cols-3';
    return 'grid-cols-4';
  };

  if (isJoining) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Joining Room...</h2>
          <p className="text-muted-foreground">{room?.name}</p>
        </div>
      </div>
    );
  }

  return (
    <LeftSidebarProvider>
    <div className="min-h-screen bg-black flex flex-col">
      <LeftSidebarToggle />
      {/* Header */}
      <div className="bg-background/90 backdrop-blur border-b px-4 py-3 flex items-center justify-between">

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={leaveRoom}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-semibold flex items-center gap-2">
              {room?.name}
              {room?.password && <Lock className="h-4 w-4 text-muted-foreground" />}
            </h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Users className="h-3 w-3" />
              {participantStreams.size + 1} participants
            </p>
          </div>
        </div>
        <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30">
          Live
        </Badge>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4">
        <div className={`grid ${getGridClass()} gap-4 h-full`}>
          {/* Local Video */}
          <div className="relative bg-muted rounded-xl overflow-hidden aspect-video">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {!isVideoEnabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted">
                <VideoOff className="w-12 h-12 text-muted-foreground" />
              </div>
            )}
            <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-white text-sm">
              You {currentUserId === room?.host_id && '(Host)'}
            </div>
            {!isAudioEnabled && (
              <div className="absolute top-2 right-2 p-1 bg-red-500 rounded">
                <MicOff className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {/* Remote Participants */}
          {Array.from(participantStreams.entries()).map(([odic, stream]) => (
            <ParticipantVideo key={odic} odic={odic} stream={stream} />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-background/90 backdrop-blur border-t px-4 py-4">
        <div className="flex items-center justify-center gap-4">
          <Button
            variant={isAudioEnabled ? "secondary" : "destructive"}
            size="lg"
            className="rounded-full w-14 h-14"
            onClick={toggleAudio}
          >
            {isAudioEnabled ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
          </Button>
          
          <Button
            variant={isVideoEnabled ? "secondary" : "destructive"}
            size="lg"
            className="rounded-full w-14 h-14"
            onClick={toggleVideo}
          >
            {isVideoEnabled ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
          </Button>
          
          <Button
            variant="destructive"
            size="lg"
            className="rounded-full w-14 h-14"
            onClick={leaveRoom}
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Room Password Required
            </DialogTitle>
            <DialogDescription>
              This room is private. Please enter the password to join.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter room password..."
                onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate('/video-rooms')} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handlePasswordSubmit} className="flex-1">
                Join Room
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </LeftSidebarProvider>
  );
}

// Participant Video Component
function ParticipantVideo({ odic, stream }: { odic: string; stream: MediaStream }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);
  
  return (
    <div className="relative bg-muted rounded-xl overflow-hidden aspect-video">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
      />
      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-white text-sm">
        Participant
      </div>
    </div>
  );
}
