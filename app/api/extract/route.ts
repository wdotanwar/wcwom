import { NextRequest, NextResponse } from 'next/server';
import {
  extractProfileFromCVText,
  extractVacancyFromText,
  mergeExtractedCVIntoProfilePatch,
} from '@/lib/server/extraction';
import { getMissingProfileQuestions } from '@/lib/server/profile-builder';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode?: 'cv' | 'vacancy';
      text?: string;
    };

    if (!body.text || typeof body.text !== 'string' || body.text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Please supply at least 20 characters of text for extraction.' },
        { status: 400 }
      );
    }

    if (body.mode === 'vacancy') {
      const extracted = await extractVacancyFromText(body.text);
      return NextResponse.json({ mode: 'vacancy', extracted });
    }

    const extracted = await extractProfileFromCVText(body.text);
    const profilePatch = mergeExtractedCVIntoProfilePatch(extracted);
    const missingQuestions = getMissingProfileQuestions(profilePatch);

    return NextResponse.json({
      mode: 'cv',
      extracted,
      profile_patch: profilePatch,
      missing_questions: missingQuestions,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Extraction failed.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
