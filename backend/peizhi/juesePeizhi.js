/** 角色与权限配置 */

// 溯源环节
const HUANJIE = {
  ZHONGZHI: '种植/养殖',
  JIAGONG: '加工生产',
  WULIU: '物流运输',
  LINGSHOU: '零售终端',
  JIANYAN: '检验检测'
};

const juesePeizhi = {
  nonghu: {
    mingcheng: '农户/养殖户',
    huanjie: ['ZHONGZHI'],
    quanxian: ['shangpin:create', 'jilu:create', 'danzheng:create']
  },
  jiagongchang: {
    mingcheng: '加工厂',
    huanjie: ['JIAGONG'],
    quanxian: ['jilu:create', 'danzheng:create']
  },
  wuliu: {
    mingcheng: '物流企业',
    huanjie: ['WULIU'],
    quanxian: ['jilu:create', 'danzheng:create']
  },
  shangjia: {
    mingcheng: '零售商家',
    huanjie: ['LINGSHOU'],
    quanxian: ['jilu:create', 'danzheng:create']
  },
  jianyan: {
    mingcheng: '检验机构',
    huanjie: ['JIANYAN'],
    quanxian: ['jilu:create', 'danzheng:create']
  },
  guanliyuan: {
    mingcheng: '系统管理员',
    huanjie: Object.keys(HUANJIE),
    quanxian: ['*']
  }
};

/** 获取角色配置 */
function huoquJuese(juese) {
  return juesePeizhi[juese] || null;
}

/** 校验角色是否有某项权限 */
function jianchaQuanxian(juese, quanxian) {
  const peizhi = huoquJuese(juese);
  if (!peizhi) return false;
  return peizhi.quanxian.includes('*') || peizhi.quanxian.includes(quanxian);
}

/** 校验角色能否录入某个环节 */
function jianchaHuanjie(juese, huanjie) {
  const peizhi = huoquJuese(juese);
  if (!peizhi) return false;
  return peizhi.huanjie.includes(huanjie);
}

/** 角色列表（供前端下拉框） */
function liechuJuese() {
  return Object.keys(juesePeizhi).map((bianma) => ({
    bianma,
    mingcheng: juesePeizhi[bianma].mingcheng,
    huanjie: juesePeizhi[bianma].huanjie
  }));
}

module.exports = {
  HUANJIE,
  juesePeizhi,
  huoquJuese,
  jianchaQuanxian,
  jianchaHuanjie,
  liechuJuese
};
