/**
 * 溯源系统统一请求封装
 * 默认请求本机后端：http://localhost:3000/api
 * 可通过环境变量 VITE_API_DIZHI 覆盖
 */
const JICHU = String(import.meta.env.VITE_API_DIZHI || "http://localhost:3000/api").replace(/\/+$/, "");

export async function syQingqiu(lujing, fangfa = "GET", shuju = null) {
  const dizhi = lujing.startsWith("http")
    ? lujing
    : `${JICHU}${lujing.startsWith("/") ? "" : "/"}${lujing}`;

  let xiangying;
  try {
    xiangying = await fetch(dizhi, {
      method: fangfa,
      headers: { "Content-Type": "application/json" },
      body: shuju ? JSON.stringify(shuju) : undefined,
    });
  } catch (cuowu) {
    throw new Error("无法连接后端服务，请确认 backend 已启动");
  }

  const jieguo = await xiangying.json().catch(() => ({}));
  if (!xiangying.ok || jieguo.chenggong === false) {
    throw new Error(jieguo.cuowu || `请求失败（${xiangying.status}）`);
  }
  return jieguo;
}

export function syGet(lujing) {
  return syQingqiu(lujing, "GET");
}

export function syPost(lujing, shuju) {
  return syQingqiu(lujing, "POST", shuju || {});
}

/** 检查业务后端连通性（侧边栏状态灯使用） */
export async function jianchaHouduanJiankang() {
  const jieguo = await syGet("/gaikuang");
  return { zhuangtai: "ok", jiedianZaixian: Boolean(jieguo.jiedianZaixian) };
}

export default {
  qingqiu: syQingqiu,
  get: syGet,
  post: syPost,
  jianchaHouduanJiankang,
};
