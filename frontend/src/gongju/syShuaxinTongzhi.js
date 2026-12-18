import { ref, watch } from "vue";

/** 全局刷新计数：数据变更后调用 syTongzhiShuaxin 通知各页面刷新 */
export const syShuaxinJishu = ref(0);

/** 通知所有监听页面刷新 */
export function syTongzhiShuaxin() {
  syShuaxinJishu.value += 1;
}

/** 监听刷新通知，返回取消监听函数；liji 为 true 时立即执行一次 */
export function syJiankongShuaxin(huidiao, liji = false) {
  return watch(syShuaxinJishu, huidiao, { immediate: liji });
}

/** 全网状态刷新信号（侧边栏「刷新全网状态」按钮使用） */
export const syQuanwangShuaxinXinhao = ref(0);

/** 全网刷新进行中标记 */
export const syQuanwangShuaxinZhong = ref(false);

/** 触发一次全网状态刷新 */
export function syChufaQuanwangShuaxin() {
  syQuanwangShuaxinXinhao.value += 1;
}

export default {
  syShuaxinJishu,
  syTongzhiShuaxin,
  syJiankongShuaxin,
  syQuanwangShuaxinXinhao,
  syQuanwangShuaxinZhong,
  syChufaQuanwangShuaxin,
};
