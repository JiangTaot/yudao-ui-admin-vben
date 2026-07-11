import { requestClient } from '#/api/request';

/** AI 解读超时时间：5分钟 */
const AI_TIMEOUT = 300_000;

/** AI 整体解读（非流式） */
export function interpretChart(
  chartId: number,
  question?: string,
): Promise<string> {
  return requestClient.post(
    `/ziwei/ai/interpret/${chartId}`,
    { question },
    { timeout: AI_TIMEOUT },
  );
}

/** AI 宫位解读 */
export function interpretPalace(
  chartId: number,
  palaceType: number,
  question?: string,
): Promise<string> {
  return requestClient.post(
    `/ziwei/ai/interpret/${chartId}/palace/${palaceType}`,
    { question },
    { timeout: AI_TIMEOUT },
  );
}
