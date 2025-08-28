import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Navigation } from "@/components/Navigation";
import { ProjectCard } from "@/components/ProjectCard";
import { StudyGroupCard } from "@/components/StudyGroupCard";
import { ChatInterface } from "@/components/ChatInterface";
import { SubscriptionModal } from "@/components/SubscriptionModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { 
  Code, 
  Users, 
  Trophy, 
  Zap, 
  CheckCircle, 
  Clock, 
  MapPin,
  Monitor,
  Heart,
  MessageCircle
} from "lucide-react";

export default function Home() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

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

  // Fetch user stats
  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "stats"],
    enabled: !!user?.id,
    retry: false,
  });

  // Fetch featured projects
  const { data: featuredProjects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    enabled: !!user,
    retry: false,
  });

  // Fetch study groups
  const { data: studyGroups, isLoading: groupsLoading } = useQuery({
    queryKey: ["/api/study-groups"],
    enabled: !!user,
    retry: false,
  });

  // Fetch user badges
  const { data: userBadges, isLoading: badgesLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "badges"],
    enabled: !!user?.id,
    retry: false,
  });

  // Like project mutation
  const likeProjectMutation = useMutation({
    mutationFn: async (projectId: string) => {
      await apiRequest("POST", `/api/projects/${projectId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Success",
        description: "Project liked!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to like project",
        variant: "destructive",
      });
    },
  });

  // Join study group mutation
  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      await apiRequest("POST", `/api/study-groups/${groupId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-groups"] });
      toast({
        title: "Success",
        description: "Joined study group!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error", 
        description: "Failed to join study group",
        variant: "destructive",
      });
    },
  });

  if (authLoading || !user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="gradient-hero rounded-2xl p-8 md:p-12 text-white">
            <div className="max-w-3xl">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Welcome back, {user.firstName || ''}! 👋
              </h1>
              <p className="text-xl text-blue-100 mb-6">
                Ready to connect, collaborate, and showcase your amazing projects?
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/projects">
                  <Button className="bg-white text-campus-primary-600 hover:bg-gray-50 font-semibold">
                    Start New Project
                  </Button>
                </Link>
                <Link href="/study-groups">
                  <Button 
                    variant="outline"
                    className="border-2 border-white text-blue-200 hover:bg-white/10 font-semibold"
                  >
                    Join Study Group
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-campus-primary-50 rounded-lg">
                    <Code className="h-6 w-6 text-campus-primary-600" />
                  </div>
                  <div className="ml-4">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">
                        {userStats?.projectCount || 0}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">Active Projects</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-campus-secondary-50 rounded-lg">
                    <Users className="h-6 w-6 text-campus-secondary-600" />
                  </div>
                  <div className="ml-4">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">
                        {userStats?.studyGroupCount || 0}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">Study Groups</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-campus-accent-50 rounded-lg">
                    <Trophy className="h-6 w-6 text-campus-accent-600" />
                  </div>
                  <div className="ml-4">
                    {badgesLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">
                        {userBadges?.length || 0}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">Badges Earned</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <Zap className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">
                        {userStats?.connectionCount || 0}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">Connections</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Projects & Groups */}
          <div className="lg:col-span-2 space-y-8">
            {/* Featured Projects */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Featured Projects</h2>
                <Link href="/projects">
                  <Button variant="ghost" className="text-campus-primary-600 hover:text-campus-primary-700">
                    View All →
                  </Button>
                </Link>
              </div>

              {projectsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2].map((i) => (
                    <Card key={i}>
                      <Skeleton className="h-48 w-full" />
                      <CardContent className="p-6">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full mb-4" />
                        <div className="flex space-x-2">
                          <Skeleton className="h-6 w-16" />
                          <Skeleton className="h-6 w-16" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : featuredProjects && featuredProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {featuredProjects.slice(0, 4).map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onLike={(projectId) => likeProjectMutation.mutate(projectId)}
                    />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects Yet</h3>
                    <p className="text-gray-600 mb-4">Be the first to showcase your work!</p>
                    <Link href="/projects">
                      <Button>Create Your First Project</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </section>

            {/* Study Groups */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Active Study Groups</h2>
                <Link href="/study-groups">
                  <Button variant="ghost" className="text-campus-primary-600 hover:text-campus-primary-700">
                    View All →
                  </Button>
                </Link>
              </div>

              {groupsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full mb-4" />
                        <div className="flex items-center space-x-4">
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : studyGroups && studyGroups.length > 0 ? (
                <div className="space-y-4">
                  {studyGroups.slice(0, 2).map((group) => (
                    <StudyGroupCard
                      key={group.id}
                      group={group}
                      onJoin={(groupId) => joinGroupMutation.mutate(groupId)}
                    />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Study Groups Yet</h3>
                    <p className="text-gray-600 mb-4">Join or create a study group to get started!</p>
                    <Link href="/study-groups">
                      <Button>Explore Study Groups</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </section>
          </div>

          {/* Right Column: Activity & Achievements */}
          <div className="space-y-8">
            {/* Recent Achievements */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Achievements</h2>
              <Card>
                <CardContent className="p-6">
                  {badgesLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center space-x-3">
                          <Skeleton className="h-12 w-12 rounded-full" />
                          <div>
                            <Skeleton className="h-4 w-32 mb-1" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : userBadges && userBadges.length > 0 ? (
                    <div className="space-y-4">
                      {userBadges.slice(0, 3).map((userBadge) => (
                        <div key={userBadge.id} className="flex items-center space-x-3">
                          <div className="h-12 w-12 bg-gradient-to-br from-campus-accent-500 to-campus-accent-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{userBadge.badge.name}</h3>
                            <p className="text-sm text-gray-500">{userBadge.badge.description}</p>
                          </div>
                        </div>
                      ))}
                      <Link href="/profile">
                        <Button variant="ghost" className="w-full mt-4 text-campus-primary-600">
                          View All Badges →
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="font-medium text-gray-900 mb-2">No Badges Yet</h3>
                      <p className="text-sm text-gray-500">Start contributing to earn your first badge!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Chat Preview */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Messages</h2>
              <Card>
                <CardContent className="p-6">
                  <div className="text-center py-6">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="font-medium text-gray-900 mb-2">No Messages</h3>
                    <p className="text-sm text-gray-500">Connect with other students to start chatting!</p>
                    <Link href="/network">
                      <Button variant="outline" className="mt-4">
                        Find Students
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </section>
          </div>
        </div>

        {/* Profile Section */}
        <section className="mt-12">
          <Card>
            <CardContent className="p-8">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={user.profileImageUrl || ""} />
                    <AvatarFallback className="text-lg">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {user.firstName} {user.lastName}
                      </h2>
                      <p className="text-gray-600">
                        {user.major && user.college ? `${user.major} Student, ${user.college}` : 'Student'}
                      </p>
                      {user.year && (
                        <p className="text-sm text-gray-500">{user.year}</p>
                      )}
                    </div>
                    <Link href="/profile">
                      <Button className="bg-campus-primary-600 hover:bg-campus-primary-700">
                        Edit Profile
                      </Button>
                    </Link>
                  </div>

                  {user.bio && (
                    <p className="text-gray-700 mb-4">{user.bio}</p>
                  )}

                  {user.skills && user.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {user.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="bg-campus-primary-50 text-campus-primary-700">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    {user.location && (
                      <span className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{user.location}</span>
                      </span>
                    )}
                    <span className="flex items-center">
                      <Zap className="h-4 w-4 mr-1" />
                      <span>{userStats?.connectionCount || 0} connections</span>
                    </span>
                    <span className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Subscription CTA */}
        {!user.isSubscribed && (
          <section className="mt-12">
            <div className="gradient-card rounded-2xl p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Upgrade to Campus Member</h3>
                  <p className="text-purple-100 mb-4">
                    Unlock premium features, advanced networking tools, and exclusive company partnerships.
                  </p>
                  <ul className="text-sm text-purple-100 space-y-1">
                    <li>• Priority project visibility</li>
                    <li>• Advanced skill matching</li>
                    <li>• Direct company recruitment</li>
                    <li>• Premium badge collection</li>
                  </ul>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">₹299</div>
                  <div className="text-purple-100 text-sm mb-4">per month</div>
                  <Button
                    onClick={() => setShowSubscriptionModal(true)}
                    className="bg-white text-campus-accent-600 hover:bg-gray-50 font-semibold"
                  >
                    Upgrade Now
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <SubscriptionModal
        open={showSubscriptionModal}
        onOpenChange={setShowSubscriptionModal}
      />
    </div>
  );
}
