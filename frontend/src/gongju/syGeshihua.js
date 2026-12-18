import { HUANJIE_ZIDIAN, JUESE_ZIDIAN } from "../peizhi/jueseZidian";

/** 时间戳格式化为 YYYY/MM/DD HH:mm:ss */
export function syGeshihuaShijian(shijian) {
  if (!shijian) return "-";
  const riqi = new Date(Number(shijian));
  if (Number.isNaN(riqi.getTime())) return "-";
  return riqi.toLocaleString("zh-CN", { hour12: false });
}

/** 哈希缩略显示 */
export function syDuanHaxi(haxi, qian = 10, hou = 8) {
  if (!haxi) return "-";
  const zifu = String(haxi);
  if (zifu.length <= qian + hou + 1) return zifu;
  return `${zifu.slice(0, qian)}…${zifu.slice(-hou)}`;
}

/** 环节编码转中文名称 */
export function syHuanjieMingcheng(bianma) {
  return HUANJIE_ZIDIAN[bianma] || bianma || "-";
}

/** 角色编码转中文名称 */
export function syJueseMingcheng(bianma) {
  return JUESE_ZIDIAN[bianma] ? JUESE_ZIDIAN[bianma].mingcheng : bianma || "-";
}

// 兼容旧命名
export const syShijianGeShi = syGeshihuaShijian;
export const syHaxiJianDuan = syDuanHaxi;

export default {
  syGeshihuaShijian,
  syDuanHaxi,
  syHuanjieMingcheng,
  syJueseMingcheng,
  syShijianGeShi,
  syHaxiJianDuan,
};
