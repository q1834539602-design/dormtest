<template>
  <div class="calendar-page">
    <!-- ヘッダー：地域フィルタ＋月切替＋検索 -->
    <el-card class="calendar-header">
      <el-row :gutter="16" align="middle">
        <el-col :span="4">
          <el-select v-model="region" placeholder="地域" clearable @change="loadCalendar" style="width:100%">
            <el-option label="すべて" value="" />
            <el-option label="東京" value="東京" />
            <el-option label="大阪" value="大阪" />
            <el-option label="名古屋" value="名古屋" />
            <el-option label="その他" value="その他" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <div class="month-nav">
            <el-button @click="prevMonth" text><el-icon><ArrowLeft /></el-icon></el-button>
            <span class="month-label">{{ year }}年{{ month }}月</span>
            <el-button @click="nextMonth" text><el-icon><ArrowRight /></el-icon></el-button>
            <el-button size="small" @click="today" style="margin-left:8px">今日</el-button>
          </div>
        </el-col>
        <el-col :span="6">
          <el-input v-model="searchText" placeholder="氏名で検索" clearable prefix-icon="Search" />
        </el-col>
        <el-col :span="8" style="text-align:right">
          <el-tag type="warning" style="margin-right:8px">■ 入居中</el-tag>
          <el-tag type="info">□ 空き</el-tag>
        </el-col>
      </el-row>
    </el-card>

    <!-- カレンダーテーブル -->
    <el-card class="calendar-body" style="margin-top:16px; overflow:auto">
      <div v-if="loading" style="text-align:center;padding:40px">
        <el-icon class="is-loading" :size="32"><Loading /></el-icon>
        <p style="color:#909399;margin-top:12px">データを読み込み中...</p>
      </div>
      <div v-else-if="calendarRows.length === 0" style="text-align:center;padding:40px;color:#909399">
        表示するデータがありません。地域フィルタを確認してください。
      </div>
      <table v-else class="calendar-table">
        <thead>
          <tr>
            <th class="col-dorm">寮名</th>
            <th class="col-resident">入居者</th>
            <th class="col-star"></th>
            <th class="col-dept">所属</th>
            <th class="col-room">部屋</th>
            <th v-for="day in daysInMonth" :key="day" class="col-day"
              :class="{ 'is-sunday': getDayOfWeek(day) === 0, 'is-saturday': getDayOfWeek(day) === 6 }">
              {{ day }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, ri) in filteredRows" :key="ri">
            <td class="col-dorm">{{ row.dormName }}</td>
            <td class="col-resident">{{ row.employeeName }}</td>
            <td class="col-star">{{ row.isManager ? '★' : '' }}</td>
            <td class="col-dept">{{ row.department }}</td>
            <td class="col-room">{{ row.roomName }}</td>
            <td v-for="day in daysInMonth" :key="day" class="col-day"
              :class="getCellClass(row, day)"
              :title="getCellTitle(row, day)">
            </td>
          </tr>
        </tbody>
      </table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { ArrowLeft, ArrowRight, Search, Loading } from '@element-plus/icons-vue';
import { useAppStore } from '../store';
import * as commonApi from '../api/common';

const store = useAppStore();
const region = ref('');
const year = ref(new Date().getFullYear());
const month = ref(new Date().getMonth() + 1);
const searchText = ref('');
const loading = ref(false);
const calendarRows = ref([]);

// 該当月の日数
const daysInMonth = computed(() => {
  return new Date(year.value, month.value, 0).getDate();
});

// 曜日（0=日, 6=土）
function getDayOfWeek(day) {
  return new Date(year.value, month.value - 1, day).getDay();
}

// 前月
function prevMonth() {
  if (month.value === 1) { month.value = 12; year.value--; }
  else { month.value--; }
  loadCalendar();
}

// 翌月
function nextMonth() {
  if (month.value === 12) { month.value = 1; year.value++; }
  else { month.value++; }
  loadCalendar();
}

// 今日
function today() {
  const now = new Date();
  year.value = now.getFullYear();
  month.value = now.getMonth() + 1;
  loadCalendar();
}

// 入居状況チェック
function isOccupied(row, day) {
  const date = `${year.value}-${String(month.value).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const moveIn = row.moveInDate;
  const moveOut = row.moveOutDate || '9999-12-31';
  return date >= moveIn && date <= moveOut;
}

// セルのCSSクラス
function getCellClass(row, day) {
  if (isOccupied(row, day)) return 'cell-occupied';
  return 'cell-empty';
}

// セルのツールチップ
function getCellTitle(row, day) {
  if (isOccupied(row, day)) {
    return `${row.employeeName} 入居中`;
  }
  return '';
}

// 検索フィルター
const filteredRows = computed(() => {
  if (!searchText.value) return calendarRows.value;
  const kw = searchText.value.toLowerCase();
  return calendarRows.value.filter(r => r.employeeName.toLowerCase().includes(kw));
});

// カレンダーデータを読み込み
async function loadCalendar() {
  loading.value = true;
  try {
    // APIからカレンダーデータを取得（なければstoreの履歴から構築）
    let data;
    try {
      data = await commonApi.getCalendarData({ year: year.value, month: month.value, region: region.value });
    } catch {
      data = null;
    }

    if (data && data.length > 0) {
      calendarRows.value = data;
    } else {
      // フォールバック：ローカルデータからカレンダー行を構築
      await store.fetchAll();
      buildCalendarFromLocal();
    }
  } catch (e) {
    console.error('カレンダー読み込みエラー:', e);
    calendarRows.value = [];
  } finally {
    loading.value = false;
  }
}

// ローカルデータからカレンダー行を構築（API未接続時のフォールバック）
function buildCalendarFromLocal() {
  const rows = [];
  const targetDate = `${year.value}-${String(month.value).padStart(2, '0')}`;

  // 対象月に在籍している入居履歴を抽出
  const activeHistories = store.residenceHistories.filter(h => {
    const moveIn = h.moveInDate || '';
    const moveOut = h.moveOutDate || '9999-12-31';
    // 対象月の初日と最終日
    const firstDay = `${targetDate}-01`;
    const lastDay = `${targetDate}-${String(daysInMonth.value).padStart(2, '0')}`;
    return moveIn <= lastDay && moveOut >= firstDay;
  });

  // 地域でフィルタ
  let filteredHistories = activeHistories;
  if (region.value) {
    const dormIds = store.dorms.filter(d => d.region === region.value).map(d => d.id);
    filteredHistories = activeHistories.filter(h => dormIds.includes(h.dormId));
  }

  filteredHistories.forEach(h => {
    const employee = store.employees.find(e => e.id === h.employeeId);
    const dorm = store.dorms.find(d => d.id === h.dormId);
    const room = store.rooms.find(r => r.id === h.roomId);
    const dept = store.departments.find(d => employee && d.id === employee.departmentId);

    rows.push({
      dormName: dorm ? dorm.name : '不明',
      employeeName: employee ? employee.name : '不明',
      isManager: dorm ? dorm.managerId === h.employeeId : false,
      department: dept ? dept.name : (employee ? '-' : ''),
      roomName: room ? room.name : '不明',
      moveInDate: h.moveInDate,
      moveOutDate: h.moveOutDate,
    });
  });

  // 寮名でソート
  rows.sort((a, b) => a.dormName.localeCompare(b.dormName, 'ja'));

  calendarRows.value = rows;
}

// 地域または年月変更時に再読み込み
watch(region, () => loadCalendar());

onMounted(() => {
  loadCalendar();
});
</script>

<style scoped>
.calendar-page {
  padding: 0;
}
.calendar-header {
  margin-bottom: 0;
}
.month-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}
.month-label {
  font-size: 18px;
  font-weight: 600;
  min-width: 120px;
  text-align: center;
}
.calendar-body {
  overflow-x: auto;
}
.calendar-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  min-width: 800px;
}
.calendar-table th,
.calendar-table td {
  border: 1px solid #e4e7ed;
  padding: 4px 6px;
  text-align: center;
  white-space: nowrap;
}
.calendar-table thead th {
  background: #f5f7fa;
  font-weight: 600;
  position: sticky;
  top: 0;
  z-index: 10;
}
.col-dorm { min-width: 120px; text-align: left; }
.col-resident { min-width: 90px; text-align: left; }
.col-star { width: 28px; color: #e6a23c; font-size: 16px; }
.col-dept { min-width: 80px; text-align: left; }
.col-room { min-width: 70px; text-align: left; }
.col-day { min-width: 36px; }
.is-sunday { color: #f56c6c; background: #fef0f0; }
.is-saturday { color: #409eff; background: #ecf5ff; }

/* 色表示 */
.cell-occupied {
  background: #fef5e7 !important;
}
.cell-empty {
  background: #ffffff;
}
.calendar-table tbody tr:hover td {
  filter: brightness(0.95);
}
</style>
