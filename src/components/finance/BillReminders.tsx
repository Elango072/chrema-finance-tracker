import { useEffect, useState } from 'react';
import { Bell, Calendar, AlertCircle, Check, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { billApi } from '@/db/api';
import { formatCurrency, formatDate } from '@/lib/financial-utils';
import { toast } from 'sonner';
import type { Bill } from '@/types';

export function BillReminders() {
  const [upcomingBills, setUpcomingBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadUpcomingBills = async () => {
    try {
      const bills = await billApi.getUpcoming(7);
      setUpcomingBills(bills);
    } catch (error) {
      console.error('Error loading upcoming bills:', error);
      toast.error('Failed to load bill reminders');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUpcomingBills();
  }, []);

  const handleMarkAsPaid = async (id: string) => {
    try {
      await billApi.markAsPaid(id);
      toast.success('Bill marked as paid');
      loadUpcomingBills();
    } catch (error) {
      console.error('Error marking bill as paid:', error);
      toast.error('Failed to mark bill as paid');
    }
  };

  const getDaysUntilDue = (dueDate: string): number => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getUrgencyColor = (days: number): string => {
    if (days <= 1) return 'text-destructive';
    if (days <= 3) return 'text-warning';
    return 'text-muted-foreground';
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Bill Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  if (upcomingBills.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Bill Reminders
          </CardTitle>
          <CardDescription>No upcoming bills in the next 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <Check className="h-4 w-4" />
            <AlertDescription>
              You're all caught up! No bills due soon.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Bill Reminders
        </CardTitle>
        <CardDescription>
          {upcomingBills.length} {upcomingBills.length === 1 ? 'bill' : 'bills'} due in the next 7 days
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {upcomingBills.map((bill) => {
          const daysUntil = getDaysUntilDue(bill.due_date);
          const urgencyColor = getUrgencyColor(daysUntil);

          return (
            <div
              key={bill.id}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium">{bill.name}</h4>
                  <Badge variant="outline" className="text-xs">
                    {bill.category}
                  </Badge>
                  {bill.recurring && (
                    <Badge variant="secondary" className="text-xs">
                      Recurring
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(bill.due_date)}
                  </span>
                  <span className={`flex items-center gap-1 font-medium ${urgencyColor}`}>
                    <AlertCircle className="h-3 w-3" />
                    {daysUntil === 0 && 'Due today'}
                    {daysUntil === 1 && 'Due tomorrow'}
                    {daysUntil > 1 && `Due in ${daysUntil} days`}
                    {daysUntil < 0 && `Overdue by ${Math.abs(daysUntil)} days`}
                  </span>
                </div>
                <p className="text-lg font-semibold text-primary">
                  {formatCurrency(Number(bill.amount))}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleMarkAsPaid(bill.id)}
                className="ml-4"
              >
                <Check className="h-4 w-4 mr-1" />
                Mark Paid
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
