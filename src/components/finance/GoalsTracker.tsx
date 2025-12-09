import { useEffect, useState } from 'react';
import { Target, Trophy, Trash2, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { goalApi, rewardApi } from '@/db/api';
import { formatCurrency, formatDate } from '@/lib/financial-utils';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Goal, GoalFormData } from '@/types';

const goalSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  target_amount: z.number().min(1, 'Target amount must be greater than 0'),
  deadline: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
});

const GOAL_CATEGORIES = [
  { value: 'savings', label: 'Savings' },
  { value: 'debt_reduction', label: 'Debt Reduction' },
  { value: 'investment', label: 'Investment' },
  { value: 'emergency_fund', label: 'Emergency Fund' },
  { value: 'purchase', label: 'Major Purchase' },
  { value: 'other', label: 'Other' },
];

const REWARD_ICONS = ['🏆', '🎉', '⭐', '💎', '🎯', '🌟', '🏅', '👑'];

export function GoalsTracker() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof goalSchema>>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      title: '',
      target_amount: 0,
      deadline: '',
      category: '',
    },
  });

  const loadGoals = async () => {
    try {
      const data = await goalApi.getAll();
      setGoals(data);
    } catch (error) {
      console.error('Error loading goals:', error);
      toast.error('Failed to load goals');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const onSubmit = async (data: z.infer<typeof goalSchema>) => {
    try {
      const goalData: GoalFormData = {
        title: data.title,
        target_amount: data.target_amount,
        deadline: data.deadline,
        category: data.category,
      };
      await goalApi.create(goalData);
      toast.success('Goal created successfully');
      form.reset();
      setIsDialogOpen(false);
      loadGoals();
    } catch (error) {
      console.error('Error creating goal:', error);
      toast.error('Failed to create goal');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await goalApi.delete(id);
      toast.success('Goal deleted');
      loadGoals();
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast.error('Failed to delete goal');
    }
  };

  const checkAndAwardReward = async (goal: Goal) => {
    if (goal.status === 'completed') {
      const randomIcon = REWARD_ICONS[Math.floor(Math.random() * REWARD_ICONS.length)];
      await rewardApi.create({
        goal_id: goal.id,
        title: `Completed: ${goal.title}`,
        description: `Congratulations! You've achieved your goal of ${formatCurrency(Number(goal.target_amount))}`,
        icon: randomIcon,
      });
      toast.success(`🎉 Reward earned! ${randomIcon}`, {
        description: `You completed your goal: ${goal.title}`,
      });
    }
  };

  const getProgressPercentage = (current: number, target: number): number => {
    return Math.min((current / target) * 100, 100);
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'completed':
        return 'bg-success text-success-foreground';
      case 'active':
        return 'bg-primary text-primary-foreground';
      case 'failed':
        return 'bg-destructive text-destructive-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Financial Goals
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
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Financial Goals
            </CardTitle>
            <CardDescription>Track your progress towards financial goals</CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Goal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Goal</DialogTitle>
                <DialogDescription>Set a financial goal to track your progress</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Goal Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Save for vacation" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="target_amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Amount (₹)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="50000"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {GOAL_CATEGORIES.map((cat) => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deadline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deadline (Optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    Create Goal
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {goals.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No goals yet. Create your first financial goal to get started!
          </p>
        ) : (
          goals.map((goal) => {
            const progress = getProgressPercentage(Number(goal.current_amount), Number(goal.target_amount));
            const isCompleted = goal.status === 'completed';

            return (
              <div
                key={goal.id}
                className="p-4 border rounded-lg space-y-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{goal.title}</h4>
                      <Badge className={getStatusColor(goal.status)} variant="secondary">
                        {goal.status}
                      </Badge>
                      {isCompleted && <Trophy className="h-4 w-4 text-warning" />}
                    </div>
                    <p className="text-sm text-muted-foreground capitalize">{goal.category.replace('_', ' ')}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(goal.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {formatCurrency(Number(goal.current_amount))} / {formatCurrency(Number(goal.target_amount))}
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{progress.toFixed(1)}% complete</span>
                    {goal.deadline && <span>Due: {formatDate(goal.deadline)}</span>}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
