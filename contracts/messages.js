const LEIXING = require('./messages-type');

/** 统一的消息结构 */
function chuangjianXiaoxi(leixing, jiedian, data = {}) {
  return {
    leixing,
    jiedian,
    shijian: Date.now(),
    data
  };
}

/** 新区块广播消息 */
function kuaiXiaoxi(jiedian, kuai) {
  return chuangjianXiaoxi(LEIXING.KUAI, jiedian, { kuai });
}

/** 请求完整链 */
function lianQingqiu(jiedian) {
  return chuangjianXiaoxi(LEIXING.LIAN_QINGQIU, jiedian, {});
}

/** 返回完整链 */
function lianXiangying(jiedian, lian) {
  return chuangjianXiaoxi(LEIXING.LIAN_XIANGYING, jiedian, { lian });
}

/** 新节点通知 */
function jiedianTongzhi(jiedian, url) {
  return chuangjianXiaoxi(LEIXING.JIEDIAN_TONGZHI, jiedian, { url });
}

module.exports = {
  LEIXING,
  chuangjianXiaoxi,
  kuaiXiaoxi,
  lianQingqiu,
  lianXiangying,
  jiedianTongzhi
};
