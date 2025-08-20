import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Code, Trophy, MessageCircle } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-campus-primary-50 via-white to-campus-secondary-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0">
              <span className="text-2xl font-bold text-campus-primary-600">Campus Connect</span>
            </div>
            <Button onClick={() => window.location.href = "/api/login"}>
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Connect, Learn,{" "}
            <span className="text-campus-primary-600">Grow Together</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            The ultimate platform for college students to showcase projects, form study groups, 
            and build meaningful connections that last beyond graduation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-campus-primary-600 hover:bg-campus-primary-700 text-lg px-8 py-3"
              onClick={() => window.location.href = "/api/login"}
            >
              Get Started Free
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="text-lg px-8 py-3"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to succeed
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From project collaboration to study groups, we've got all the tools 
              to help you thrive in college and beyond.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-campus-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Code className="h-6 w-6 text-campus-primary-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Project Showcase</h3>
                <p className="text-gray-600">
                  Display your best work and collaborate with talented peers on exciting projects.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-campus-secondary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6 text-campus-secondary-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Study Groups</h3>
                <p className="text-gray-600">
                  Form study groups, share resources, and excel academically together.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-campus-accent-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Trophy className="h-6 w-6 text-campus-accent-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Achievements</h3>
                <p className="text-gray-600">
                  Earn badges and recognition for your contributions and accomplishments.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-6 w-6 text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Real-time Chat</h3>
                <p className="text-gray-600">
                  Connect instantly with classmates and collaborate in real-time.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-campus-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to transform your college experience?
          </h2>
          <p className="text-xl text-campus-primary-100 mb-8">
            Join thousands of students already using Campus Connect to build their future.
          </p>
          <Button
            size="lg"
            className="bg-white text-campus-primary-600 hover:bg-gray-50 text-lg px-8 py-3"
            onClick={() => window.location.href = "/api/login"}
          >
            Start Connecting Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-2xl font-bold">Campus Connect</span>
            <p className="mt-4 text-gray-400">
              Empowering the next generation of innovators and leaders.
            </p>
            <p className="mt-2 text-gray-500">
              © 2024 Campus Connect. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
