import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { apiRequest } from "@/lib/queryClient";
import type { User as AppUser } from "@shared/schema";

export function useAuth() {
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setLoading(false);
      if (session?.user) {
        queryClient.invalidateQueries({ queryKey: ["user"] }); // Trigger user data fetch
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(false);
        
        // Invalidate queries when auth state changes
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
          queryClient.invalidateQueries({ queryKey: ["user"] }); // Invalidate the full user profile query
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [queryClient]);

  // Fetch full user data from our backend
  const { data: user, isLoading: userQueryLoading } = useQuery<AppUser | null>({
    queryKey: ["user"],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return null;
      }
      try {
        const response = await apiRequest("GET", "/api/auth/user");
        return response.json();
      } catch (error) {
        console.error("Error fetching user from backend:", error);
        return null;
      }
    },
    enabled: !loading, // Only run this query once initial session loading is done
    staleTime: 5 * 60 * 1000, // Data considered fresh for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on window focus automatically
    retry: 1,
    onError: (error) => {
      console.error("Error fetching user profile:", error);
    },
  });

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    
    // Sync user data with local database
    if (data.user) {
      try {
        await apiRequest("POST", "/api/auth/sync-user", {
          id: data.user.id,
          email: data.user.email,
          firstName: data.user.user_metadata?.first_name || data.user.email?.split('@')[0],
          lastName: data.user.user_metadata?.last_name || '',
          profileImageUrl: data.user.user_metadata?.profile_image_url || null,
        });
      } catch (syncError) {
        console.error('Error syncing user data:', syncError);
      }
    }
    
    return data;
  };

  const signUp = async (email: string, password: string, userData: any) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
      },
    });
    if (error) throw error;
    
    if (data.user) {
      try {
        await apiRequest('POST', '/api/auth/sync-user', {
          id: data.user.id,
          email: data.user.email,
          firstName: userData?.firstName || data.user.email?.split('@')[0],
          lastName: userData?.lastName || '',
          profileImageUrl: userData?.profileImageUrl || null,
        });
      } catch (syncError) {
        console.error('Error syncing user data after sign up:', syncError);
      }
    }
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  };

  return {
    user: user,
    isLoading: loading || userQueryLoading, // Combine initial loading with user query loading
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    resetPassword,
  };
}
