import { useState, useEffect, useRef } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Send, Paperclip, Search } from "lucide-react";
import { useEmotionalAnalysis } from "@/hooks/useEmotionalAnalysis";
import { ProactiveCheckIn } from "@/components/ProactiveCheckIn";

interface Message {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export default function Messenger() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { analyzeText, analyzing, checkInData, closeCheckIn } = useEmotionalAnalysis();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (userId) {
      loadMessages();
      subscribeToMessages();
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }
    setUserId(user.id);
  };

  const loadMessages = async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) {
      toast.error("Failed to load messages");
      return;
    }

    setMessages(data || []);
    setLoading(false);
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !userId) return;

    const messageContent = newMessage.trim();

    const { data, error } = await supabase.from("messages").insert({
      sender_id: userId,
      content: messageContent,
    }).select().single();

    if (error) {
      toast.error("Failed to send message");
      return;
    }

    // Analyze message for emotional tone
    if (data) {
      analyzeText(messageContent, 'message', data.id);
    }

    setNewMessage("");
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <PageLayout>
      <ProactiveCheckIn
        isOpen={checkInData.shouldShow}
        onClose={closeCheckIn}
        eventId={checkInData.eventId}
        suggestedMessage={checkInData.suggestedMessage}
        emotion={checkInData.emotion}
        severity={checkInData.severity}
      />
      <div className="h-[calc(100vh-4rem)] flex">
        {/* Contacts Sidebar */}
        <div className="w-80 border-r bg-muted/30">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search messages..." className="pl-10" />
            </div>
          </div>
          <ScrollArea className="h-[calc(100%-5rem)]">
            <div className="p-4 space-y-2">
              <Card className="p-3 cursor-pointer hover:bg-accent">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>GC</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">Global Chat</p>
                    <p className="text-sm text-muted-foreground">Click to join</p>
                  </div>
                </div>
              </Card>
            </div>
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          <div className="p-4 border-b bg-card">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>GC</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold">Global Chat</h2>
                <p className="text-sm text-muted-foreground">Verified users only</p>
              </div>
            </div>
          </div>

          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender_id === userId ? "justify-end" : "justify-start"}`}
                >
                  <Card
                    className={`max-w-[70%] p-3 ${
                      message.sender_id === userId
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(message.created_at).toLocaleTimeString()}
                    </p>
                  </Card>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="p-4 border-t bg-card">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <Paperclip className="h-5 w-5" />
              </Button>
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1"
              />
              <Button onClick={sendMessage} size="icon">
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
