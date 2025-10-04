'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { 
  Bot, 
  Plus, 
  Globe, 
  Copy, 
  Settings, 
  BarChart3, 
  LogOut,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { createSupabaseClient } from '@/lib/supabase';
import { Chatbot, User } from '@/types/database';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [chatbots, setChatbots] = useState<Chatbot[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newChatbot, setNewChatbot] = useState({
    name: '',
    website_url: '',
    welcome_message: 'Hello! How can I help you today?',
    theme_color: '#3B82F6'
  });
  const [creating, setCreating] = useState(false);
  const router = useRouter();
  const supabase = createSupabaseClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth/signin');
        return;
      }
      setUser(user as any);
      loadChatbots(user.id);
    };

    getUser();
  }, [router, supabase]);

  const loadChatbots = async (userId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from('chatbots')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setChatbots(data);
    }
    setLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const createChatbot = async () => {
    if (!user) return;
    
    setCreating(true);
    try {
      console.log('Creating chatbot for user:', user.id);
      
      // Create chatbot using API route that handles user creation
      const response = await fetch('/api/chatbots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newChatbot.name,
          website_url: newChatbot.website_url,
          welcome_message: newChatbot.welcome_message,
          theme_color: newChatbot.theme_color,
          user_id: user.id // Pass user ID explicitly
        })
      });

      const result = await response.json();

      if (!response.ok) {
        console.error('Chatbot creation failed:', result);
        alert('Error creating chatbot: ' + result.error);
        return;
      }

      console.log('Chatbot created successfully:', result);
      const data = result.chatbot;

      // Start crawling
      const crawlResponse = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatbotId: data.id,
          websiteUrl: newChatbot.website_url,
          userId: user.id
        }),
      });

      if (!crawlResponse.ok) {
        alert('Error starting crawl');
        return;
      }

      // Reset form and close modal
      setNewChatbot({
        name: '',
        website_url: '',
        welcome_message: 'Hello! How can I help you today?',
        theme_color: '#3B82F6'
      });
      setShowCreateModal(false);
      
      // Reload chatbots
      loadChatbots(user.id);
    } catch (error) {
      console.error('Error creating chatbot:', error);
      alert('Error creating chatbot');
    } finally {
      setCreating(false);
    }
  };

  const copyEmbedCode = (embedScript: string) => {
    navigator.clipboard.writeText(embedScript);
    alert('Embed code copied to clipboard!');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'in_progress':
        return <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Bot className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold">WebBotify</span>
          </Link>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              Welcome, {(user as any)?.user_metadata?.full_name || user?.email}
            </span>
            <Button variant="ghost" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Header with Create Button */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your Chatbots</h1>
            <p className="text-gray-600">
              Manage and monitor your AI-powered chatbots
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Chatbot
          </Button>
        </div>

        {/* Chatbots Grid */}
        {chatbots.length === 0 ? (
          <div className="text-center py-12">
            <Bot className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No chatbots yet
            </h3>
            <p className="text-gray-600 mb-4">
              Create your first chatbot to get started
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Chatbot
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {chatbots.map((chatbot) => (
              <div key={chatbot.id} className="bg-white rounded-lg border shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {chatbot.name}
                    </h3>
                    <p className="text-sm text-gray-600 flex items-center mt-1">
                      <Globe className="h-4 w-4 mr-1" />
                      {new URL(chatbot.website_url).hostname}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(chatbot.crawl_status)}
                    <span className="text-sm text-gray-600 capitalize">
                      {chatbot.crawl_status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                {chatbot.crawl_status === 'in_progress' && (
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Crawling progress</span>
                      <span>{chatbot.crawl_progress}%</span>
                    </div>
                    <Progress value={chatbot.crawl_progress} className="w-full" />
                    <p className="text-xs text-gray-500 mt-1">
                      {chatbot.crawled_pages} of {chatbot.total_pages} pages
                    </p>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <span className="text-gray-600">Pages Crawled</span>
                    <p className="font-semibold">{chatbot.crawled_pages}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Status</span>
                    <p className="font-semibold capitalize">
                      {chatbot.is_trained ? 'Trained' : 'Training'}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  {chatbot.is_trained && chatbot.embed_script && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyEmbedCode(chatbot.embed_script)}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy Code
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-1" />
                    Settings
                  </Button>
                  <Button variant="outline" size="sm">
                    <BarChart3 className="h-4 w-4 mr-1" />
                    Analytics
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Chatbot Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create New Chatbot</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Chatbot Name</Label>
                <Input
                  id="name"
                  value={newChatbot.name}
                  onChange={(e) => setNewChatbot({ ...newChatbot, name: e.target.value })}
                  placeholder="My Website Assistant"
                />
              </div>

              <div>
                <Label htmlFor="website_url">Website URL</Label>
                <Input
                  id="website_url"
                  type="url"
                  value={newChatbot.website_url}
                  onChange={(e) => setNewChatbot({ ...newChatbot, website_url: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <Label htmlFor="welcome_message">Welcome Message</Label>
                <Input
                  id="welcome_message"
                  value={newChatbot.welcome_message}
                  onChange={(e) => setNewChatbot({ ...newChatbot, welcome_message: e.target.value })}
                  placeholder="Hello! How can I help you today?"
                />
              </div>

              <div>
                <Label htmlFor="theme_color">Theme Color</Label>
                <Input
                  id="theme_color"
                  type="color"
                  value={newChatbot.theme_color}
                  onChange={(e) => setNewChatbot({ ...newChatbot, theme_color: e.target.value })}
                />
              </div>
            </div>

            <div className="flex space-x-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button
                onClick={createChatbot}
                disabled={creating || !newChatbot.name || !newChatbot.website_url}
              >
                {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Create Chatbot
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}