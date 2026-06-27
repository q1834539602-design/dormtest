<template>
  <div>
    <el-page-header content="ダッシュボード" />
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="4" v-for="card in cards" :key="card.label">
        <el-card>
          <div style="font-size: 14px; color: #909399;">{{ card.label }}</div>
          <div style="font-size: 28px; margin-top: 12px; font-weight: bold;">{{ card.value }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <div style="font-size: 16px; font-weight: 600; margin-bottom: 12px;">寮別入居状況</div>
          <div ref="pieChartRef" style="height: 320px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div style="font-size: 16px; font-weight: 600; margin-bottom: 12px;">部屋稼働率</div>
          <div ref="barChartRef" style="height: 320px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { useAppStore } from '../store';

const store = useAppStore();
const pieChartRef = ref(null);
const barChartRef = ref(null);
let pieChartInstance = null;
let barChartInstance = null;

// 統計カード（入居履歴から動的算出）
const cards = computed(() => {
  const totalRooms = store.roomCount;
  const now = new Date();
  const occupiedRooms = store.occupiedRoomIds.length;
  return [
    { label: '寮数', value: store.dormCount },
    { label: '部屋数', value: totalRooms },
    { label: '入居履歴', value: store.residenceHistories.length },
    { label: '現在入居中', value: occupiedRooms },
  ];
});

// 寮別入居状況
const dormStats = computed(() => {
  const now = new Date();
  return store.dorms.map(d => {
    const dormRooms = store.rooms.filter(r => r.dormId === d.id);
    const occupied = dormRooms.filter(r => {
      return store.residenceHistories.some(h => {
        if (h.roomId !== r.id) return false;
        const moveIn = new Date(h.moveInDate);
        const moveOut = h.moveOutDate ? new Date(h.moveOutDate) : new Date('9999-12-31');
        return moveIn <= now && moveOut >= now;
      });
    }).length;
    return { name: d.name, total: dormRooms.length, occupied };
  }).filter(d => d.total > 0);
});

function renderCharts() {
  // 円グラフ：入居率
  if (pieChartRef.value) {
    if (!pieChartInstance) pieChartInstance = echarts.init(pieChartRef.value);
    const total = store.roomCount || 1;
    const occupied = store.occupiedRoomIds.length;
    pieChartInstance.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 10, left: 'center' },
      series: [{
        type: 'pie', radius: '55%',
        data: [
          { value: occupied, name: '入居中' },
          { value: total - occupied, name: '空室' },
        ],
        label: { formatter: '{b}: {d}%' },
      }],
    });
  }

  // 棒グラフ：寮別部屋数
  if (barChartRef.value) {
    if (!barChartInstance) barChartInstance = echarts.init(barChartRef.value);
    barChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['部屋数', '入居中'], bottom: 10 },
      xAxis: { type: 'category', data: dormStats.value.map(d => d.name) },
      yAxis: { type: 'value' },
      series: [
        { name: '部屋数', type: 'bar', data: dormStats.value.map(d => d.total) },
        { name: '入居中', type: 'bar', data: dormStats.value.map(d => d.occupied) },
      ],
    });
  }
}

onMounted(async () => {
  await store.fetchAll();
  await nextTick();
  renderCharts();
});
</script>
