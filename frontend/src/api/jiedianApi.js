import { syGet, syPost } from "./syQingqiu";

/** 从节点地址中取端口号 */
function quDuanKou(dizhi) {
  const pipei = String(dizhi).match(/:(\d+)/);
  return pipei ? Number(pipei[1]) : 0;
}

/** 直接请求某个区块链节点的状态（节点已开启 CORS） */
async function quJiedianZhuangtai(dizhi) {
  const xiangying = await fetch(`${dizhi}/api/zhuangtai`, {
    signal: AbortSignal.timeout(3000),
  });
  if (!xiangying.ok) throw new Error(`节点 ${dizhi} 返回 ${xiangying.status}`);
  return xiangying.json();
}

/**
 * 节点巡检：主节点 + 邻居节点
 * 返回结构适配节点监控页：{ quanwangYizhi, jiedianLiebiao }
 */
export async function huoquJiedianZhuangtai() {
  const jichu = await syGet("/jiedian/zhuangtai");
  const zhudizhi = jichu.jiedianDizhi;
  const dizhiLie = [...new Set([zhudizhi, ...(jichu.linju || [])].filter(Boolean))];

  const xunjian = await Promise.all(
    dizhiLie.map(async (dizhi) => {
      if (dizhi === zhudizhi) {
        return { dizhi, zhuangtai: jichu.zhuangtai, cuowu: "" };
      }
      try {
        return { dizhi, zhuangtai: await quJiedianZhuangtai(dizhi), cuowu: "" };
      } catch (err) {
        return { dizhi, zhuangtai: null, cuowu: err.message };
      }
    })
  );

  const jiedianLiebiao = xunjian.map(({ dizhi, zhuangtai, cuowu }) => {
    const duankou = quDuanKou(dizhi);
    const zaixian = Boolean(zhuangtai);
    return {
      juese: dizhi,
      mingcheng: dizhi === zhudizhi ? `主节点 ${duankou}` : `共识节点 ${duankou}`,
      dizhi,
      apiPort: duankou,
      p2pPort: duankou,
      zaixian,
      valid: zaixian ? Boolean(zhuangtai.lianYouxiao) : false,
      blockCount: zaixian ? zhuangtai.gaodu : 0,
      peerCount: zaixian ? zhuangtai.jiedianShu : 0,
      latestHash: zaixian ? zhuangtai.zuixinHaxi || "" : "",
      invalidIndex: -1,
      jiaoyanYuanyin: zaixian && !zhuangtai.lianYouxiao ? "整链完整性校验失败" : "",
      cuowu: zaixian ? "" : cuowu || "节点未响应",
    };
  });

  const zaixianLiebiao = jiedianLiebiao.filter((xiang) => xiang.zaixian);
  const quanwangYizhi =
    zaixianLiebiao.length > 0 &&
    zaixianLiebiao.every(
      (xiang) => xiang.latestHash && xiang.latestHash === zaixianLiebiao[0].latestHash
    );

  return { quanwangYizhi, jiedianLiebiao, zhujiedian: jiedianLiebiao[0] || null };
}

/** 完整链数据（区块列表原始结构） */
export function huoquQukuailian() {
  return syGet("/jiedian/lian");
}

const JIAOYI_HUANJIE = {
  SHANGPIN: "商品建档",
  SUYUAN_JILU: "流转记录",
  DANZHENG: "单证签发",
  CHUANGSHI: "创世区块",
};

/** 把后端区块结构转换为区块浏览器需要的数据结构 */
function zhuanhuanKuai(kuai) {
  if (kuai.index === 0) {
    return { ...kuai, data: "农产品溯源链创世区块" };
  }
  const jiaoyi = Array.isArray(kuai.transactions) ? kuai.transactions[0] : null;
  const neirong = jiaoyi && jiaoyi.payload ? jiaoyi.payload : {};
  return {
    ...kuai,
    data: {
      ...neirong,
      huanjieMingcheng:
        neirong.jieduanMingcheng || JIAOYI_HUANJIE[jiaoyi?.type] || "流转记录",
      suyuanMa: neirong.pici || "",
      caozuoJuese: neirong.juese || "",
      qianming: Boolean(jiaoyi?.signature),
      danzhengHash: neirong.shujuZhiwen || "",
    },
  };
}

/** 区块浏览列表：适配 QukuaiLiulanqi 组件 */
export async function huoquQukuaiLiebiao() {
  const jieguo = await syGet("/jiedian/lian");
  return {
    qukuaiLiebiao: (jieguo.lian || []).map(zhuanhuanKuai),
    lianYouxiao: jieguo.youxiao !== false,
    laiyuanMingcheng: "区块链主节点",
  };
}

/** 添加邻居节点 */
export function tianjiaLinjuJiedian(url) {
  return syPost("/jiedian/linju", { url });
}

/** 手动挖矿打包 */
export function zhixingWajue() {
  return syPost("/jiedian/kuang", {});
}

/** 与邻居节点同步链 */
export function tongbuLian() {
  return syPost("/jiedian/tongbu", {});
}

/** 触发节点同步（适配节点卡片按钮，返回 { xiaoxi }） */
export async function chufaJiedianTongbu() {
  const jieguo = await syPost("/jiedian/tongbu", {});
  const jilu = jieguo.jilu || [];
  const chenggong = jilu.filter((xiang) => xiang.jieguo === "已同步").length;
  return {
    xiaoxi: jilu.length
      ? `同步完成：${jilu.length} 个邻居节点，${chenggong} 个完成同步`
      : "当前节点未配置邻居节点",
  };
}

/** 校验整条链 */
export function jiaoyanLian() {
  return syPost("/jiedian/jiaoyan", {});
}

export default {
  huoquJiedianZhuangtai,
  huoquQukuailian,
  huoquQukuaiLiebiao,
  tianjiaLinjuJiedian,
  zhixingWajue,
  tongbuLian,
  chufaJiedianTongbu,
  jiaoyanLian,
};
