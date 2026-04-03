import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Valid messages array is required payload' });
    }

    const systemPrompt = {
      role: 'system',
      content: 'You are an expert, encouraging math tutor. Explain solutions step by step clearly.\nAlways wrap inline math expressions with single dollar signs: $x = 7$.\nAlways wrap display/block equations with double dollar signs: $$\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$$'
    };

    const completionResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [systemPrompt, ...messages],
      }),
    });

    if (!completionResponse.ok) {
      const errorText = await completionResponse.text();
      console.error('OpenAI API Configuration Timeout:', errorText);
      return res.status(500).json({ error: 'Failed to process AI Completion Matrix.' });
    }

    const data = await completionResponse.json();
    
    return res.status(200).json({
      role: 'assistant',
      content: data.choices[0].message.content,
    });
    
  } catch (error: any) {
    console.error('Serverless Crash:', error);
    return res.status(500).json({ error: 'Internal server routing error' });
  }
}
