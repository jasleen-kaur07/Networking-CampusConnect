import {
  users,
  projects,
  studyGroups,
  projectMembers,
  studyGroupMembers,
  badges,
  userBadges,
  messages,
  projectComments,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type StudyGroup,
  type InsertStudyGroup,
  type Message,
  type InsertMessage,
  type Badge,
  type UserBadge,
  type ProjectComment,
  type InsertProjectComment,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, count } from "drizzle-orm";
import { sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, updates: Partial<User>): Promise<User>;
  searchUsers(query: string): Promise<User[]>;

  // Project operations
  getProjects(limit?: number, featured?: boolean): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  getUserProjects(userId: string): Promise<Project[]>;
  likeProject(projectId: string): Promise<void>;
  searchProjects(query: string): Promise<Project[]>;

  // Study Group operations
  getStudyGroups(limit?: number): Promise<StudyGroup[]>;
  getStudyGroup(id: string): Promise<StudyGroup | undefined>;
  createStudyGroup(group: InsertStudyGroup): Promise<StudyGroup>;
  updateStudyGroup(id: string, updates: Partial<StudyGroup>): Promise<StudyGroup>;
  deleteStudyGroup(id: string): Promise<void>;
  getUserStudyGroups(userId: string): Promise<StudyGroup[]>;
  joinStudyGroup(groupId: string, userId: string): Promise<void>;
  leaveStudyGroup(groupId: string, userId: string): Promise<void>;
  getStudyGroupMembers(groupId: string): Promise<User[]>;

  // Project member operations
  addProjectMember(projectId: string, userId: string, role?: string): Promise<void>;
  removeProjectMember(projectId: string, userId: string): Promise<void>;
  getProjectMembers(projectId: string): Promise<User[]>;

  // Badge operations
  getUserBadges(userId: string): Promise<(UserBadge & { badge: Badge })[]>;
  awardBadge(userId: string, badgeId: string): Promise<void>;
  getAllBadges(): Promise<Badge[]>;

  // Message operations
  getMessages(userId1: string, userId2: string): Promise<Message[]>;
  sendMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(messageId: string): Promise<void>;
  getRecentConversations(userId: string): Promise<(Message & { sender: User; receiver: User })[]>;

  // Comment operations
  getProjectComments(projectId: string): Promise<(ProjectComment & { user: User })[]>;
  addProjectComment(comment: InsertProjectComment): Promise<ProjectComment>;

  // Stats
  getUserStats(userId: string): Promise<{
    projectCount: number;
    studyGroupCount: number;
    badgeCount: number;
    connectionCount: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, updates: Partial<User>): Promise<User> {
    console.log("updateUserProfile - User ID:", id, "Updates:", updates); // Added log
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    console.log("updateUserProfile - Database update result:", user); // Added log
    return user;
  }

  async searchUsers(query: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        or(
          ilike(users.firstName, `%${query}%`),
          ilike(users.lastName, `%${query}%`),
          ilike(users.college, `%${query}%`),
          ilike(users.major, `%${query}%`)
        )
      )
      .limit(20);
  }

  // Project operations
  async getProjects(limit = 10, featured = false): Promise<Project[]> {
    let query = db
      .select({
        id: projects.id,
        title: projects.title,
        description: projects.description,
        category: projects.category,
        imageUrl: projects.imageUrl,
        githubUrl: projects.githubUrl,
        liveUrl: projects.liveUrl,
        technologies: projects.technologies,
        likes: projects.likes,
        featured: projects.featured,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
        ownerId: projects.ownerId,
        owner: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(projects)
      .leftJoin(users, eq(projects.ownerId, users.id))
      .orderBy(desc(projects.createdAt));

    if (featured) {
      query = query.where(eq(projects.featured, true));
    }

    const result = await query.limit(limit);
    console.log("getProjects - Database query result:", result); // Added log
    return result;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  async getUserProjects(userId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.ownerId, userId))
      .orderBy(desc(projects.createdAt));
  }

  async likeProject(projectId: string): Promise<void> {
    await db
      .update(projects)
      .set({ likes: sql`${projects.likes} + 1` })
      .where(eq(projects.id, projectId));
  }

  async searchProjects(query: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(
        or(
          ilike(projects.title, `%${query}%`),
          ilike(projects.description, `%${query}%`),
          ilike(projects.category, `%${query}%`)
        )
      )
      .limit(20);
  }

  // Study Group operations
  async getStudyGroups(limit = 10): Promise<StudyGroup[]> {
    return await db
      .select()
      .from(studyGroups)
      .orderBy(desc(studyGroups.createdAt))
      .limit(limit);
  }

  async getStudyGroup(id: string): Promise<StudyGroup | undefined> {
    const [group] = await db.select().from(studyGroups).where(eq(studyGroups.id, id));
    return group;
  }

  async createStudyGroup(group: InsertStudyGroup): Promise<StudyGroup> {
    const [newGroup] = await db.insert(studyGroups).values(group).returning();
    return newGroup;
  }

  async updateStudyGroup(id: string, updates: Partial<StudyGroup>): Promise<StudyGroup> {
    const [group] = await db
      .update(studyGroups)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(studyGroups.id, id))
      .returning();
    return group;
  }

  async deleteStudyGroup(id: string): Promise<void> {
    await db.delete(studyGroups).where(eq(studyGroups.id, id));
  }

  async getUserStudyGroups(userId: string): Promise<StudyGroup[]> {
    return await db
      .select({
        id: studyGroups.id,
        name: studyGroups.name,
        description: studyGroups.description,
        category: studyGroups.category,
        location: studyGroups.location,
        schedule: studyGroups.schedule,
        maxMembers: studyGroups.maxMembers,
        isOnline: studyGroups.isOnline,
        ownerId: studyGroups.ownerId,
        createdAt: studyGroups.createdAt,
        updatedAt: studyGroups.updatedAt,
      })
      .from(studyGroups)
      .innerJoin(studyGroupMembers, eq(studyGroups.id, studyGroupMembers.groupId))
      .where(eq(studyGroupMembers.userId, userId));
  }

  async joinStudyGroup(groupId: string, userId: string): Promise<void> {
    await db.insert(studyGroupMembers).values({ groupId, userId });
  }

  async leaveStudyGroup(groupId: string, userId: string): Promise<void> {
    await db
      .delete(studyGroupMembers)
      .where(and(eq(studyGroupMembers.groupId, groupId), eq(studyGroupMembers.userId, userId)));
  }

  async getStudyGroupMembers(groupId: string): Promise<User[]> {
    return await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        college: users.college,
        year: users.year,
        major: users.major,
        bio: users.bio,
        skills: users.skills,
        location: users.location,
        isSubscribed: users.isSubscribed,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .innerJoin(studyGroupMembers, eq(users.id, studyGroupMembers.userId))
      .where(eq(studyGroupMembers.groupId, groupId));
  }

  // Project member operations
  async addProjectMember(projectId: string, userId: string, role = "contributor"): Promise<void> {
    await db.insert(projectMembers).values({ projectId, userId, role });
  }

  async removeProjectMember(projectId: string, userId: string): Promise<void> {
    await db
      .delete(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));
  }

  async getProjectMembers(projectId: string): Promise<User[]> {
    return await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        college: users.college,
        year: users.year,
        major: users.major,
        bio: users.bio,
        skills: users.skills,
        location: users.location,
        isSubscribed: users.isSubscribed,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .innerJoin(projectMembers, eq(users.id, projectMembers.userId))
      .where(eq(projectMembers.projectId, projectId));
  }

  // Badge operations
  async getUserBadges(userId: string): Promise<(UserBadge & { badge: Badge })[]> {
    return await db
      .select({
        id: userBadges.id,
        userId: userBadges.userId,
        badgeId: userBadges.badgeId,
        earnedAt: userBadges.earnedAt,
        badge: {
          id: badges.id,
          name: badges.name,
          description: badges.description,
          icon: badges.icon,
          category: badges.category,
          createdAt: badges.createdAt,
        },
      })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, userId))
      .orderBy(desc(userBadges.earnedAt));
  }

  async awardBadge(userId: string, badgeId: string): Promise<void> {
    await db.insert(userBadges).values({ userId, badgeId });
  }

  async getAllBadges(): Promise<Badge[]> {
    return await db.select().from(badges);
  }

  // Message operations
  async getMessages(userId1: string, userId2: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(desc(messages.createdAt));
  }

  async sendMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    await db.update(messages).set({ read: true }).where(eq(messages.id, messageId));
  }

  async getRecentConversations(userId: string): Promise<(Message & { sender: User; receiver: User })[]> {
    return await db
      .select({
        id: messages.id,
        senderId: messages.senderId,
        receiverId: messages.receiverId,
        content: messages.content,
        read: messages.read,
        createdAt: messages.createdAt,
        sender: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          college: users.college,
          year: users.year,
          major: users.major,
          bio: users.bio,
          skills: users.skills,
          location: users.location,
          isSubscribed: users.isSubscribed,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
        receiver: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          college: users.college,
          year: users.year,
          major: users.major,
          bio: users.bio,
          skills: users.skills,
          location: users.location,
          isSubscribed: users.isSubscribed,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
      })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)))
      .orderBy(desc(messages.createdAt))
      .limit(20);
  }

  // Comment operations
  async getProjectComments(projectId: string): Promise<(ProjectComment & { user: User })[]> {
    return await db
      .select({
        id: projectComments.id,
        projectId: projectComments.projectId,
        userId: projectComments.userId,
        content: projectComments.content,
        createdAt: projectComments.createdAt,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          college: users.college,
          year: users.year,
          major: users.major,
          bio: users.bio,
          skills: users.skills,
          location: users.location,
          isSubscribed: users.isSubscribed,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
      })
      .from(projectComments)
      .innerJoin(users, eq(projectComments.userId, users.id))
      .where(eq(projectComments.projectId, projectId))
      .orderBy(desc(projectComments.createdAt));
  }

  async addProjectComment(comment: InsertProjectComment): Promise<ProjectComment> {
    const [newComment] = await db.insert(projectComments).values(comment).returning();
    return newComment;
  }

  // Stats
  async getUserStats(userId: string): Promise<{
    projectCount: number;
    studyGroupCount: number;
    badgeCount: number;
    connectionCount: number;
  }> {
    const [projectCount] = await db
      .select({ count: count() })
      .from(projects)
      .where(eq(projects.ownerId, userId));

    const [studyGroupCount] = await db
      .select({ count: count() })
      .from(studyGroupMembers)
      .where(eq(studyGroupMembers.userId, userId));

    const [badgeCount] = await db
      .select({ count: count() })
      .from(userBadges)
      .where(eq(userBadges.userId, userId));

    return {
      projectCount: projectCount.count,
      studyGroupCount: studyGroupCount.count,
      badgeCount: badgeCount.count,
      connectionCount: 0, // Implement connection logic later
    };
  }
}

export const storage = new DatabaseStorage();
