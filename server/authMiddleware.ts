import { createClient } from "@supabase/supabase-js";
import { RequestHandler } from "express";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL or Anon Key not provided in environment variables.");
}

export const supabaseServiceRole = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("Auth: No Bearer token.");
      return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(" ")[1];
    
    const { data, error } = await supabaseServiceRole.auth.getUser(token);

    if (error || !data?.user) {
      console.log("Auth: Token verification failed.", error?.message);
      return res.status(401).json({ message: `Unauthorized: ${error?.message || "Invalid token"}` });
    }

    req.user = { claims: { sub: data.user.id } };
    console.log("Auth: User authenticated:", data.user.id);
    next();
  } catch (err) {
    console.error("Authentication error:", err);
    res.status(500).json({ message: "Internal Server Error during authentication" });
  }
};
