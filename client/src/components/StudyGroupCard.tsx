import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Users, Clock, MapPin, Monitor } from "lucide-react";
import type { StudyGroup } from "@shared/schema";

interface StudyGroupCardProps {
  group: StudyGroup & {
    owner?: {
      firstName: string;
      lastName: string;
      profileImageUrl?: string;
    };
    members?: Array<{
      firstName: string;
      lastName: string;
      profileImageUrl?: string;
    }>;
    memberCount?: number;
  };
  onJoin?: (groupId: string) => void;
  isJoined?: boolean;
}

export function StudyGroupCard({ group, onJoin, isJoined }: StudyGroupCardProps) {
  const handleJoin = () => {
    if (onJoin && !isJoined) {
      onJoin(group.id);
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center mb-2">
              <h3 className="text-lg font-semibold text-gray-900 mr-3">
                {group.name}
              </h3>
              {group.category && (
                <Badge variant="secondary" className="text-xs">
                  {group.category}
                </Badge>
              )}
            </div>

            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
              {group.description}
            </p>

            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
              <span className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                <span>{group.memberCount || 0} members</span>
              </span>
              
              {group.schedule && (
                <span className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>{group.schedule}</span>
                </span>
              )}

              <span className="flex items-center">
                {group.isOnline ? (
                  <>
                    <Monitor className="h-4 w-4 mr-1" />
                    <span>Online</span>
                  </>
                ) : (
                  <>
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{group.location || "TBD"}</span>
                  </>
                )}
              </span>
            </div>

            {/* Member avatars */}
            {group.members && group.members.length > 0 && (
              <div className="flex items-center space-x-2">
                <div className="flex -space-x-2">
                  {group.members.slice(0, 3).map((member, index) => (
                    <Avatar key={index} className="h-8 w-8 border-2 border-white">
                      <AvatarImage src={member.profileImageUrl} />
                      <AvatarFallback className="text-xs">
                        {member.firstName[0]}{member.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                {group.members.length > 3 && (
                  <span className="text-xs text-gray-500">
                    +{group.members.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="ml-4">
            <Button
              onClick={handleJoin}
              disabled={isJoined}
              className={isJoined ? "bg-gray-400" : "bg-campus-primary-600 hover:bg-campus-primary-700"}
            >
              {isJoined ? "Joined" : "Join Group"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
