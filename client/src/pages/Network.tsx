import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Users, MessageCircle } from "lucide-react";

export default function Network() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  // Search users
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ["/api/users/search", searchQuery],
    enabled: !!searchQuery.trim(),
    retry: false,
  });

  const handleStartChat = (userId: string) => {
    // TODO: Implement chat functionality
    toast({
      title: "Chat Feature",
      description: "Chat functionality will be available soon!",
    });
  };

  if (authLoading || !user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Network</h1>
          <p className="text-gray-600">Connect with fellow students and expand your network</p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute inset-y-0 left-0 ml-3 h-5 w-5 text-gray-400 top-1/2 transform -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search students by name, college, or major..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Search Results */}
        {searchLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <Skeleton className="h-16 w-16 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-32 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full mb-4" />
                  <div className="flex space-x-2 mb-4">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                  <Skeleton className="h-9 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : searchResults && searchResults.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {searchResults
              .filter(student => student.id !== user.id) // Exclude current user
              .map((student) => (
                <Card key={student.id} className="hover:shadow-md transition-shadow duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={student.profileImageUrl || ""} />
                        <AvatarFallback className="text-lg">
                          {student.firstName?.[0]}{student.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {student.firstName} {student.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {student.major && student.college 
                            ? `${student.major} • ${student.college}`
                            : student.college || "Student"
                          }
                        </p>
                        {student.year && (
                          <p className="text-xs text-gray-500">{student.year}</p>
                        )}
                      </div>
                    </div>

                    {student.bio && (
                      <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                        {student.bio}
                      </p>
                    )}

                    {student.skills && student.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {student.skills.slice(0, 3).map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs bg-campus-primary-50 text-campus-primary-700">
                            {skill}
                          </Badge>
                        ))}
                        {student.skills.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{student.skills.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}

                    {student.location && (
                      <div className="flex items-center text-sm text-gray-500 mb-4">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{student.location}</span>
                      </div>
                    )}

                    <Button
                      onClick={() => handleStartChat(student.id)}
                      className="w-full bg-campus-primary-600 hover:bg-campus-primary-700"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Connect
                    </Button>
                  </CardContent>
                </Card>
              ))}
          </div>
        ) : searchQuery.trim() ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No students found</h3>
              <p className="text-gray-600">Try searching with different keywords</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Discover Students</h3>
              <p className="text-gray-600 mb-4">
                Use the search bar above to find students by name, college, or major
              </p>
              <div className="text-sm text-gray-500">
                Try searching for terms like "Computer Science", "MIT", or "John"
              </div>
            </CardContent>
          </Card>
        )}

        {/* Networking Tips */}
        <div className="mt-12">
          <Card className="bg-gradient-to-r from-campus-primary-50 to-campus-secondary-50">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Networking Tips</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Be Authentic</h3>
                  <p className="text-gray-600 text-sm">
                    Share your genuine interests and experiences when connecting with others.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Offer Value</h3>
                  <p className="text-gray-600 text-sm">
                    Think about how you can help others with their projects or studies.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Stay Active</h3>
                  <p className="text-gray-600 text-sm">
                    Regularly engage with the community through projects and study groups.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
