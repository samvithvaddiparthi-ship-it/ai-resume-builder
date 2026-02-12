import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, section, personalInfo } = body;

    // Hugging Face Inference API requires an API key (free at huggingface.co/settings/tokens)
    const hfToken = process.env.HUGGING_FACE_HUB_TOKEN || process.env.HF_TOKEN;
    if (!hfToken || hfToken === 'hf_your-token-here') {
      return NextResponse.json(
        {
          error:
            'Hugging Face API key is not configured. Add HUGGING_FACE_HUB_TOKEN to your .env.local file. Get a free token at https://huggingface.co/settings/tokens',
        },
        { status: 503 }
      );
    }

    const HF_API_URL = 'https://router.huggingface.co/v1/chat/completions';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${hfToken}`,
    };

    // Build a comprehensive prompt based on section
    let systemPrompt = '';
    
    if (section === 'summary') {
      systemPrompt = `You are a professional resume writer. Create a compelling professional summary for a resume. Keep it 2-3 sentences, professional, and achievement-focused. Use strong action words.

User's information: ${personalInfo ? JSON.stringify(personalInfo) : 'Not provided'}

User's request: ${prompt}

Write ONLY the professional summary, nothing else:`;
    } else if (section === 'experience') {
      systemPrompt = `You are a professional resume writer. Improve this job experience description. Make it:
- Start with strong action verbs
- Quantify achievements where possible
- Be concise and impactful
- ATS-friendly

Original description: ${prompt}

Write ONLY the improved description, nothing else:`;
    } else if (section === 'skills') {
      systemPrompt = `You are a professional resume writer. Based on this candidate's background, suggest 8-10 relevant professional skills that would make them stand out:

${prompt}

IMPORTANT: Write ONLY a comma-separated list of skills with NO additional text, explanations, or bullet points. Just skills separated by commas.

Example output: JavaScript, React, Node.js, MongoDB, REST APIs, Git, Agile, Problem Solving`;
    } else {
      systemPrompt = `You are a professional resume writer. ${prompt}

Be concise and professional:`;
    }

    // Call Hugging Face API
    let response = await fetch(HF_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'mistralai/Mistral-7B-Instruct-v0.2:fastest',
        messages: [{ role: 'user', content: systemPrompt }],
        max_tokens: 250,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('HF API Error:', response.status, errorText);
      
      // If model is loading (503), give helpful message
      if (response.status === 503) {
        return NextResponse.json(
          { error: 'The AI model is loading (usually takes 20-30 seconds on first use). Please try again in a moment!' },
          { status: 503 }
        );
      }

      // If rate limited (429)
      if (response.status === 429) {
        return NextResponse.json(
          { error: 'AI is temporarily busy. Please wait a few seconds and try again.' },
          { status: 429 }
        );
      }

      // If unauthorized (401) - missing or invalid API key
      if (response.status === 401) {
        return NextResponse.json(
          {
            error:
              'Invalid Hugging Face API key. Check HUGGING_FACE_HUB_TOKEN in .env.local. Get a token at https://huggingface.co/settings/tokens',
          },
          { status: 401 }
        );
      }

      // Fallback to backup model if primary fails (use same router API)
      response = await fetch(HF_API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: 'HuggingFaceH4/zephyr-7b-beta:fastest',
          messages: [{ role: 'user', content: systemPrompt }],
          max_tokens: 250,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const backupError = await response.text();
        console.error('Backup model failed:', response.status, backupError);
        throw new Error('AI service temporarily unavailable');
      }
    }

    const data = await response.json();

    // OpenAI-compatible response format: choices[0].message.content
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content === 'string') {
      const cleanText = content.trim();
      return NextResponse.json({ text: cleanText });
    }

    console.error('Unexpected HF response format:', typeof data, Object.keys(data || {}));
    throw new Error('Unexpected response from AI service');
  } catch (error) {
    console.error('Error generating content:', error);
    return NextResponse.json(
      { error: 'Failed to generate content. The AI service might be loading. Please try again in a moment.' },
      { status: 500 }
    );
  }
}
