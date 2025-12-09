import type { Transaction, FinancialSummary } from '@/types';

const APP_ID = import.meta.env.VITE_APP_ID;
const API_URL = 'https://api-integrations.appmedo.com/app-7ze8yd5txvr5/api-rLob8RdzAOl9/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse';

interface AIMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export async function generateSavingsRecommendations(
  summary: FinancialSummary,
  transactions: Transaction[],
  language: string = 'English'
): Promise<string> {
  const prompt = buildPrompt(summary, transactions, language);

  const messages: AIMessage[] = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID,
      },
      body: JSON.stringify({
        contents: messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    let fullText = '';
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const jsonData = JSON.parse(line.slice(6));
            const text = jsonData.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              fullText += text;
            }
          } catch (e) {
            console.error('Error parsing SSE data:', e);
          }
        }
      }
    }

    return fullText || 'Unable to generate recommendations at this time.';
  } catch (error) {
    console.error('Error generating AI recommendations:', error);
    throw error;
  }
}

function buildPrompt(summary: FinancialSummary, transactions: Transaction[], language: string = 'English'): string {
  const recentTransactions = transactions.slice(0, 10);

  return `You are a financial advisor. Analyze the following financial data and provide personalized savings recommendations. All amounts are in Indian Rupees (INR).

IMPORTANT: Respond in ${language} language.

Financial Summary:
- Total Income: ₹${summary.totalIncome.toFixed(2)}
- Total Expenses: ₹${summary.totalExpenses.toFixed(2)}
- Net Balance: ₹${summary.netBalance.toFixed(2)}

Top Expense Categories:
${summary.expensesByCategory
  .slice(0, 5)
  .map(cat => `- ${cat.category}: ₹${cat.amount.toFixed(2)} (${cat.percentage.toFixed(1)}%)`)
  .join('\n')}

Recent Transactions:
${recentTransactions
  .map(t => `- ${t.date}: ${t.type === 'income' ? '+' : '-'}₹${Number(t.amount).toFixed(2)} (${t.category})`)
  .join('\n')}

Please provide (in ${language}):
1. A brief analysis of spending patterns (2-3 sentences)
2. 3-5 specific, actionable recommendations to improve savings
3. Estimated potential monthly savings if recommendations are followed

Keep the response concise, practical, and encouraging. Format the response in a clear, easy-to-read structure.`;
}
