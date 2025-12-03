import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';

interface DateRangeFilterProps {
  selectedPeriod: 'week' | 'month' | 'year' | 'all';
  onPeriodChange: (period: 'week' | 'month' | 'year' | 'all') => void;
}

export function DateRangeFilter({ selectedPeriod, onPeriodChange }: DateRangeFilterProps) {
  const periods = [
    { value: 'week' as const, label: 'Last Week' },
    { value: 'month' as const, label: 'Last Month' },
    { value: 'year' as const, label: 'Last Year' },
    { value: 'all' as const, label: 'All Time' },
  ];

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 flex-wrap">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium mr-2">Time Period:</span>
          {periods.map((period) => (
            <Button
              key={period.value}
              variant={selectedPeriod === period.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => onPeriodChange(period.value)}
            >
              {period.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
