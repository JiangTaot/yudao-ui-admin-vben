import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ZiweiRagApi {
  /** 古籍文档 VO */
  export interface DocumentVO {
    id: number;
    bookTitle: string;
    bookAuthor: string;
    fileName: string;
    fileUrl: string;
    fileSize: number;
    segmentCount: number;
    status: number;
    createTime: number;
  }

  /** 检索结果 VO */
  export interface SearchResultVO {
    content: string;
    bookTitle: string;
    chapter: string;
    score: number;
  }
}

/** 上传古籍 PDF */
export function uploadRagDocument(data: {
  bookAuthor?: string;
  bookTitle: string;
  file: File;
}) {
  return requestClient.upload<ZiweiRagApi.DocumentVO>(
    '/ziwei/rag/upload',
    data,
  );
}

/** 分页查询古籍文档列表 */
export function getRagDocumentPage(params: PageParam & { bookTitle?: string }) {
  return requestClient.get<PageResult<ZiweiRagApi.DocumentVO>>(
    '/ziwei/rag/page',
    { params },
  );
}

/** 检索古籍知识 */
export function searchRagKnowledge(params: { query: string; topK?: number }) {
  return requestClient.get<ZiweiRagApi.SearchResultVO[]>('/ziwei/rag/search', {
    params,
  });
}

/** 删除古籍文档 */
export function deleteRagDocument(id: number) {
  return requestClient.delete(`/ziwei/rag/document/${id}`);
}
