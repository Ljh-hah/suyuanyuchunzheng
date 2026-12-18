import { syGet, syPost } from "./syQingqiu";

/** 溯源查询：商品 + 环节时间线 + 单证 */
export function chaxunSuyuan(pici) {
  return syGet(`/suyuan/${encodeURIComponent(pici)}`);
}

/** 溯源链路校验 */
export function jiaoyanSuyuan(pici) {
  return syGet(`/suyuan/${encodeURIComponent(pici)}/jiaoyan`);
}

/** 录入流转环节并上链 */
export function tianjiaLiuzhuanJilu(shuju) {
  return syPost("/suyuan/jilu", shuju);
}

export default {
  chaxunSuyuan,
  jiaoyanSuyuan,
  tianjiaLiuzhuanJilu,
};
