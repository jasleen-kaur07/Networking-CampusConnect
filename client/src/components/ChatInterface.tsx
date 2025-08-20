import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Send } from "lucide-react";

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  sender: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

interface ChatInterfaceProps {
  conversation?: {
    participant: {
      id: string;
      firstName: string;
      lastName: string;
      profileImageUrl?: string;
    };
    messages: Message[];
  };
  currentUserId: string;
  onSendMessage?: (content: string) => void;
}

export function ChatInterface({ conversation, currentUserId, onSendMessage }: ChatInterfaceProps) {
  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && onSendMessage) {
      onSendMessage(newMessage.trim());
      setNewMessage("");
    }
  };

  if (!conversation) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          Select a conversation to start chatting
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      {/* Chat Header */}
      <CardHeader className="border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Avatar className="h-10 w-10">
              <AvatarImage src={conversation.participant.profileImageUrl} />
              <AvatarFallback>
                {conversation.participant.firstName[0]}{conversation.participant.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <span className="absolute bottom-0 right-0 h-3 w-3 bg-campus-secondary-500 rounded-full border-2 border-white" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">
              {conversation.participant.firstName} {conversation.participant.lastName}
            </h3>
            <p className="text-sm text-gray-500">Online</p>
          </div>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 p-4 overflow-y-auto space-y-3 max-h-64">
        {conversation.messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No messages yet. Start a conversation!
          </div>
        ) : (
          conversation.messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-end space-x-2 ${
                message.senderId === currentUserId ? "justify-end" : ""
              }`}
            >
              {message.senderId !== currentUserId && (
                <Avatar className="h-6 w-6">
                  <AvatarImage src={message.sender.profileImageUrl} />
                  <AvatarFallback className="text-xs">
                    {message.sender.firstName[0]}{message.sender.lastName[0]}
                  </AvatarFallback>
                </Avatar>
              )}
              
              <div
                className={`rounded-lg px-3 py-2 max-w-xs ${
                  message.senderId === currentUserId
                    ? "bg-campus-primary-600 text-white"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                <p className="text-sm">{message.content}</p>
              </div>
              
              {message.senderId === currentUserId && (
                <Avatar className="h-6 w-6">
                  <AvatarImage src={message.sender.profileImageUrl} />
                  <AvatarFallback className="text-xs">
                    {message.sender.firstName[0]}{message.sender.lastName[0]}
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))
        )}
      </CardContent>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <Input
            type="text"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" size="icon" className="bg-campus-primary-600 hover:bg-campus-primary-700">
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </Card>
  );
}
