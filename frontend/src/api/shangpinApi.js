import { syGet, syPost } from "./syQingqiu";

/** 商品批次列表，支持关键字搜索 */
export function huoquShangpin(guanjianci = "") {
  const canshu = guanjianci ? `?q=${encodeURIComponent(guanjianci)}` : "";
  return syGet(`/shangpin${canshu}`);
}

/** 商品批次详情 */
export function huoquShangpinXiangqing(id) {
  return syGet(`/shangpin/${encodeURIComponent(id)}`);
}

/** 创建商品批次（自动签名上链） */
export function chuangjianShangpin(shuju) {
  return syPost("/shangpin", shuju);
}

export default {
  huoquShangpin,
  huoquShangpinXiangqing,
  chuangjianShangpin,
};
