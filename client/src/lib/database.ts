import { supabase } from './supabase';
import type { User, Project, StudyGroup } from '@/types';

// User operations
export const userApi = {
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateProfile(userId: string, updates: Partial<User>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async searchUsers(query: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .or(`firstName.ilike.%${query}%,lastName.ilike.%${query}%,major.ilike.%${query}%,college.ilike.%${query}%`)
      .limit(20);
    
    if (error) throw error;
    return data;
  }
};

// Project operations
export const projectApi = {
  async getProjects() {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        owner:users(firstName, lastName, profileImageUrl),
        members:project_members(user:users(firstName, lastName, profileImageUrl))
      `)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getProject(id: string) {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        owner:users(firstName, lastName, profileImageUrl),
        members:project_members(user:users(firstName, lastName, profileImageUrl)),
        comments:project_comments(user:users(firstName, lastName, profileImageUrl))
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) {
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateProject(id: string, updates: Partial<Project>) {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// Study Group operations
export const studyGroupApi = {
  async getStudyGroups() {
    const { data, error } = await supabase
      .from('study_groups')
      .select(`
        *,
        owner:users(firstName, lastName, profileImageUrl),
        members:study_group_members(user:users(firstName, lastName, profileImageUrl))
      `)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async createStudyGroup(group: Omit<StudyGroup, 'id' | 'createdAt' | 'updatedAt'>) {
    const { data, error } = await supabase
      .from('study_groups')
      .insert(group)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async joinStudyGroup(groupId: string, userId: string) {
    const { data, error } = await supabase
      .from('study_group_members')
      .insert({
        groupId,
        userId,
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// Message operations
export const messageApi = {
  async getMessages(userId: string, otherUserId: string) {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:users(firstName, lastName, profileImageUrl),
        receiver:users(firstName, lastName, profileImageUrl)
      `)
      .or(`and(senderId.eq.${userId},receiverId.eq.${otherUserId}),and(senderId.eq.${otherUserId},receiverId.eq.${userId})`)
      .order('createdAt', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  async sendMessage(message: { senderId: string; receiverId: string; content: string }) {
    const { data, error } = await supabase
      .from('messages')
      .insert(message)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};
