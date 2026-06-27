<template>
  <div>
    <el-page-header content="部屋管理" />

    <!-- 検索バー -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <span>検索</span>
        <el-button type="primary" size="small" style="float:right" @click="openAdd">新規登録</el-button>
      </template>
      <el-form :inline="true">
        <el-form-item label="寮">
          <el-select v-model="searchDormId" placeholder="すべて" clearable style="width:160px">
            <el-option v-for="d in store.dorms" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="定員">
          <el-input-number v-model="searchCapacity" :min="0" style="width:100px" placeholder="0=すべて" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doSearch">検索</el-button>
          <el-button @click="resetSearch">リセット</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 一覧テーブル -->
    <el-card style="margin-top: 20px;">
      <el-table :data="filteredRooms" style="width: 100%;" v-loading="loading">
        <el-table-column type="index" label="No." width="60" />
        <el-table-column prop="name" label="部屋名称" width="130" />
        <el-table-column label="寮" width="150">
          <template #default="{ row }">{{ dormName(row.dormId) }}</template>
        </el-table-column>
        <el-table-column prop="area" label="面積(㎡)" width="100" />
        <el-table-column prop="capacity" label="定員" width="80" />
        <el-table-column label="入居状態" width="100">
          <template #default="{ row }">
            <el-tag v-if="isRoomOccupied(row.id)" type="warning" size="small">入居中</el-tag>
            <el-tag v-else type="success" size="small">空室</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="info" @click="selectRoom(row)">詳細</el-button>
            <el-button size="small" type="primary" @click="editRoom(row)">編集</el-button>
            <el-button size="small" type="danger" @click="removeRoom(row.id)">削除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- ページング -->
      <div style="display:flex;justify-content:flex-end;margin-top:16px">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          background small />
      </div>

      <el-card v-if="selectedRoom" style="margin-top: 20px;">
        <template #header><span>部屋詳細</span></template>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="寮">{{ dormName(selectedRoom.dormId) }}</el-descriptions-item>
          <el-descriptions-item label="部屋名称">{{ selectedRoom.name }}</el-descriptions-item>
          <el-descriptions-item label="面積(㎡)">{{ selectedRoom.area }}</el-descriptions-item>
          <el-descriptions-item label="定員">{{ selectedRoom.capacity }}</el-descriptions-item>
          <el-descriptions-item label="状態">{{ isRoomOccupied(selectedRoom.id) ? '入居中' : '空室' }}</el-descriptions-item>
          <el-descriptions-item label="入居者">{{ selectedRoomOccupants || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
    </el-card>

    <!-- 登録・編集ポップアップ -->
    <el-dialog v-model="dialogVisible" :title="isEditing?'部屋編集':'部屋登録'" width="480px" @closed="resetForm">
      <el-form :model="form" label-width="100px">
        <el-form-item label="寮" required>
          <el-select v-model="form.dormId" placeholder="選択" style="width:100%">
            <el-option v-for="d in store.dorms" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="部屋名称" required>
          <el-input v-model="form.name" placeholder="例：洋室／手前洋室" />
        </el-form-item>
        <el-form-item label="面積(㎡)">
          <el-input-number v-model="form.area" :min="1" style="width:100%" />
        </el-form-item>
        <el-form-item label="定員">
          <el-input-number v-model="form.capacity" :min="1" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible=false">キャンセル</el-button>
        <el-button type="primary" @click="onSubmit">{{ isEditing?'更新':'登録' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAppStore } from '../store';

const store = useAppStore();
const loading = ref(false);
const dialogVisible = ref(false);
const selectedRoom = ref(null);
const isEditing = ref(false);

const searchDormId = ref('');
const searchCapacity = ref(0);
const appliedDormId = ref('');
const appliedCapacity = ref(0);

const form = reactive({ dormId: '', name: '', area: 10, capacity: 1 });
const pagination = reactive({ page: 1, size: 20, total: 0 });

// フィルター済み全件
const allFilteredRooms = computed(() => {
  let list = store.activeRooms;
  if (appliedDormId.value) list = list.filter(r => r.dormId === appliedDormId.value);
  if (appliedCapacity.value > 0) list = list.filter(r => r.capacity === appliedCapacity.value);
  return list;
});

// ページング適用
const filteredRooms = computed(() => {
  const all = allFilteredRooms.value;
  pagination.total = all.length;
  const start = (pagination.page - 1) * pagination.size;
  return all.slice(start, start + pagination.size);
});

// 部屋の入居状況（入居履歴から動的判定）
function isRoomOccupied(roomId) {
  const now = new Date();
  return store.residenceHistories.some(h => {
    if (h.roomId !== roomId) return false;
    const moveIn = new Date(h.moveInDate);
    const moveOut = h.moveOutDate ? new Date(h.moveOutDate) : new Date('9999-12-31');
    return moveIn <= now && moveOut >= now;
  });
}

function doSearch() { appliedDormId.value = searchDormId.value; appliedCapacity.value = searchCapacity.value; pagination.page = 1; }
function resetSearch() { searchDormId.value = ''; searchCapacity.value = 0; appliedDormId.value = ''; appliedCapacity.value = 0; pagination.page = 1; }

async function loadData() { loading.value = true; try { await store.fetchAll(); } catch(e){} loading.value = false; }

function openAdd() { isEditing.value = false; selectedRoom.value = null; Object.assign(form, { dormId:'', name:'', area:10, capacity:1 }); dialogVisible.value = true; }
function resetForm() { Object.assign(form, { dormId:'', name:'', area:10, capacity:1 }); isEditing.value = false; }

async function onSubmit() {
  if (!form.dormId || !form.name) { ElMessage.warning('寮と部屋名称は必須です'); return; }
  const payload = { dormId: form.dormId, name: form.name, area: form.area, capacity: form.capacity };
  if (isEditing.value && selectedRoom.value) {
    await store.updateRoom(selectedRoom.value.id, payload);
    ElMessage.success('部屋情報を更新しました');
  } else {
    await store.addRoom(payload);
    ElMessage.success('部屋を登録しました');
  }
  dialogVisible.value = false;
  isEditing.value = false;
  selectedRoom.value = null;
  await loadData();
}

function dormName(id) { return store.dormName(id); }

const selectedRoomOccupants = computed(() => {
  if (!selectedRoom.value) return '-';
  const now = new Date();
  const occupants = store.residenceHistories.filter(h => {
    if (h.roomId !== selectedRoom.value.id) return false;
    const moveIn = new Date(h.moveInDate);
    const moveOut = h.moveOutDate ? new Date(h.moveOutDate) : new Date('9999-12-31');
    return moveIn <= now && moveOut >= now;
  });
  if (!occupants.length) return '空室';
  return occupants.map(h => store.employeeName(h.employeeId)).join(', ');
});

function selectRoom(row) { selectedRoom.value = row; }

function editRoom(row) {
  isEditing.value = true;
  selectedRoom.value = row;
  Object.assign(form, { dormId: row.dormId, name: row.name, area: row.area, capacity: row.capacity });
  dialogVisible.value = true;
}

async function removeRoom(id) {
  try {
    await ElMessageBox.confirm('この部屋を削除しますか？', '確認', { confirmButtonText:'削除', cancelButtonText:'キャンセル', type:'warning' });
    await store.removeRoom(id);
    ElMessage.success('部屋を削除しました');
    await loadData();
  } catch(e) {}
}

onMounted(() => loadData());
</script>

