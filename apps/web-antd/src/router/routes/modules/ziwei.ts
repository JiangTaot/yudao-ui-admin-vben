import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/ziwei',
    name: 'ZiweiCenter',
    redirect: '/ziwei/chart',
    meta: {
      title: '紫微斗数',
      icon: 'lucide:sparkles',
      keepAlive: true,
      hideInMenu: true,
    },
    children: [
      {
        path: 'chart',
        name: 'ZiweiChart',
        meta: {
          title: '命盘管理',
          activePath: '/ziwei/chart',
        },
        component: () => import('#/views/ziwei/chart/index.vue'),
      },
      {
        path: 'chart/detail/:id',
        name: 'ZiweiChartDetail',
        meta: {
          title: '排盘详情',
          activePath: '/ziwei/chart',
        },
        component: () => import('#/views/ziwei/chart/detail/index.vue'),
      },
      {
        path: 'rag',
        name: 'ZiweiRag',
        meta: {
          title: '古籍知识库',
          activePath: '/ziwei/rag',
        },
        component: () => import('#/views/ziwei/rag/index.vue'),
      },
    ],
  },
];

export default routes;
