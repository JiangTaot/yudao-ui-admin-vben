import { requestClient } from '#/api/request';

/** AI 整体解读（非流式） */
export function interpretChart(
  chartId: number,
  question?: string,
): Promise<string> {
  return requestClient.post(`/ziwei/ai/interpret/${chartId}`, { question });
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
  );
}
