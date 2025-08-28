import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Code } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Edit, MapPin, Calendar, Trophy, X, Plus } from "lucide-react";
import { Progress } from "@/components/ui/progress"; // Import Progress component

const profileSchema = z.object({
  college: z.string().optional(),
  year: z.string().optional(),
  major: z.string().optional(),
  bio: z.string().optional(),
  location: z.string().optional(),
  skills: z.array(z.string()).optional(),
  profileImageUrl: z.string().optional(), // Add profileImageUrl to schema
  interests: z.array(z.string()).optional(), // Add interests to schema
  experience: z.string().optional(), // Add experience to schema
  firstName: z.string().optional(), // Add firstName to schema
  lastName: z.string().optional(), // Add lastName to schema
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function Profile() {
  const { user: authUser, isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Fetch user data with proper typing
  const userId = authUser?.id;
  const { data: user, isLoading: userLoading } = useQuery<UserData, Error, UserData>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
    retry: 1,
    staleTime: 5 * 60 * 1000, // Data considered fresh for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on window focus
    onError: (error: Error) => {
      console.error("Error fetching user profile:", error);
      toast({
        title: "Error",
        description: "Failed to load profile data",
        variant: "destructive",
      });
    },
  });
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [newInterest, setNewInterest] = useState(""); // New state for new interest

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

  // Fetch user badges
  interface UserBadge {
    id: string;
    badge: {
      name: string;
      description: string;
      imageUrl: string;
    };
    earnedAt: string;
  }

  const { data: userBadges, isLoading: badgesLoading } = useQuery<UserBadge[], Error, UserBadge[]>({  
    queryKey: ["/api/users", userId, "badges"],
    enabled: !!userId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Define types for user data and projects
  interface UserStats {
    projectCount: number;
    studyGroupCount: number;
    badgeCount: number;
    badges: Array<{
      id: string;
      name: string;
      description: string;
      imageUrl: string;
      createdAt: string;
    }>;
  }

  interface UserProject {
    id: string;
    title: string;
    description: string;
    technologies: string[];
    imageUrl?: string;
    githubUrl?: string;
    liveDemoUrl?: string;
    createdAt: string;
    updatedAt: string;
  }

  interface UserData {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    college: string;
    year: string;
    major: string;
    bio: string;
    location: string;
    skills: string[];
    profileImageUrl: string;
    interests: string[];
    experience: string;
    createdAt: string;
  }

  // Fetch user stats
  const { data: userStats, isLoading: statsLoading } = useQuery<UserStats, Error, UserStats>({
    queryKey: ["/api/users", userId, "stats"],
    enabled: !!userId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Fetch user projects
  const { data: userProjects, isLoading: projectsLoading } = useQuery<UserProject[], Error, UserProject[]>({
    queryKey: ["/api/users", userId, "projects"],
    enabled: !!userId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Set form default values when user data is loaded
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      college: "",
      year: "",
      major: "",
      bio: "",
      location: "",
      skills: [],
      profileImageUrl: "",
      interests: [],
      experience: "",
      firstName: "",
      lastName: "",
    },
  });
  
  // Update form values when user data is loaded
  useEffect(() => {
    if (user) {
      form.reset({
        college: user.college || "",
        year: user.year || "",
        major: user.major || "",
        bio: user.bio || "",
        location: user.location || "",
        skills: user.skills || [],
        profileImageUrl: user.profileImageUrl || "",
        interests: user.interests || [],
        experience: user.experience || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
      });
    }
  }, [user, form]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      await apiRequest("PUT", "/api/users/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully!",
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
        description: "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      const currentSkills = form.getValues("skills") || [];
      if (!currentSkills.includes(newSkill.trim())) {
        form.setValue("skills", [...currentSkills, newSkill.trim()]);
        setNewSkill("");
      }
    }
  };

  const removeSkill = (skillToRemove: string) => {
    const currentSkills = form.getValues("skills") || [];
    form.setValue("skills", currentSkills.filter(skill => skill !== skillToRemove));
  };

  const addInterest = () => { // New function to add interest
    if (newInterest.trim()) {
      const currentInterests = form.getValues("interests") || [];
      if (!currentInterests.includes(newInterest.trim())) {
        form.setValue("interests", [...currentInterests, newInterest.trim()]);
        setNewInterest("");
      }
    }
  };

  const removeInterest = (interestToRemove: string) => { // New function to remove interest
    const currentInterests = form.getValues("interests") || [];
    form.setValue("interests", currentInterests.filter(interest => interest !== interestToRemove));
  };

  const calculateProfileCompletion = () => {
    if (!user) return 0;

    let completedFields = 0;
    const totalFields = 12; // college, year, major, bio, skills, location, profileImageUrl, interests, experience

    // Existing fields for completion
    if (user.firstName) completedFields++;
    if (user.lastName) completedFields++;
    if (user.email) completedFields++;
    if (user.college) completedFields++;
    if (user.year) completedFields++;
    if (user.major) completedFields++;
    if (user.bio) completedFields++;
    if (user.skills && user.skills.length > 0) completedFields++;
    if (user.location) completedFields++;
    if (user.profileImageUrl) completedFields++;
    if (user.interests && user.interests.length > 0) completedFields++;
    if (user.experience) completedFields++;

    const updatedTotalFields = totalFields + 2; // Add 2 for firstName and lastName

    return Math.round((completedFields / updatedTotalFields) * 100);
  };

  const profileCompletion = calculateProfileCompletion();

  // Only show loading screen during authentication check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Skeleton className="h-12 w-48 mx-auto mb-4" />
          <Skeleton className="h-4 w-64 mx-auto" />
        </div>
      </div>
    );
  }
  
  // If not authenticated, don't show loading - the useEffect will redirect
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start space-y-6 md:space-y-0 md:space-x-6">
              <div className="flex-shrink-0">
                {userLoading ? (
                  <Skeleton className="h-32 w-32 rounded-full" />
                ) : (
                  <Avatar className="h-32 w-32">
                    <AvatarImage src={user?.profileImageUrl || ""} />
                    <AvatarFallback className="text-2xl">
                      {user?.firstName && user.firstName.length > 0 ? user.firstName[0] : ""}
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-4">
                  {userLoading ? (
                    <div>
                      <Skeleton className="h-8 w-48 mb-2" />
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  ) : (
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">
                        {user?.firstName} {user?.lastName}
                      </h1>
                      <p className="text-gray-600">
                        {user?.major && user?.college ? `${user.major} Student, ${user.college}` : 'Student'}
                      </p>
                      {user?.year && (
                        <p className="text-sm text-gray-500">{user.year}</p>
                      )}
                    </div>
                  )}
                  <Button
                    onClick={() => setIsEditing(!isEditing)}
                    disabled={userLoading}
                    className="bg-campus-primary-600 hover:bg-campus-primary-700"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    {isEditing ? "Cancel" : "Edit Profile"}
                  </Button>
                </div>

                {/* Profile Completion */}
                {userLoading ? (
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-8" />
                    </div>
                    <Skeleton className="h-2 w-full mt-1" />
                  </div>
                ) : (
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">Profile Completion</span>
                      <span className="text-sm font-medium text-campus-primary-600">{profileCompletion}%</span>
                    </div>
                    <Progress value={profileCompletion} className="w-full" />
                  </div>
                )}

                {userLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ) : (
                  <>
                    {user?.bio && (
                      <p className="text-gray-700 mb-4">{user.bio}</p>
                    )}

                    {user?.interests && user.interests.length > 0 && (
                      <div className="mb-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Interests</h3>
                        <div className="flex flex-wrap gap-2">
                          {user.interests.map((interest) => (
                            <Badge key={interest} variant="secondary" className="bg-blue-50 text-blue-700">
                              {interest}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {user?.experience && (
                      <div className="mb-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Experience</h3>
                        <p className="text-gray-700">{user.experience}</p>
                      </div>
                    )}
                  </>
                )}

                {userLoading ? (
                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                ) : (
                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    {user?.location && (
                      <span className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{user.location}</span>
                      </span>
                    )}
                    {user?.createdAt && (
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Form / Details */}
          <div className="lg:col-span-2">
            {userLoading ? (
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ) : isEditing ? (
              <Card>
                <CardHeader>
                  <CardTitle>Edit Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <FormField
                        control={form.control}
                        name="profileImageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Profile Image URL</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter profile image URL" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* First Name */}
                        <FormField
                          control={form.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter your first name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Last Name */}
                        <FormField
                          control={form.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter your last name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="college"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>College</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter your college" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="year"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Year</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select year" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Freshman">Freshman</SelectItem>
                                  <SelectItem value="Sophomore">Sophomore</SelectItem>
                                  <SelectItem value="Junior">Junior</SelectItem>
                                  <SelectItem value="Senior">Senior</SelectItem>
                                  <SelectItem value="Graduate">Graduate</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="major"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Major</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your major" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your location" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bio</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Tell us about yourself..."
                                rows={4}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Skills Section */}
                      <div>
                        <FormLabel>Skills</FormLabel>
                        <div className="mt-2">
                          <div className="flex flex-wrap gap-2 mb-3">
                            {(form.watch("skills") || []).map((skill: string, index: number) => (
                              <Badge
                                key={index}
                                variant="secondary"
                                className="bg-campus-primary-50 text-campus-primary-700 pr-1"
                              >
                                {skill}
                                <button
                                  type="button"
                                  onClick={() => removeSkill(skill)}
                                  className="ml-1 hover:bg-campus-primary-200 rounded-full p-1"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Add a skill"
                              value={newSkill}
                              onChange={(e) => setNewSkill(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  addSkill();
                                }
                              }}
                            />
                            <Button type="button" onClick={addSkill} size="icon">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Interests Section */}
                      <div>
                        <FormLabel>Interests</FormLabel>
                        <div className="mt-2">
                          <div className="flex flex-wrap gap-2 mb-3">
                            {(form.watch("interests") || []).map((interest: string, index: number) => (
                              <Badge
                                key={index}
                                variant="secondary"
                                className="bg-blue-50 text-blue-700 pr-1"
                              >
                                {interest}
                                <button
                                  type="button"
                                  onClick={() => removeInterest(interest)}
                                  className="ml-1 hover:bg-blue-200 rounded-full p-1"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Add an interest"
                              value={newInterest}
                              onChange={(e) => setNewInterest(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  addInterest();
                                }
                              }}
                            />
                            <Button type="button" onClick={addInterest} size="icon">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Experience Section */}
                      <FormField
                        control={form.control}
                        name="experience"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Experience</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Describe your experience..."
                                rows={6}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-4">
                        <Button
                          type="submit"
                          disabled={updateProfileMutation.isPending}
                          className="bg-campus-primary-600 hover:bg-campus-primary-700"
                        >
                          {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            form.reset(); // Reset form fields to current user data
                            setIsEditing(false);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>About</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Education</h3>
                      <p className="text-gray-600">
                        {user?.major || "No major specified"} at {user?.college || "No college specified"}
                      </p>
                      <p className="text-sm text-gray-500">{user?.year || "Year not specified"}</p>
                    </div>

                  {user?.bio && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Bio</h3>
                      <p className="text-gray-600">{user.bio}</p>
                    </div>
                  )}

                  {user?.skills && user.skills.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {user?.skills?.map((skill: string) => (
                          <Badge key={skill} variant="secondary" className="bg-campus-primary-50 text-campus-primary-700">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {user?.interests && user.interests.length > 0 && ( // Display interests in view mode
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Interests</h3>
                      <div className="flex flex-wrap gap-2">
                        {user?.interests?.map((interest: string) => (
                          <Badge key={interest} variant="secondary" className="bg-blue-50 text-blue-700">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {user?.experience && ( // Display experience in view mode
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Experience</h3>
                      <p className="text-gray-600">{user.experience}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Stats and Achievements */}
          <div className="space-y-8">
            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {statsLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between p-3 bg-campus-primary-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-700">Projects</span>
                      <span className="text-lg font-bold text-campus-primary-600">
                        {userStats?.projectCount || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-campus-secondary-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-700">Study Groups</span>
                      <span className="text-lg font-bold text-campus-secondary-600">
                        {userStats?.studyGroupCount || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-campus-accent-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-700">Badges</span>
                      <span className="text-lg font-bold text-campus-accent-600">
                        {userStats?.badgeCount || 0}
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader>
                <CardTitle>Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                {badgesLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center space-x-3">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div>
                          <Skeleton className="h-4 w-24 mb-1" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : userBadges && userBadges.length > 0 ? (
                  <div className="space-y-4">
                    {userBadges?.map((userBadge: UserBadge) => (
                      <div key={userBadge.id} className="flex items-center space-x-3">
                        <div className="h-12 w-12 bg-gradient-to-br from-campus-accent-500 to-campus-accent-600 rounded-full flex items-center justify-center">
                          <Trophy className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{userBadge.badge.name}</h3>
                          <p className="text-sm text-gray-500">{userBadge.badge.description}</p>
                          <p className="text-xs text-gray-400">
                            Earned {userBadge.earnedAt ? new Date(userBadge.earnedAt).toLocaleDateString() : 'Unknown date'}
                          </p>
                        </div>
                      </div>
                    ))}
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

            {/* User Projects */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>My Projects</CardTitle>
                <Button variant="outline" size="sm" asChild>
                  <a href="/projects">View All</a>
                </Button>
              </CardHeader>
              <CardContent>
                {projectsLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="flex items-start space-x-3">
                        <Skeleton className="h-16 w-16 rounded" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : userProjects && userProjects.length > 0 ? (
                  <div className="space-y-4">
                    {userProjects?.slice(0, 2).map((project: UserProject) => (
                      <div key={project.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                        <div className="h-16 w-16 bg-campus-primary-100 rounded flex items-center justify-center">
                          <Code className="h-8 w-8 text-campus-primary-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">
                            <a href={`/projects/${project.id}`} className="hover:underline">
                              {project.title}
                            </a>
                          </h3>
                          <p className="text-sm text-gray-500 line-clamp-2">{project.description}</p>
                          {project.technologies && project.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {project.technologies.slice(0, 3).map((tech: string, i: number) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {tech}
                                </Badge>
                              ))}
                              {project.technologies.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{project.technologies.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {userProjects.length > 3 && (
                      <div className="text-center pt-2">
                        <a href="/projects" className="text-sm text-campus-primary-600 hover:underline">
                          View all {userProjects.length} projects
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="font-medium text-gray-900 mb-2">No Projects Yet</h3>
                    <p className="text-sm text-gray-500 mb-4">Create your first project to showcase your skills!</p>
                    <Button asChild>
                      <a href="/projects">Create Project</a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
