import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { teamComp, enemyComp, gameMode } = await req.json();

    if (!teamComp || !enemyComp) {
      return NextResponse.json(
        { error: "Both team compositions are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are an expert esports analyst and competitive gaming strategist. Analyze the provided team compositions and generate draft strategy recommendations. Include: Team Strengths Analysis, Enemy Team Weaknesses, Draft Priority Picks, Counter-Strategy for enemy threats, Early Game / Mid Game / Late Game win conditions, Recommended Ban List, and Role-Based Advice. Use markdown with clear sections.";

    const userPrompt =
      `Game/Mode: ${gameMode || "General"}\n\n` +
      `Your Team Composition:\n${teamComp}\n\n` +
      `Enemy Team Composition:\n${enemyComp}\n\n` +
      `Analyze both teams and generate draft strategy recommendations.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.8,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
