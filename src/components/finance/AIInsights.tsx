import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, Loader2, Languages } from 'lucide-react';
import { toast } from 'sonner';
import { generateSavingsRecommendations } from '@/services/ai-service';
import type { FinancialSummary, Transaction } from '@/types';
import { Streamdown } from 'streamdown';

interface AIInsightsProps {
  summary: FinancialSummary;
  transactions: Transaction[];
}

const LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'Hindi (हिंदी)' },
  { value: 'Tamil', label: 'Tamil (தமிழ்)' },
  { value: 'Spanish', label: 'Spanish (Español)' },
  { value: 'French', label: 'French (Français)' },
  { value: 'German', label: 'German (Deutsch)' },
  { value: 'Chinese', label: 'Chinese (中文)' },
  { value: 'Japanese', label: 'Japanese (日本語)' },
  { value: 'Arabic', label: 'Arabic (العربية)' },
  { value: 'Portuguese', label: 'Portuguese (Português)' },
  { value: 'Russian', label: 'Russian (Русский)' },
];

export function AIInsights({ summary, transactions }: AIInsightsProps) {
  const [recommendations, setRecommendations] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');

  const handleGenerateRecommendations = async () => {
    if (transactions.length === 0) {
      toast.error('Add some transactions first to get personalized recommendations');
      return;
    }

    setIsLoading(true);
    try {
      const result = await generateSavingsRecommendations(summary, transactions, selectedLanguage);
      setRecommendations(result);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      toast.error('Failed to generate recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI-Powered Savings Recommendations
        </CardTitle>
        <CardDescription>
          Get personalized insights based on your spending patterns
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-center gap-2">
          <Languages className="h-4 w-4 text-muted-foreground" />
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!recommendations && !isLoading && (
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Click the button below to get AI-powered recommendations to improve your financial health
            </p>
            <Button onClick={handleGenerateRecommendations} disabled={isLoading}>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Recommendations
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Analyzing your financial data...</p>
          </div>
        )}

        {recommendations && !isLoading && (
          <div className="space-y-4">
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <Streamdown>{recommendations}</Streamdown>
            </div>
            <Button
              variant="outline"
              onClick={handleGenerateRecommendations}
              className="w-full"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Regenerate Recommendations
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
