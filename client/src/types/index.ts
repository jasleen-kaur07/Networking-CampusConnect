export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
  college?: string;
  year?: string;
  major?: string;
  bio?: string;
  skills?: string[];
  location?: string;
  isSubscribed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  category?: string;
  technologies?: string[];
  githubUrl?: string;
  liveUrl?: string;
  ownerId: string;
  likes: number;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  owner?: User;
  members?: ProjectMember[];
  comments?: ProjectComment[];
}

export interface StudyGroup {
  id: string;
  name: string;
  description?: string;
  category?: string;
  location?: string;
  schedule?: string;
  maxMembers: number;
  isOnline: boolean;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner?: User;
  members?: StudyGroupMember[];
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  joinedAt: string;
  user?: User;
}

export interface StudyGroupMember {
  id: string;
  groupId: string;
  userId: string;
  joinedAt: string;
  user?: User;
}

export interface Badge {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  category?: string;
  createdAt: string;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeId: string;
  earnedAt: string;
  badge?: Badge;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  read: boolean;
  createdAt: string;
  sender?: User;
  receiver?: User;
}

export interface ProjectComment {
  id: string;
  projectId: string;
  userId: string;
  content: string;
  createdAt: string;
  user?: User;
}
