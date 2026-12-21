// 让 Claude 按简报写分镜稿。需要 ANTHROPIC_API_KEY（或者 `ant auth login` 登录过）。
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { Storyboard } from "./schema.mjs";
import { SYSTEM, userPrompt } from "./prompt.mjs";

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-opus-5-5";

/**
 * @param feedback 可选：上一版的检查结果或你的修改意见，让它在上一版基础上改。
 */
export async function writeStoryboard(brief, cast, { previous, feedback } = {}) {
  const client = new Anthropic();
  const messages = [{ role: "user", content: userPrompt(brief, cast) }];
  if (previous) {
    messages.push(
      { role: "assistant", content: JSON.stringify(previous) },
      { role: "user", content: `请在上一版的基础上修改，没提到的地方保持不变：\n${feedback}` },
    );
  }

  // 输出可能很长，用流式请求（SDK 要求），最后拿完整的结果。
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    // 被安全分类器拒绝时，服务端自动换模型重试一次。
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "high", format: betaZodOutputFormat(Storyboard) },
    system: SYSTEM,
    messages,
  });
  const response = await stream.finalMessage();

  if (response.stop_reason === "refusal") throw new Error("Claude 没有写这个故事，换个主题或说法再试试。");
  if (response.stop_reason === "max_tokens") throw new Error("输出太长被截断了，减少页数再试。");
  if (!response.parsed_output) throw new Error("没能解析 Claude 的输出，再试一次。");
  return { storyboard: response.parsed_output, model: response.model, usage: response.usage };
}
