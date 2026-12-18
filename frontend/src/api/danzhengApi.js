import { syGet, syPost } from "./syQingqiu";

/** 单证列表，可按批次筛选 */
export function huoquDanzheng(pici = "") {
  const canshu = pici ? `?pici=${encodeURIComponent(pici)}` : "";
  return syGet(`/danzheng${canshu}`);
}

/** 签发单证并上链 */
export function chuangjianDanzheng(shuju) {
  return syPost("/danzheng", shuju);
}

/** 单证上链校验 */
export function jiaoyanDanzheng(id) {
  return syPost(`/danzheng/${encodeURIComponent(id)}/jiaoyan`, {});
}

export default {
  huoquDanzheng,
  chuangjianDanzheng,
  jiaoyanDanzheng,
};
