import type { VercelRequest, VercelResponse } from '@vercel/node';
import { synthesizeGeminiVoiceover } from '../../lib/geminiTts.js';

const MAX_TEXT_LENGTH = 5000;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, voiceId, gender, tone } = req.body || {};

  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ success: false, error: 'text is required' });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return res.status(400).json({
      success: false,
      error: `Script is too long (${text.length} characters). Please keep it under ${MAX_TEXT_LENGTH} characters.`,
    });
  }
  if (gender !== 'male' && gender !== 'female') {
    return res.status(400).json({ success: false, error: 'gender must be "male" or "female"' });
  }

  try {
    const result = await synthesizeGeminiVoiceover({
      text: text.trim(),
      voice: {
        id: voiceId || '',
        gender,
        tone: typeof tone === 'string' && tone ? tone : 'natural, clear',
      },
    });

    res.status(200).json({ success: true, audioBase64: result.audioBase64, mimeType: result.mimeType });
  } catch (err: any) {
    // Google's SDK errors don't always put useful detail in `.message`
    // (it can be empty or generic, with the real info nested in
    // .cause/.status/.details), so capture everything available on the
    // error object rather than relying on one field.
    let serialized = '';
    try {
      serialized = JSON.stringify(err, Object.getOwnPropertyNames(err), 2);
    } catch {
      serialized = String(err);
    }
    // Never let a credential reach the browser, even in an error dump.
    const apiKey = process.env.GEMINI_API_KEY;
    const redact = (text: string) => (apiKey ? text.split(apiKey).join('[REDACTED]') : text);

    console.error('Voiceover generation failed:', redact(serialized));
    const isConfigError = err?.message?.includes?.('not configured');

    // TEMPORARY DIAGNOSTICS: returns error detail to the client while the
    // voiceover failure is being tracked down (Vercel's log view hasn't been
    // surfacing it). Switch back to a generic message once it's resolved.
    res.status(isConfigError ? 503 : 500).json({
      success: false,
      error: redact(
        `[DEBUG] ${err?.message || 'no message'} | status=${err?.status ?? 'n/a'} | name=${err?.name ?? 'n/a'} | full=${serialized.slice(0, 1500)}`
      ),
    });
  }
}
