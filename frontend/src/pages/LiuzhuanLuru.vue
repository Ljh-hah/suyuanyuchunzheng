<template>
  <div class="liuzhuanluru sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h2 class="sy-yemianbiaoti">跨境流转与存证</h2>
        <p class="yemian-shuoming">录入流转环节、签发单证，数据经签名后写入区块链</p>
      </div>
      <div v-if="dangqianPici" class="dangqian-pici">
        <span>当前批次</span>
        <strong class="sy-dengkuan">{{ dangqianPici }}</strong>
      </div>
    </div>

    <el-alert
      v-if="!shangpinLiebiao.length"
      title="还没有商品批次，请先在左侧「商品建档」页签创建批次"
      type="info"
      show-icon
      :closable="false"
    />

    <div class="luru-buju">
      <!-- 左侧：录入表单 -->
      <el-card class="sy-kapian luru-zuoce" shadow="never">
        <el-tabs v-model="dangqianYeqian">
          <!-- 流转录入 -->
          <el-tab-pane label="流转录入" name="liuzhuan">
            <el-form label-position="top" class="luru-biaodan">
              <div class="hang2">
                <el-form-item label="操作角色">
                  <el-select v-model="liuzhuan.juese" placeholder="选择角色">
                    <el-option
                      v-for="juese in jueseXuanxiang"
                      :key="juese.bianma"
                      :label="juese.mingcheng"
                      :value="juese.bianma"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="溯源环节">
                  <el-select v-model="liuzhuan.jieduan" placeholder="选择环节">
                    <el-option
                      v-for="huanjie in kexuanHuanjie"
                      :key="huanjie.bianma"
                      :label="huanjie.mingcheng"
                      :value="huanjie.bianma"
                    />
                  </el-select>
                </el-form-item>
              </div>

              <el-form-item label="关联批次">
                <el-select v-model="dangqianPici" filterable placeholder="请选择商品批次">
                  <el-option
                    v-for="shangpin in shangpinLiebiao"
                    :key="shangpin.pici"
                    :label="`${shangpin.pici} · ${shangpin.mingcheng}`"
                    :value="shangpin.pici"
                  />
                </el-select>
                <div v-if="!dangqianPici" class="ziduan-tishi">请先在「商品建档」页签创建批次</div>
              </el-form-item>

              <div class="hang2">
                <el-form-item label="操作人">
                  <el-input v-model="liuzhuan.caozuoren" placeholder="如：张三 / 海口加工厂" />
                </el-form-item>
                <el-form-item label="发生时间">
                  <el-date-picker
                    v-model="liuzhuan.shijian"
                    type="datetime"
                    placeholder="默认当前时间"
                    style="width: 100%"
                  />
                </el-form-item>
              </div>

              <el-form-item label="地点">
                <el-input v-model="liuzhuan.didian" placeholder="如：海口综合保税区" />
              </el-form-item>

              <el-form-item label="环节说明">
                <el-input
                  v-model="liuzhuan.miaoshu"
                  type="textarea"
                  :rows="3"
                  maxlength="200"
                  show-word-limit
                  placeholder="描述本环节的处理内容"
                />
              </el-form-item>

              <el-button
                type="primary"
                class="tijiao-anniu"
                :loading="tijiaoZhong"
                :disabled="!dangqianPici"
                @click="tijiaoLiuzhuan"
              >
                签名并上链
              </el-button>
            </el-form>
          </el-tab-pane>

          <!-- 商品建档 -->
          <el-tab-pane label="商品建档" name="shangpin">
            <el-form label-position="top" class="luru-biaodan">
              <div class="hang2">
                <el-form-item label="建档角色">
                  <el-select v-model="shangpin.juese" placeholder="选择角色">
                    <el-option
                      v-for="juese in shangpinJueseXuanxiang"
                      :key="juese.bianma"
                      :label="juese.mingcheng"
                      :value="juese.bianma"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="商品名称">
                  <el-input v-model="shangpin.mingcheng" placeholder="如：海南红心火龙果" />
                </el-form-item>
              </div>

              <div class="hang2">
                <el-form-item label="品类">
                  <el-input v-model="shangpin.pinlei" placeholder="水果 / 蔬菜 / 畜禽" />
                </el-form-item>
                <el-form-item label="品牌">
                  <el-input v-model="shangpin.pinpai" placeholder="选填" />
                </el-form-item>
              </div>

              <div class="hang2">
                <el-form-item label="规格">
                  <el-input v-model="shangpin.guige" placeholder="如：5kg/箱" />
                </el-form-item>
                <el-form-item label="生产日期">
                  <el-date-picker
                    v-model="shangpin.shengchanRiqi"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="选择日期"
                    style="width: 100%"
                  />
                </el-form-item>
              </div>

              <el-form-item label="产地">
                <el-input v-model="shangpin.chandi" placeholder="如：海南省三亚市" />
              </el-form-item>

              <div class="hang2">
                <el-form-item label="生产商">
                  <el-input v-model="shangpin.shengchanzhe" placeholder="选填" />
                </el-form-item>
                <el-form-item label="批次号">
                  <el-input v-model="shangpin.pici" placeholder="留空自动生成" />
                </el-form-item>
              </div>

              <el-button type="primary" class="tijiao-anniu" :loading="tijiaoZhong" @click="tijiaoShangpin">
                创建批次并上链
              </el-button>
            </el-form>
          </el-tab-pane>

          <!-- 单证存证 -->
          <el-tab-pane label="单证存证" name="danzheng">
            <el-form label-position="top" class="luru-biaodan">
              <div class="hang2">
                <el-form-item label="签发角色">
                  <el-select v-model="danzheng.juese" placeholder="选择角色">
                    <el-option
                      v-for="juese in jueseXuanxiang"
                      :key="juese.bianma"
                      :label="juese.mingcheng"
                      :value="juese.bianma"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="单证类型">
                  <el-select v-model="danzheng.leixing" placeholder="选择类型">
                    <el-option v-for="leixing in DANZHENG_LEIXING" :key="leixing" :label="leixing" :value="leixing" />
                  </el-select>
                </el-form-item>
              </div>

              <el-form-item label="关联批次">
                <el-select v-model="dangqianPici" filterable placeholder="请选择商品批次">
                  <el-option
                    v-for="shangpin in shangpinLiebiao"
                    :key="shangpin.pici"
                    :label="`${shangpin.pici} · ${shangpin.mingcheng}`"
                    :value="shangpin.pici"
                  />
                </el-select>
                <div v-if="!dangqianPici" class="ziduan-tishi">请先在「商品建档」页签创建批次</div>
              </el-form-item>

              <el-form-item label="单证标题">
                <el-input v-model="danzheng.biaoti" placeholder="如：农药残留检验合格" />
              </el-form-item>

              <el-form-item label="单证内容">
                <el-input
                  v-model="danzheng.neirong"
                  type="textarea"
                  :rows="3"
                  maxlength="200"
                  show-word-limit
                  placeholder="填写检验结论、检测项目等"
                />
              </el-form-item>

              <el-form-item label="签发机构">
                <el-input v-model="danzheng.banfaJigou" placeholder="如：海口海关技术中心" />
              </el-form-item>

              <el-button
                type="primary"
                class="tijiao-anniu"
                :loading="tijiaoZhong"
                :disabled="!dangqianPici"
                @click="tijiaoDanzheng"
              >
                签发并上链
              </el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </el-card>

      <!-- 右侧：批次流转链路 -->
      <el-card class="sy-kapian lian-jieguo" shadow="never">
        <template #header>
          <div class="sy-mokuaitoubu">
            <div class="toubu-zuo">
              <span class="sy-mokuaibiaoti">批次流转链路</span>
              <el-tag
                v-if="suyuan"
                size="small"
                effect="plain"
                :type="suyuan.jianyan.lianYouxiao === false ? 'danger' : 'success'"
              >
                {{ suyuan.jianyan.lianYouxiao === false ? '链校验失败' : '链上已校验' }}
              </el-tag>
            </div>
            <el-select
              v-model="dangqianPici"
              filterable
              size="small"
              placeholder="选择批次"
              style="width: 230px"
            >
              <el-option
                v-for="shangpin in shangpinLiebiao"
                :key="shangpin.pici"
                :label="`${shangpin.pici} · ${shangpin.mingcheng}`"
                :value="shangpin.pici"
              />
            </el-select>
          </div>
        </template>

        <div v-if="!dangqianPici" class="kongzhuang">
          <el-empty description="请选择或创建一个商品批次" :image-size="90" />
        </div>

        <div v-else v-loading="jiazaiZhong" class="lian-neirong">
          <div v-if="suyuan" class="shangpin-gaikuang">
            <div><span>商品</span><strong>{{ suyuan.shangpin.mingcheng }}</strong></div>
            <div><span>产地</span><strong>{{ suyuan.shangpin.chandi }}</strong></div>
            <div><span>生产商</span><strong>{{ suyuan.shangpin.shengchanzhe || '-' }}</strong></div>
            <div><span>流转环节</span><strong>{{ suyuan.shijianXian.length }}</strong></div>
            <div><span>关联单证</span><strong>{{ suyuan.danzheng.length }}</strong></div>
          </div>

          <el-timeline v-if="suyuan && suyuan.shijianXian.length" class="liuzhuan-shijianxian">
            <el-timeline-item
              v-for="jilu in suyuan.shijianXian"
              :key="jilu.id"
              :timestamp="syGeshihuaShijian(jilu.shijian)"
              placement="top"
              :color="huanjieYanse(jilu.jieduan)"
            >
              <div class="jilu-ka">
                <div class="jilu-tou">
                  <el-tag size="small" effect="plain">{{ jilu.jieduanMingcheng || jilu.jieduan }}</el-tag>
                  <strong>{{ jilu.caozuoren }}</strong>
                  <span class="jilu-didian">{{ jilu.didian || '未填写地点' }}</span>
                </div>
                <p class="jilu-miaoshu">{{ jilu.miaoshu || '无补充说明' }}</p>
                <div class="jilu-jiaobiao">
                  <span>区块 #{{ jilu.kuaiGaodu }}</span>
                  <span>哈希 {{ syDuanHaxi(jilu.jiaoyiHaxi || jilu.kuaiHash) }}</span>
                  <el-tag v-if="jilu.qianmingYouxiao" type="success" size="small">签名有效</el-tag>
                  <el-tag v-else type="info" size="small">待校验</el-tag>
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>

          <el-empty
            v-else
            description="该批次还没有流转记录，请在左侧录入"
            :image-size="80"
          />

          <template v-if="suyuan && suyuan.danzheng.length">
            <div class="fengebiaoti">关联单证</div>
            <div class="danzheng-lie">
              <div v-for="danzhengXiang in suyuan.danzheng" :key="danzhengXiang.id" class="danzheng-xiang">
                <el-tag size="small" effect="plain">{{ danzhengXiang.leixing }}</el-tag>
                <span class="danzheng-biaoti">{{ danzhengXiang.biaoti }}</span>
                <span class="sy-dengkuan danzheng-kuai">#{{ danzhengXiang.kuaiGaodu }}</span>
              </div>
            </div>
          </template>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { huoquShangpin, chuangjianShangpin } from "../api/shangpinApi.js";
import { chaxunSuyuan, tianjiaLiuzhuanJilu } from "../api/suyuanApi.js";
import { chuangjianDanzheng } from "../api/danzhengApi.js";
import {
  JUESE_XUANXIANG,
  JUESE_ZIDIAN,
  DANZHENG_LEIXING,
  huoquKexuanHuanjie,
} from "../peizhi/jueseZidian.js";
import { syGeshihuaShijian, syDuanHaxi } from "../gongju/syGeshihua.js";
import { syTongzhiShuaxin } from "../gongju/syShuaxinTongzhi.js";

const dangqianYeqian = ref("liuzhuan");
const shangpinLiebiao = ref([]);
const dangqianPici = ref("");
const suyuan = ref(null);
const jiazaiZhong = ref(false);
const tijiaoZhong = ref(false);

const liuzhuan = reactive({
  juese: "jiagongchang",
  jieduan: "JIAGONG",
  caozuoren: "",
  didian: "",
  shijian: null,
  miaoshu: "",
});

const shangpin = reactive({
  juese: "nonghu",
  mingcheng: "",
  pinlei: "水果",
  pinpai: "",
  guige: "",
  chandi: "",
  shengchanzhe: "",
  shengchanRiqi: "",
  pici: "",
});

const danzheng = reactive({
  juese: "jianyan",
  leixing: "检验报告",
  biaoti: "",
  neirong: "",
  banfaJigou: "",
});

const jueseXuanxiang = JUESE_XUANXIANG;

const shangpinJueseXuanxiang = computed(() =>
  JUESE_XUANXIANG.filter((juese) => {
    const quanxian = JUESE_ZIDIAN[juese.bianma].quanxian;
    return quanxian.includes("*") || quanxian.includes("shangpin:create");
  })
);

const kexuanHuanjie = computed(() => huoquKexuanHuanjie(liuzhuan.juese));

const HUANJIE_YANSE = {
  ZHONGZHI: "#28cd41",
  JIAGONG: "#f5a623",
  WULIU: "#007aff",
  LINGSHOU: "#7c4dff",
  JIANYAN: "#12b8a6",
};

function huanjieYanse(jieduan) {
  return HUANJIE_YANSE[jieduan] || "#c0ccda";
}

watch(
  () => liuzhuan.juese,
  () => {
    const lie = huoquKexuanHuanjie(liuzhuan.juese);
    if (lie.length && !lie.some((huanjie) => huanjie.bianma === liuzhuan.jieduan)) {
      liuzhuan.jieduan = lie[0].bianma;
    }
  }
);

watch(dangqianPici, (pici) => {
  if (pici) {
    jiazaiSuyuan(pici);
  } else {
    suyuan.value = null;
  }
});

async function jiazaiShangpin() {
  try {
    const jieguo = await huoquShangpin();
    shangpinLiebiao.value = jieguo.shangpin || [];
    if (!shangpinLiebiao.value.length) {
      dangqianPici.value = "";
      dangqianYeqian.value = "shangpin";
      return;
    }
    const yiCunzai = shangpinLiebiao.value.some((xiang) => xiang.pici === dangqianPici.value);
    if (!yiCunzai) {
      dangqianPici.value = shangpinLiebiao.value[0].pici;
    }
  } catch (err) {
    ElMessage.error(err.message);
  }
}

async function jiazaiSuyuan(pici) {
  jiazaiZhong.value = true;
  try {
    suyuan.value = await chaxunSuyuan(pici);
  } catch (err) {
    suyuan.value = null;
    ElMessage.error(err.message);
  } finally {
    jiazaiZhong.value = false;
  }
}

async function tijiaoLiuzhuan() {
  if (!dangqianPici.value) return ElMessage.warning("请先创建或选择商品批次");
  if (!liuzhuan.caozuoren.trim()) return ElMessage.warning("请填写操作人");

  tijiaoZhong.value = true;
  try {
    const jieguo = await tianjiaLiuzhuanJilu({
      juese: liuzhuan.juese,
      pici: dangqianPici.value,
      jieduan: liuzhuan.jieduan,
      caozuoren: liuzhuan.caozuoren.trim(),
      didian: liuzhuan.didian.trim(),
      miaoshu: liuzhuan.miaoshu.trim(),
      shijian: liuzhuan.shijian ? new Date(liuzhuan.shijian).getTime() : Date.now(),
    });
    ElMessage.success(`环节已签名上链，区块 #${jieguo.kuai.index}`);
    liuzhuan.miaoshu = "";
    await jiazaiSuyuan(dangqianPici.value);
    syTongzhiShuaxin();
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    tijiaoZhong.value = false;
  }
}

async function tijiaoShangpin() {
  if (!shangpin.mingcheng.trim()) return ElMessage.warning("请填写商品名称");
  if (!shangpin.chandi.trim()) return ElMessage.warning("请填写产地");

  tijiaoZhong.value = true;
  try {
    const jieguo = await chuangjianShangpin({
      juese: shangpin.juese,
      mingcheng: shangpin.mingcheng.trim(),
      pinlei: shangpin.pinlei.trim(),
      pinpai: shangpin.pinpai.trim(),
      guige: shangpin.guige.trim(),
      chandi: shangpin.chandi.trim(),
      shengchanzhe: shangpin.shengchanzhe.trim(),
      shengchanRiqi: shangpin.shengchanRiqi,
      pici: shangpin.pici.trim(),
    });
    ElMessage.success(`批次 ${jieguo.shangpin.pici} 已上链，区块 #${jieguo.kuai.index}`);
    await jiazaiShangpin();
    dangqianPici.value = jieguo.shangpin.pici;
    dangqianYeqian.value = "liuzhuan";
    Object.assign(shangpin, {
      mingcheng: "",
      pinpai: "",
      guige: "",
      chandi: "",
      shengchanzhe: "",
      shengchanRiqi: "",
      pici: "",
    });
    syTongzhiShuaxin();
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    tijiaoZhong.value = false;
  }
}

async function tijiaoDanzheng() {
  if (!dangqianPici.value) return ElMessage.warning("请先创建或选择商品批次");
  if (!danzheng.biaoti.trim()) return ElMessage.warning("请填写单证标题");
  if (!danzheng.neirong.trim()) return ElMessage.warning("请填写单证内容");

  tijiaoZhong.value = true;
  try {
    const jieguo = await chuangjianDanzheng({
      juese: danzheng.juese,
      pici: dangqianPici.value,
      leixing: danzheng.leixing,
      biaoti: danzheng.biaoti.trim(),
      neirong: danzheng.neirong.trim(),
      banfaJigou: danzheng.banfaJigou.trim(),
    });
    ElMessage.success(`单证已签发上链，区块 #${jieguo.danzheng.kuaiGaodu}`);
    danzheng.biaoti = "";
    danzheng.neirong = "";
    await jiazaiSuyuan(dangqianPici.value);
    syTongzhiShuaxin();
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    tijiaoZhong.value = false;
  }
}

onMounted(() => {
  jiazaiShangpin();
});
</script>

<style scoped>
.yemian-shuoming {
  margin-top: 4px;
  font-size: 13px;
  color: var(--sy-cizi);
}

.dangqian-pici {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--sy-baise);
  border: 1px solid var(--sy-biankuang);
  font-size: 12px;
  color: var(--sy-cizi);
  box-shadow: var(--sy-yinying);
}

.dangqian-pici strong {
  color: var(--sy-zhu);
  font-size: 12px;
}

.luru-buju {
  display: grid;
  grid-template-columns: minmax(0, 460px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.luru-zuoce :deep(.el-card__body) {
  padding: 10px 18px 18px;
}

.luru-zuoce :deep(.el-tabs__header) {
  margin-bottom: 16px;
}

.hang2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.luru-biaodan :deep(.el-form-item) {
  margin-bottom: 14px;
}

.luru-biaodan :deep(.el-select) {
  width: 100%;
}

.tijiao-anniu {
  width: 100%;
}

.ziduan-tishi {
  margin-top: 4px;
  font-size: 12px;
  color: var(--sy-huang);
  line-height: 1.4;
}

.shangpin-gaikuang {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
  gap: 10px;
  padding: 12px 14px;
  background: #f7f9fc;
  border: 1px solid var(--sy-biankuang);
  border-radius: 10px;
}

.shangpin-gaikuang div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.shangpin-gaikuang span {
  font-size: 12px;
  color: var(--sy-cizi);
}

.shangpin-gaikuang strong {
  font-size: 13px;
  color: var(--sy-zhuzi);
  word-break: break-all;
}

.liuzhuan-shijianxian {
  margin-top: 18px;
  padding-left: 4px;
}

.liuzhuan-shijianxian :deep(.el-timeline-item__timestamp) {
  color: var(--sy-cizi);
  font-size: 12px;
}

.jilu-ka {
  border: 1px solid var(--sy-biankuang);
  border-radius: 10px;
  padding: 12px 14px;
  background: #fbfdff;
}

.jilu-tou {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.jilu-tou strong {
  font-size: 13.5px;
}

.jilu-didian {
  margin-left: auto;
  font-size: 12px;
  color: var(--sy-cizi);
}

.jilu-miaoshu {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--sy-zhuzi);
}

.jilu-jiaobiao {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 14px;
  font-size: 12px;
  color: var(--sy-qianzi);
}

.fengebiaoti {
  margin: 18px 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--sy-zhuzi);
}

.danzheng-lie {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.danzheng-xiang {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border: 1px solid var(--sy-biankuang);
  border-radius: 9px;
  background: #fbfdff;
  font-size: 13px;
}

.danzheng-biaoti {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.danzheng-kuai {
  font-size: 12px;
  color: var(--sy-qianzi);
}

.kongzhuang {
  padding: 30px 0;
}

@media (max-width: 1180px) {
  .luru-buju {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .hang2 {
    grid-template-columns: 1fr;
  }
}
</style>
