import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function InterestsSetup() {
  const [interests, setInterests] = useState<any[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadInterests();
    loadUserInterests();
  }, []);

  const loadInterests = async () => {
    const { data } = await supabase
      .from('interests')
      .select('*')
      .order('category', { ascending: true });
    
    if (data) {
      setInterests(data);
    }
  };

  const loadUserInterests = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('user_interests')
      .select('interest_id')
      .eq('user_id', user.id);
    
    if (data) {
      setSelectedInterests(data.map(ui => ui.interest_id));
    }
  };

  const handleToggleInterest = (interestId: string) => {
    setSelectedInterests(prev =>
      prev.includes(interestId)
        ? prev.filter(id => id !== interestId)
        : [...prev, interestId]
    );
  };

  const handleSave = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Delete existing interests
    await supabase
      .from('user_interests')
      .delete()
      .eq('user_id', user.id);

    // Insert new interests
    if (selectedInterests.length > 0) {
      const { error } = await supabase
        .from('user_interests')
        .insert(
          selectedInterests.map(interestId => ({
            user_id: user.id,
            interest_id: interestId
          }))
        );

      if (error) {
        toast({
          title: "Error",
          description: "Failed to save interests",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Interests Saved",
          description: "Your interests have been updated",
        });
        navigate('/video-chat');
      }
    } else {
      navigate('/video-chat');
    }

    setLoading(false);
  };

  // Group interests by category
  const interestsByCategory = interests.reduce((acc, interest) => {
    if (!acc[interest.category]) {
      acc[interest.category] = [];
    }
    acc[interest.category].push(interest);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2">Select Your Interests</h1>
            <p className="text-muted-foreground">
              Choose topics you'd like to discuss. This helps match you with like-minded people.
            </p>
          </div>

          <div className="bg-card rounded-lg p-6 space-y-6">
            {Object.entries(interestsByCategory).map(([category, categoryInterests]) => (
              <div key={category}>
                <h3 className="font-semibold text-lg mb-3">{category}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {(categoryInterests as any[]).map(interest => (
                    <div key={interest.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={interest.id}
                        checked={selectedInterests.includes(interest.id)}
                        onCheckedChange={() => handleToggleInterest(interest.id)}
                      />
                      <Label
                        htmlFor={interest.id}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {interest.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-between">
            <Button
              variant="outline"
              onClick={() => navigate('/video-chat')}
            >
              Skip for Now
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save & Continue'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}