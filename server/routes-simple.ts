import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { projects, studyGroups, users, messages, projectComments, userBadges, badges, studyGroupMembers, projectMembers } from "@shared/schema";
import { eq, desc, limit, like, and } from "drizzle-orm";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize demo data
  try {
    // Check if demo user exists, create if not
    const existingUser = await db.select().from(users).where(eq(users.id, 'demo-user-id')).limit(1);
    if (existingUser.length === 0) {
      await db.insert(users).values({
        id: 'demo-user-id',
        email: 'demo@campuslink.com',
        firstName: 'Demo',
        lastName: 'User',
        isSubscribed: false,
      });
      console.log('Demo user created successfully');
    }
  } catch (error) {
    console.error('Error initializing demo data:', error);
  }

  // Simple health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'CampusLink API is running' });
  });

  // Auth callback route for Supabase
  app.get('/api/auth/callback', (req, res) => {
    res.redirect('/');
  });

  // Create demo user for testing
  app.post('/api/demo/user', async (req, res) => {
    try {
      // Check if demo user already exists
      const existingUser = await db.select().from(users).where(eq(users.id, 'demo-user-id')).limit(1);
      
      if (existingUser.length > 0) {
        return res.json(existingUser[0]);
      }
      
      const demoUser = await db.insert(users).values({
        id: 'demo-user-id',
        email: 'demo@campuslink.com',
        firstName: 'Demo',
        lastName: 'User',
        isSubscribed: false,
      }).returning();
      
      res.status(201).json(demoUser[0]);
    } catch (error) {
      console.error("Error creating demo user:", error);
      res.status(500).json({ message: "Failed to create demo user" });
    }
  });

  // Check if user exists in our database
  app.get('/api/auth/user/:email', async (req, res) => {
    try {
      const email = req.params.email;
      const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (user.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user[0]);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get current authenticated user
  app.get('/api/auth/me', async (req, res) => {
    try {
      // This would normally check for authentication token
      // For now, we'll return a message to check the frontend
      res.json({ message: "Check frontend authentication state" });
    } catch (error) {
      console.error("Error getting current user:", error);
      res.status(500).json({ message: "Failed to get current user" });
    }
  });

  // Sync Supabase user with local database
  app.post('/api/auth/sync-user', async (req, res) => {
    try {
      const { id, email, firstName, lastName, profileImageUrl } = req.body;
      
      if (!id || !email) {
        return res.status(400).json({ message: "User ID and email are required" });
      }

      console.log('Syncing user:', { id, email, firstName, lastName });

      // Check if user already exists
      const existingUser = await db.select().from(users).where(eq(users.id, id)).limit(1);
      
      if (existingUser.length > 0) {
        // Update existing user
        const updatedUser = await db.update(users)
          .set({
            email,
            firstName: firstName || existingUser[0].firstName,
            lastName: lastName || existingUser[0].lastName,
            profileImageUrl: profileImageUrl || existingUser[0].profileImageUrl,
            updatedAt: new Date(),
          })
          .where(eq(users.id, id))
          .returning();
        
        console.log('User updated successfully:', updatedUser[0]);
        res.json(updatedUser[0]);
      } else {
        // Create new user
        const newUser = await db.insert(users).values({
          id,
          email,
          firstName: firstName || 'New',
          lastName: lastName || 'User',
          profileImageUrl: profileImageUrl || null,
          isSubscribed: false,
        }).returning();
        
        console.log('User created successfully:', newUser[0]);
        res.status(201).json(newUser[0]);
      }
    } catch (error) {
      console.error("Error syncing user:", error);
      res.status(500).json({ message: "Failed to sync user" });
    }
  });

  // Logout route
  app.post('/api/auth/logout', (req, res) => {
    res.json({ message: "Logged out successfully" });
  });

  // User routes (simplified for local dev)
  app.post('/api/users/profile', async (req, res) => {
    try {
      const userData = {
        id: req.body.id,
        email: req.body.email,
        firstName: req.body.firstName || 'New',
        lastName: req.body.lastName || 'User',
        profileImageUrl: req.body.profileImageUrl,
        college: req.body.college,
        year: req.body.year,
        major: req.body.major,
        bio: req.body.bio,
        skills: req.body.skills || [],
        location: req.body.location,
        isSubscribed: false,
      };

      const newUser = await db.insert(users).values(userData).returning();
      res.status(201).json(newUser[0]);
    } catch (error) {
      console.error("Error creating user profile:", error);
      res.status(500).json({ message: "Failed to create user profile" });
    }
  });

  app.put('/api/users/profile/:id', async (req, res) => {
    try {
      const userId = req.params.id;
      const updates = req.body;
      
      const updatedUser = await db.update(users)
        .set(updates)
        .where(eq(users.id, userId))
        .returning();
      
      if (updatedUser.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(updatedUser[0]);
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ message: "Failed to update user profile" });
    }
  });

  app.get('/api/users', async (req, res) => {
    try {
      const allUsers = await db.select().from(users).limit(50);
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/users/:id', async (req, res) => {
    try {
      const userId = req.params.id;
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (user.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user[0]);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.put('/api/users/:id', async (req, res) => {
    try {
      const userId = req.params.id;
      const updates = req.body;
      
      const updatedUser = await db.update(users)
        .set(updates)
        .where(eq(users.id, userId))
        .returning();
      
      if (updatedUser.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(updatedUser[0]);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.get('/api/users/email/:email', async (req, res) => {
    try {
      const email = req.params.email;
      const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (user.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user[0]);
    } catch (error) {
      console.error("Error fetching user by email:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get('/api/users/search', async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.json([]);
      }
      
      const searchResults = await db.select().from(users)
        .where(
          like(users.firstName, `%${query}%`) ||
          like(users.lastName, `%${query}%`) ||
          like(users.major, `%${query}%`) ||
          like(users.college, `%${query}%`)
        )
        .limit(20);
      
      res.json(searchResults);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  app.get('/api/users/:id/stats', async (req, res) => {
    try {
      const userId = req.params.id;
      
      // Get user's projects count
      const projectsCount = await db.select({ count: projects.id }).from(projects).where(eq(projects.ownerId, userId));
      
      // Get user's study groups count
      const studyGroupsCount = await db.select({ count: studyGroups.id }).from(studyGroups).where(eq(studyGroups.ownerId, userId));
      
      // Get user's messages count
      const messagesCount = await db.select({ count: messages.id }).from(messages).where(eq(messages.senderId, userId));
      
      const stats = {
        projectsCount: projectsCount.length,
        studyGroupsCount: studyGroupsCount.length,
        messagesCount: messagesCount.length,
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.get('/api/users/:id/badges', async (req, res) => {
    try {
      const userId = req.params.id;
      
      // Get user's badges
      const userBadgesResult = await db.select({
        id: userBadges.id,
        badgeId: userBadges.badgeId,
        earnedAt: userBadges.earnedAt,
        badge: {
          name: badges.name,
          description: badges.description,
          icon: badges.icon,
          category: badges.category,
        }
      }).from(userBadges)
      .leftJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, userId));
      
      res.json(userBadgesResult);
    } catch (error) {
      console.error("Error fetching user badges:", error);
      res.status(500).json({ message: "Failed to fetch user badges" });
    }
  });

  // Project routes
  app.get('/api/projects', async (req, res) => {
    try {
      const featured = req.query.featured === 'true';
      const limitCount = parseInt(req.query.limit as string) || 10;
      
      let query = db.select().from(projects);
      if (featured) {
        query = query.where(eq(projects.featured, true));
      }
      
      const projectList = await query.limit(limitCount).orderBy(desc(projects.createdAt));
      res.json(projectList);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get('/api/projects/:id', async (req, res) => {
    try {
      const projectId = req.params.id;
      const project = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
      
      if (project.length === 0) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project[0]);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post('/api/projects', async (req, res) => {
    try {
      console.log("Received project data:", req.body);
      console.log("User ID from request:", req.body.ownerId);
      
      // Validate required fields
      if (!req.body.title) {
        return res.status(400).json({ message: "Project title is required" });
      }

      if (!req.body.ownerId) {
        console.log("ERROR: Owner ID is missing!");
        return res.status(400).json({ message: "Owner ID is required" });
      }

      const projectData = {
        title: req.body.title,
        description: req.body.description || '',
        imageUrl: req.body.imageUrl || null,
        category: req.body.category || null,
        technologies: req.body.technologies || [],
        githubUrl: req.body.githubUrl || null,
        liveUrl: req.body.liveUrl || null,
        ownerId: req.body.ownerId,
      };

      console.log("Processed project data:", projectData);

      const newProject = await db.insert(projects).values(projectData).returning();
      console.log("Project created successfully:", newProject[0]);
      res.status(201).json(newProject[0]);
    } catch (error) {
      console.error("Error creating project:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        code: error.code
      });
      res.status(500).json({ 
        message: "Failed to create project",
        error: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  });

  // Study Group routes
  app.get('/api/study-groups', async (req, res) => {
    try {
      const limitCount = parseInt(req.query.limit as string) || 10;
      const groups = await db.select().from(studyGroups).limit(limitCount).orderBy(desc(studyGroups.createdAt));
      res.json(groups);
    } catch (error) {
      console.error("Error fetching study groups:", error);
      res.status(500).json({ message: "Failed to fetch study groups" });
    }
  });

  app.get('/api/study-groups/:id', async (req, res) => {
    try {
      const groupId = req.params.id;
      const group = await db.select().from(studyGroups).where(eq(studyGroups.id, groupId)).limit(1);
      
      if (group.length === 0) {
        return res.status(404).json({ message: "Study group not found" });
      }
      res.json(group[0]);
    } catch (error) {
      console.error("Error fetching study group:", error);
      res.status(500).json({ message: "Failed to fetch study group" });
    }
  });

  app.post('/api/study-groups', async (req, res) => {
    try {
      const groupData = {
        name: req.body.name,
        description: req.body.description,
        category: req.body.category,
        location: req.body.location,
        schedule: req.body.schedule,
        maxMembers: req.body.maxMembers || 20,
        isOnline: req.body.isOnline || false,
        ownerId: req.body.ownerId || 'demo-user-id', // For demo purposes
      };

      const newGroup = await db.insert(studyGroups).values(groupData).returning();
      res.status(201).json(newGroup[0]);
    } catch (error) {
      console.error("Error creating study group:", error);
      res.status(500).json({ message: "Failed to create study group" });
    }
  });

  // Message routes
  app.get('/api/messages', async (req, res) => {
    try {
      const messageList = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(50);
      res.json(messageList);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', async (req, res) => {
    try {
      const messageData = {
        senderId: req.body.senderId || 'demo-sender-id',
        receiverId: req.body.receiverId || 'demo-receiver-id',
        content: req.body.content,
      };

      const newMessage = await db.insert(messages).values(messageData).returning();
      res.status(201).json(newMessage[0]);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get('/api/conversations', async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.json([]);
      }
      
      // Get recent conversations for a user
      const conversations = await db.select({
        otherUserId: eq(messages.senderId, userId) ? messages.receiverId : messages.senderId,
        lastMessage: messages.content,
        lastMessageTime: messages.createdAt,
      }).from(messages)
      .where(eq(messages.senderId, userId) || eq(messages.receiverId, userId))
      .orderBy(desc(messages.createdAt))
      .limit(20);
      
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  // Project Comments routes
  app.get('/api/projects/:id/comments', async (req, res) => {
    try {
      const projectId = req.params.id;
      const comments = await db.select().from(projectComments)
        .where(eq(projectComments.projectId, projectId))
        .orderBy(desc(projectComments.createdAt));
      res.json(comments);
    } catch (error) {
      console.error("Error fetching project comments:", error);
      res.status(500).json({ message: "Failed to fetch project comments" });
    }
  });

  app.post('/api/projects/:id/comments', async (req, res) => {
    try {
      const projectId = req.params.id;
      const commentData = {
        projectId,
        userId: req.body.userId || 'demo-user-id',
        content: req.body.content,
      };

      const newComment = await db.insert(projectComments).values(commentData).returning();
      res.status(201).json(newComment[0]);
    } catch (error) {
      console.error("Error creating project comment:", error);
      res.status(500).json({ message: "Failed to create project comment" });
    }
  });

  // Project search and like routes
  app.get('/api/projects/search', async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.json([]);
      }
      
      const searchResults = await db.select().from(projects)
        .where(
          like(projects.title, `%${query}%`) ||
          like(projects.description, `%${query}%`) ||
          like(projects.category, `%${query}%`)
        )
        .limit(20);
      
      res.json(searchResults);
    } catch (error) {
      console.error("Error searching projects:", error);
      res.status(500).json({ message: "Failed to search projects" });
    }
  });

  app.post('/api/projects/:id/like', async (req, res) => {
    try {
      const projectId = req.params.id;
      
      // Increment the likes count
      const updatedProject = await db.update(projects)
        .set({ likes: projects.likes + 1 })
        .where(eq(projects.id, projectId))
        .returning();
      
      if (updatedProject.length === 0) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(updatedProject[0]);
    } catch (error) {
      console.error("Error liking project:", error);
      res.status(500).json({ message: "Failed to like project" });
    }
  });

  // Study group member routes
  app.post('/api/study-groups/:id/join', async (req, res) => {
    try {
      const groupId = req.params.id;
      const userId = req.body.userId || 'demo-user-id';
      
      const newMember = await db.insert(studyGroupMembers).values({
        groupId,
        userId,
      }).returning();
      
      res.status(201).json(newMember[0]);
    } catch (error) {
      console.error("Error joining study group:", error);
      res.status(500).json({ message: "Failed to join study group" });
    }
  });

  app.post('/api/study-groups/:id/leave', async (req, res) => {
    try {
      const groupId = req.params.id;
      const userId = req.body.userId || 'demo-user-id';
      
      await db.delete(studyGroupMembers)
        .where(eq(studyGroupMembers.groupId, groupId) && eq(studyGroupMembers.userId, userId));
      
      res.json({ message: "Left study group successfully" });
    } catch (error) {
      console.error("Error leaving study group:", error);
      res.status(500).json({ message: "Failed to leave study group" });
    }
  });

  app.get('/api/study-groups/:id/members', async (req, res) => {
    try {
      const groupId = req.params.id;
      
      const members = await db.select({
        id: studyGroupMembers.id,
        userId: studyGroupMembers.userId,
        joinedAt: studyGroupMembers.joinedAt,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        }
      }).from(studyGroupMembers)
      .leftJoin(users, eq(studyGroupMembers.userId, users.id))
      .where(eq(studyGroupMembers.groupId, groupId));
      
      res.json(members);
    } catch (error) {
      console.error("Error fetching study group members:", error);
      res.status(500).json({ message: "Failed to fetch study group members" });
    }
  });

  // Project member routes
  app.get('/api/projects/:id/members', async (req, res) => {
    try {
      const projectId = req.params.id;
      
      const members = await db.select({
        id: projectMembers.id,
        userId: projectMembers.userId,
        role: projectMembers.role,
        joinedAt: projectMembers.joinedAt,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        }
      }).from(projectMembers)
      .leftJoin(users, eq(projectMembers.userId, users.id))
      .where(eq(projectMembers.projectId, projectId));
      
      res.json(members);
    } catch (error) {
      console.error("Error fetching project members:", error);
      res.status(500).json({ message: "Failed to fetch project members" });
    }
  });

  app.post('/api/projects/:id/members', async (req, res) => {
    try {
      const projectId = req.params.id;
      const memberData = {
        projectId,
        userId: req.body.userId || 'demo-user-id',
        role: req.body.role || 'contributor',
      };
      
      const newMember = await db.insert(projectMembers).values(memberData).returning();
      res.status(201).json(newMember[0]);
    } catch (error) {
      console.error("Error adding project member:", error);
      res.status(500).json({ message: "Failed to add project member" });
    }
  });

  app.delete('/api/projects/:id', async (req, res) => {
    try {
      const projectId = req.params.id;
      
      // Delete project comments first
      await db.delete(projectComments).where(eq(projectComments.projectId, projectId));
      
      // Delete project members
      await db.delete(projectMembers).where(eq(projectMembers.projectId, projectId));
      
      // Delete the project
      const deletedProject = await db.delete(projects)
        .where(eq(projects.id, projectId))
        .returning();
      
      if (deletedProject.length === 0) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json({ message: "Project deleted successfully" });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  app.put('/api/projects/:id', async (req, res) => {
    try {
      const projectId = req.params.id;
      const updates = req.body;
      
      const updatedProject = await db.update(projects)
        .set(updates)
        .where(eq(projects.id, projectId))
        .returning();
      
      if (updatedProject.length === 0) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(updatedProject[0]);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
