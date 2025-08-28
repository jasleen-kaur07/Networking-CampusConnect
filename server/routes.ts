import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./authMiddleware"; // Import the new isAuthenticated middleware
import { insertProjectSchema, insertStudyGroupSchema, insertMessageSchema, insertProjectCommentSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

// Dummy isAuthenticated middleware for local development
// const isAuthenticated = (req: any, res: any, next: any) => {
//   req.user = { claims: { sub: "local-dev-user" } }; // Assign a dummy user ID
//   next();
// };

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  // No explicit setup needed here, as middleware is used per route

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/auth/sync-user', isAuthenticated, async (req: any, res) => {
    try {
      const { id, email, firstName, lastName, profileImageUrl } = req.body;
      const userData = {
        id,
        email,
        firstName,
        lastName,
        profileImageUrl,
      };
      // Validate and upsert user data
      const parsedUserData = insertUserSchema.parse(userData);
      const user = await storage.upsertUser(parsedUserData);
      res.status(200).json(user);
    } catch (error) {
      console.error("Error syncing user:", error);
      res.status(500).json({ message: "Failed to sync user" });
    }
  });

  // User routes
  app.put('/api/users/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("PUT /api/users/profile - Incoming request body:", req.body);
      console.log("PUT /api/users/profile - req.user:", req.user);
      const updateSchema = z.object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        college: z.string().optional(),
        year: z.string().optional(),
        major: z.string().optional(),
        bio: z.string().optional(),
        skills: z.array(z.string()).optional(),
        location: z.string().optional(),
        profileImageUrl: z.string().optional(),
        interests: z.array(z.string()).optional(),
        experience: z.string().optional(),
      });
      
      const updates = updateSchema.parse(req.body);
      console.log("PUT /api/users/profile - Parsed updates:", updates);
      const user = await storage.updateUserProfile(userId, updates);
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get('/api/users/search', isAuthenticated, async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.json([]);
      }
      const users = await storage.searchUsers(query);
      res.json(users);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  app.get('/api/users/:id/stats', isAuthenticated, async (req, res) => {
    try {
      const userId = req.params.id;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.get('/api/users/:id/projects', isAuthenticated, async (req, res) => {
    try {
      const userId = req.params.id;
      const projects = await storage.getUserProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching user projects:", error);
      res.status(500).json({ message: "Failed to fetch user projects" });
    }
  });

  // Project routes
  app.get('/api/projects', isAuthenticated, async (req, res) => {
    try {
      const featured = req.query.featured === 'true';
      const limit = parseInt(req.query.limit as string) || 10;
      const projects = await storage.getProjects(limit, featured);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get('/api/projects/:id', isAuthenticated, async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectData = insertProjectSchema.parse({ ...req.body, ownerId: userId });
      const project = await storage.createProject(projectData);
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.put('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const project = await storage.getProject(req.params.id);
      
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const updateSchema = insertProjectSchema.partial();
      const updates = updateSchema.parse(req.body);
      const updatedProject = await storage.updateProject(req.params.id, updates);
      res.json(updatedProject);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const project = await storage.getProject(req.params.id);
      
      if (!project || project.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteProject(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  app.post('/api/projects/:id/like', isAuthenticated, async (req, res) => {
    try {
      await storage.likeProject(req.params.id);
      res.status(200).json({ message: "Project liked" });
    } catch (error) {
      console.error("Error liking project:", error);
      res.status(500).json({ message: "Failed to like project" });
    }
  });

  app.get('/api/projects/search', isAuthenticated, async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.json([]);
      }
      const projects = await storage.searchProjects(query);
      res.json(projects);
    } catch (error) {
      console.error("Error searching projects:", error);
      res.status(500).json({ message: "Failed to search projects" });
    }
  });

  app.get('/api/projects/:id/members', isAuthenticated, async (req, res) => {
    try {
      const members = await storage.getProjectMembers(req.params.id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching project members:", error);
      res.status(500).json({ message: "Failed to fetch project members" });
    }
  });

  app.get('/api/projects/:id/comments', isAuthenticated, async (req, res) => {
    try {
      const comments = await storage.getProjectComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching project comments:", error);
      res.status(500).json({ message: "Failed to fetch project comments" });
    }
  });

  app.post('/api/projects/:id/comments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const commentData = insertProjectCommentSchema.parse({
        ...req.body,
        projectId: req.params.id,
        userId,
      });
      const comment = await storage.addProjectComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error adding project comment:", error);
      res.status(500).json({ message: "Failed to add project comment" });
    }
  });

  // Study Group routes
  app.get('/api/study-groups', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const groups = await storage.getStudyGroups(limit);
      res.json(groups);
    } catch (error) {
      console.error("Error fetching study groups:", error);
      res.status(500).json({ message: "Failed to fetch study groups" });
    }
  });

  app.get('/api/study-groups/:id', isAuthenticated, async (req, res) => {
    try {
      const group = await storage.getStudyGroup(req.params.id);
      if (!group) {
        return res.status(404).json({ message: "Study group not found" });
      }
      res.json(group);
    } catch (error) {
      console.error("Error fetching study group:", error);
      res.status(500).json({ message: "Failed to fetch study group" });
    }
  });

  app.post('/api/study-groups', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const groupData = insertStudyGroupSchema.parse({ ...req.body, ownerId: userId });
      const group = await storage.createStudyGroup(groupData);
      res.status(201).json(group);
    } catch (error) {
      console.error("Error creating study group:", error);
      res.status(500).json({ message: "Failed to create study group" });
    }
  });

  app.post('/api/study-groups/:id/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.joinStudyGroup(req.params.id, userId);
      res.status(200).json({ message: "Joined study group" });
    } catch (error) {
      console.error("Error joining study group:", error);
      res.status(500).json({ message: "Failed to join study group" });
    }
  });

  app.post('/api/study-groups/:id/leave', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.leaveStudyGroup(req.params.id, userId);
      res.status(200).json({ message: "Left study group" });
    } catch (error) {
      console.error("Error leaving study group:", error);
      res.status(500).json({ message: "Failed to leave study group" });
    }
  });

  app.get('/api/study-groups/:id/members', isAuthenticated, async (req, res) => {
    try {
      const members = await storage.getStudyGroupMembers(req.params.id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching study group members:", error);
      res.status(500).json({ message: "Failed to fetch study group members" });
    }
  });

  // Badge routes
  app.get('/api/users/:id/badges', isAuthenticated, async (req, res) => {
    try {
      const badges = await storage.getUserBadges(req.params.id);
      res.json(badges);
    } catch (error) {
      console.error("Error fetching user badges:", error);
      res.status(500).json({ message: "Failed to fetch user badges" });
    }
  });

  // Message routes
  app.get('/api/messages/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const otherUserId = req.params.userId;
      const messages = await storage.getMessages(currentUserId, otherUserId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const senderId = req.user.claims.sub;
      const messageData = insertMessageSchema.parse({ ...req.body, senderId });
      const message = await storage.sendMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getRecentConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
