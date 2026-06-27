<template>
  <div>
    <el-page-header content="入居履歴管理" />

    <!-- 検索バー -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <span>検索</span>
        <el-button type="primary" size="small" style="float:right" @click="openAdd">新規入居登録</el-button>
      </template>
      <el-form :inline="true">
        <el-form-item label="年月">
          <el-date-picker v-model="searchMonth" type="month" placeholder="対象月" style="width:160px" clearable />
        </el-form-item>
        <el-form-item label="寮">
          <el-select v-model="searchDormId" placeholder="すべて" clearable style="width:150px">
            <el-option v-for="d in store.dorms" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="入居者">
          <el-select v-model="searchEmployeeId" placeholder="すべて" clearable style="width:150px" filterable>
            <el-option v-for="e in store.employees" :key="e.id" :label="e.name" :value="e.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doSearch">検索</el-button>
          <el-button @click="resetSearch">リセット</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 入居履歴一覧 -->
    <el-card style="margin-top: 20px;">
      <el-table :data="filteredHistories" style="width: 100%;" v-loading="loading">
        <el-table-column type="index" label="No." width="60" />
        <el-table-column label="入居者" width="110">
          <template #default="{ row }">{{ store.employeeName(row.employeeId) }}</template>
        </el-table-column>
        <el-table-column label="寮" width="130">
          <template #default="{ row }">{{ store.dormName(row.dormId) }}</template>
        </el-table-column>
        <el-table-column label="部屋" width="110">
          <template #default="{ row }">{{ store.roomName(row.roomId) }}</template>
        </el-table-column>
        <el-table-column prop="moveInDate" label="入寮日" width="120" />
        <el-table-column label="退寮日" width="120">
          <template #default="{ row }">{{ row.moveOutDate || '無期限' }}</template>
        </el-table-column>
        <el-table-column prop="moveOutReason" label="退寮理由" min-width="120">
          <template #default="{ row }">{{ row.moveOutReason || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="editHistory(row)">編集</el-button>
            <el-button size="small" type="danger" @click="removeHistory(row.id)">削除</el-button>
            <el-button v-if="!row.moveOutDate" size="small" type="warning" @click="doCheckout(row)">退寮</el-button>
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
          background size="small" />
      </div>
    </el-card>

    <!-- 登録・編集ポップアップ -->
    <el-dialog v-model="dialogVisible" :title="isEditing ? '入居履歴編集' : '新規入居登録'" width="600px" @closed="resetForm">
      <el-form :model="form" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="入居者" required>
              <el-select v-model="form.employeeId" placeholder="選択" style="width:100%" filterable :disabled="isEditing">
                <el-option v-for="e in store.employees" :key="e.id" :label="e.name" :value="e.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="寮" required>
              <el-select v-model="form.dormId" placeholder="選択" style="width:100%" :disabled="isEditing" @change="form.roomId=''">
                <el-option v-for="d in store.dorms" :key="d.id" :label="`${d.name} (${d.type==='male'?'男性':'女性'})`" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="部屋" required>
              <el-select v-model="form.roomId" placeholder="選択" style="width:100%" :disabled="isEditing">
                <el-option v-for="r in availableRooms" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入寮日" required>
              <el-date-picker v-model="form.moveInDate" type="date" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="退寮日">
              <el-date-picker v-model="form.moveOutDate" type="date" style="width:100%" placeholder="空=無期限" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="退寮理由">
              <el-input v-model="form.moveOutReason" placeholder="任意" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-alert v-if="genderWarning" :title="genderWarning" type="warning" show-icon :closable="false" />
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
const isEditing = ref(false);
const editingId = ref(null);

const searchMonth = ref(null);
const searchDormId = ref('');
const searchEmployeeId = ref('');
const appliedMonth = ref(null);
const appliedDormId = ref('');
const appliedEmployeeId = ref('');

const form = reactive({
  employeeId: '', dormId: '', roomId: '',
  moveInDate: '', moveOutDate: null, moveOutReason: ''
});
const pagination = reactive({ page: 1, size: 20, total: 0 });

// 選択された寮の部屋一覧
const availableRooms = computed(() => {
  if (!form.dormId) return store.rooms;
  return store.rooms.filter(r => r.dormId === form.dormId);
});

// 性別チェック
const genderWarning = computed(() => {
  if (!form.employeeId || !form.dormId) return '';
  const emp = store.employees.find(e => e.id === form.employeeId);
  const dorm = store.dorms.find(d => d.id === form.dormId);
  if (!emp || !dorm) return '';
  if (dorm.type === 'male' && emp.gender === 'female') return '⚠️ 女性入居者は男性寮に入居できません';
  if (dorm.type === 'female' && emp.gender === 'male') return '⚠️ 男性入居者は女性寮に入居できません';
  return '';
});

// フィルター（全件）
const allFilteredHistories = computed(() => {
  let list = store.residenceHistories;
  if (appliedDormId.value) list = list.filter(h => h.dormId === appliedDormId.value);
  if (appliedEmployeeId.value) list = list.filter(h => h.employeeId === appliedEmployeeId.value);
  if (appliedMonth.value) {
    list = list.filter(h => {
      const moveIn = h.moveInDate || '';
      const moveOut = h.moveOutDate || '9999-12-31';
      return moveIn <= appliedMonth.value + '-31' && moveOut >= appliedMonth.value + '-01';
    });
  }
  return list;
});

// ページング適用
const filteredHistories = computed(() => {
  const all = allFilteredHistories.value;
  pagination.total = all.length;
  const start = (pagination.page - 1) * pagination.size;
  return all.slice(start, start + pagination.size);
});

function doSearch() {
  appliedDormId.value = searchDormId.value;
  appliedEmployeeId.value = searchEmployeeId.value;
  if (searchMonth.value) {
    const d = new Date(searchMonth.value);
    appliedMonth.value = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  } else {
    appliedMonth.value = null;
  }
  pagination.page = 1;
}
function resetSearch() {
  searchMonth.value = null; searchDormId.value = ''; searchEmployeeId.value = '';
  appliedMonth.value = null; appliedDormId.value = ''; appliedEmployeeId.value = '';
  pagination.page = 1;
}

async function loadData() { loading.value = true; try { await store.fetchAll(); } catch(e){} loading.value = false; }

function openAdd() {
  isEditing.value = false; editingId.value = null;
  Object.assign(form, { employeeId:'', dormId:'', roomId:'', moveInDate:'', moveOutDate:null, moveOutReason:'' });
  dialogVisible.value = true;
}
function editHistory(row) {
  isEditing.value = true; editingId.value = row.id;
  Object.assign(form, {
    employeeId: row.employeeId, dormId: row.dormId, roomId: row.roomId,
    moveInDate: row.moveInDate, moveOutDate: row.moveOutDate || null,
    moveOutReason: row.moveOutReason || ''
  });
  dialogVisible.value = true;
}
function resetForm() {
  Object.assign(form, { employeeId:'', dormId:'', roomId:'', moveInDate:'', moveOutDate:null, moveOutReason:'' });
  isEditing.value = false; editingId.value = null;
}

async function onSubmit() {
  if (!form.employeeId || !form.dormId || !form.roomId || !form.moveInDate) {
    ElMessage.warning('入居者・寮・部屋・入寮日は必須です');
    return;
  }
  if (genderWarning.value) { ElMessage.warning('性別不一致のため登録できません'); return; }
  const payload = {
    employeeId: form.employeeId,
    dormId: form.dormId,
    roomId: form.roomId,
    moveInDate: form.moveInDate instanceof Date ? form.moveInDate.toISOString().slice(0,10) : form.moveInDate,
    moveOutDate: form.moveOutDate ? (form.moveOutDate instanceof Date ? form.moveOutDate.toISOString().slice(0,10) : form.moveOutDate) : null,
    moveOutReason: form.moveOutReason || null
  };
  try {
    if (isEditing.value) {
      await store.updateHistory(editingId.value, { ...payload, version: 0 });
      ElMessage.success('入居履歴を更新しました');
    } else {
      await store.addHistory(payload);
      ElMessage.success('入居を登録しました');
    }
    dialogVisible.value = false;
    await loadData();
  } catch (e) {
    ElMessage.error(e.message || '登録失敗');
  }
}

async function doCheckout(row) {
  try {
    await ElMessageBox.prompt('退寮日を入力してください', '退寮処理', {
      inputType: 'date', confirmButtonText: '退寮確定', cancelButtonText: 'キャンセル'
    });
    // promptの入力値を処理
    const { value } = await ElMessageBox.prompt('退寮日を入力してください (YYYY-MM-DD)', '退寮処理', {
      inputPattern: /^\d{4}-\d{2}-\d{2}$/,
      inputErrorMessage: '形式: YYYY-MM-DD',
      confirmButtonText: '退寮確定', cancelButtonText: 'キャンセル'
    });
    if (value) {
      await store.updateHistory(row.id, {
        moveOutDate: value,
        moveOutReason: '',
        version: row.version || 0
      });
      ElMessage.success('退寮処理完了');
      await loadData();
    }
  } catch (e) {
    // キャンセル or エラー
  }
}

async function removeHistory(id) {
  try {
    await ElMessageBox.confirm('この入居履歴を削除しますか？', '確認', { type:'warning' });
    await store.removeHistory(id);
    ElMessage.success('削除しました');
    await loadData();
  } catch(e) {}
}

onMounted(() => loadData());
</script>
