import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { COACH_SYSTEM_PROMPT } from "./coachPrompt";
import type { DailyLog } from "./types";
import { totalNicotineMg } from "./types";

const MODEL = "claude-opus-4-7";
const MAX_TOKENS = 500;

function client(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY env var missing.");
  return new Anthropic({ apiKey });
}

function logToDTO(log: DailyLog) {
  const breakdown: Record<string, number> = {};
  for (const e of log.nicotineEntries) {
    breakdown[e.type] = (breakdown[e.type] ?? 0) + e.mgPerUnit * e.quantity;
  }
  return {
    date: log.date,
    calories: log.calories ?? null,
    protein: log.protein ?? null,
    workoutType: log.workoutType ?? null,
    energyLevel: log.energyLevel,
    sleepHours: log.sleepHours ?? null,
    totalNicotineMg: totalNicotineMg(log),
    nicotineBreakdown: breakdown,
    checkedIn: !!log.checkedInAt,
  };
}

export async function runCoachCheckIn(
  recentLogs: DailyLog[],
  todayDanishDate: string,
): Promise<string> {
  const dtos = recentLogs.map(logToDTO);
  const userMessage = `Her er mine sidste 14 dages logs:\n\n${JSON.stringify(dtos, null, 2)}\n\nI dag er ${todayDanishDate}. Giv mig min daglige check-in.`;

  const response = await client().messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: COACH_SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const firstBlock = response.content[0];
  if (firstBlock?.type !== "text") {
    throw new Error("Unexpected response shape from Anthropic.");
  }
  return firstBlock.text.trim();
}
