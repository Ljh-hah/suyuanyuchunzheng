import { createRouter, createWebHistory } from "vue-router";

const luyou = [
  {
    path: "/",
    redirect: "/jiankong",
  },
  {
    path: "/jiankong",
    alias: ["/jiedian"],
    name: "JiedianJiankong",
    component: () => import("../pages/JiedianJiankong.vue"),
    meta: { biaoti: "联盟链节点监控" },
  },
  {
    path: "/luru",
    alias: ["/liuzhuan"],
    name: "LiuzhuanLuru",
    component: () => import("../pages/LiuzhuanLuru.vue"),
    meta: { biaoti: "跨境流转与存证" },
  },
  {
    path: "/chaxun",
    alias: ["/suyuan"],
    name: "SuyuanChaxun",
    component: () => import("../pages/SuyuanChaxun.vue"),
    meta: { biaoti: "扫描溯源与验真" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes: luyou,
});

export default router;
