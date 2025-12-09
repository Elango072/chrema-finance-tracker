import { useEffect, useState } from 'react';
import { Trophy, Award } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { rewardApi } from '@/db/api';
import { formatDate } from '@/lib/financial-utils';
import { toast } from 'sonner';
import type { Reward } from '@/types';

export function RewardsDisplay() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRewards = async () => {
    try {
      const data = await rewardApi.getAll();
      setRewards(data);
    } catch (error) {
      console.error('Error loading rewards:', error);
      toast.error('Failed to load rewards');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRewards();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Achievements
        </CardTitle>
        <CardDescription>
          {rewards.length} {rewards.length === 1 ? 'reward' : 'rewards'} earned
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rewards.length === 0 ? (
          <div className="text-center py-8">
            <Award className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              Complete goals to earn rewards and achievements!
            </p>
          </div>
        ) : (
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
            {rewards.map((reward) => (
              <div
                key={reward.id}
                className="p-4 border rounded-lg bg-gradient-to-br from-warning/10 to-warning/5 hover:from-warning/20 hover:to-warning/10 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="text-4xl">{reward.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm mb-1 truncate">{reward.title}</h4>
                    {reward.description && (
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                        {reward.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Earned {formatDate(reward.earned_at)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
