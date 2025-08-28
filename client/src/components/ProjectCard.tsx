import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, ExternalLink, Github } from "lucide-react";
import type { Project } from "@shared/schema";

interface ProjectCardProps {
  project: Project;
  onLike?: (projectId: string) => void;
}

export function ProjectCard({ project, onLike }: ProjectCardProps) {
  const handleLike = () => {
    if (onLike) {
      onLike(project.id);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow duration-200">
      {project.imageUrl && (
        <img
          src={project.imageUrl}
          alt={project.title}
          className="w-full h-48 object-cover"
        />
      )}
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
            {project.title}
          </h3>
          {project.category && (
            <Badge variant="secondary" className="ml-2 flex-shrink-0">
              {project.category}
            </Badge>
          )}
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {project.description}
        </p>

        {/* Technologies */}
        {project.technologies && project.technologies.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {project.technologies.slice(0, 3).map((tech) => (
              <Badge key={tech} variant="outline" className="text-xs">
                {tech}
              </Badge>
            ))}
            {project.technologies.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{project.technologies.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Project Owner */}
        {project.owner && (
          <div className="flex items-center mt-4 mb-4">
            <Avatar className="h-8 w-8">
              <AvatarImage src={project.owner.profileImageUrl || ""} />
              <AvatarFallback className="text-sm">
                {project.owner.firstName?.[0]}{project.owner.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <span className="ml-2 text-sm font-medium text-gray-800">
              {project.owner.firstName} {project.owner.lastName}
            </span>
          </div>
        )}
       
        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <button
              onClick={handleLike}
              className="flex items-center hover:text-red-500 transition-colors"
            >
              <Heart className="h-4 w-4 mr-1" />
              <span>{project.likes || 0}</span>
            </button>
            <span className="flex items-center">
              <MessageCircle className="h-4 w-4 mr-1" />
              <span>0</span> {/* TODO: Implement comments count */}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {project.githubUrl && (
              <Button variant="ghost" size="sm" asChild>
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" />
                </a>
              </Button>
            )}
            {project.liveUrl && (
              <Button variant="ghost" size="sm" asChild>
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            )}
            <Link href={`/projects/${project.id}`}>
              <Button variant="outline" size="sm">
                View Project
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
