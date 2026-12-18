/** 溯源环节字典 */
export const HUANJIE_ZIDIAN = {
  ZHONGZHI: "种植/养殖",
  JIAGONG: "加工生产",
  WULIU: "物流运输",
  LINGSHOU: "零售终端",
  JIANYAN: "检验检测",
};

/** 角色字典：名称、可录入环节、权限 */
export const JUESE_ZIDIAN = {
  nonghu: {
    mingcheng: "农户/养殖户",
    huanjie: ["ZHONGZHI"],
    quanxian: ["shangpin:create", "jilu:create", "danzheng:create"],
  },
  jiagongchang: {
    mingcheng: "加工厂",
    huanjie: ["JIAGONG"],
    quanxian: ["jilu:create", "danzheng:create"],
  },
  wuliu: {
    mingcheng: "物流企业",
    huanjie: ["WULIU"],
    quanxian: ["jilu:create", "danzheng:create"],
  },
  shangjia: {
    mingcheng: "零售商家",
    huanjie: ["LINGSHOU"],
    quanxian: ["jilu:create", "danzheng:create"],
  },
  jianyan: {
    mingcheng: "检验机构",
    huanjie: ["JIANYAN"],
    quanxian: ["jilu:create", "danzheng:create"],
  },
  guanliyuan: {
    mingcheng: "系统管理员",
    huanjie: Object.keys(HUANJIE_ZIDIAN),
    quanxian: ["*"],
  },
};

/** 单证类型字典 */
export const DANZHENG_LEIXING = ["检验报告", "合格证", "检疫证明", "物流单据", "有机认证"];

/** 下拉框选项：角色 */
export const JUESE_XUANXIANG = Object.keys(JUESE_ZIDIAN).map((bianma) => ({
  bianma,
  mingcheng: JUESE_ZIDIAN[bianma].mingcheng,
}));

/** 下拉框选项：环节 */
export const HUANJIE_XUANXIANG = Object.keys(HUANJIE_ZIDIAN).map((bianma) => ({
  bianma,
  mingcheng: HUANJIE_ZIDIAN[bianma],
}));

/** 获取角色配置 */
export function huoquJueseZidian(bianma) {
  return JUESE_ZIDIAN[bianma] || null;
}

/** 获取角色配置（兼容命名，返回包含 bianma 的完整对象） */
export function syHuoquJuesePeizhi(bianma) {
  const peizhi = JUESE_ZIDIAN[bianma];
  return peizhi ? { bianma, ...peizhi } : null;
}

/** 获取某角色可录入的环节选项 */
export function huoquKexuanHuanjie(bianma) {
  const juese = JUESE_ZIDIAN[bianma];
  if (!juese) return [];
  return juese.huanjie.map((huanjie) => ({
    bianma: huanjie,
    mingcheng: HUANJIE_ZIDIAN[huanjie] || huanjie,
  }));
}

export default {
  HUANJIE_ZIDIAN,
  JUESE_ZIDIAN,
  DANZHENG_LEIXING,
  JUESE_XUANXIANG,
  HUANJIE_XUANXIANG,
  huoquJueseZidian,
  syHuoquJuesePeizhi,
  huoquKexuanHuanjie,
};
