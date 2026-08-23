import { createChatModel } from "./lc_model";
import { AskResult, AskResultSchema } from "./Schema";

export async function askStructured(query: string): Promise<AskResult> {
  const { model } = createChatModel();

  //keep instruction brief so that schema stay visible  to model
  const instruction =
    " you are a concise assistant .Return only the requested JSON.";
  const user =
    `Summarize for a beginner:\n` +
    `"${query}"\n` +
    `Return field:Summary (short paragraph),`;

  const structured = model.withStructuredOutput(AskResultSchema);
  const result = await structured.invoke([
    { role: "system", content: instruction },
    { role: "user", content: user },
  ]);

  return result; 
}

