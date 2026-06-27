<template>
  <el-container class="app-layout">
    <el-aside width="220px">
      <div class="logo" style="padding: 24px; font-size: 18px; font-weight: bold; color: #409eff;">寮管理システム</div>
      <el-menu :default-active="activePath" router class="el-menu-demo" unique-opened>
        <el-menu-item index="/calendar">📅 寮割カレンダー</el-menu-item>
        <el-menu-item index="/dashboard">📊 ダッシュボード</el-menu-item>
        <el-menu-item index="/dorms">🏠 寮管理</el-menu-item>
        <el-menu-item index="/rooms">🚪 部屋管理</el-menu-item>
        <el-menu-item index="/histories">📋 入居履歴</el-menu-item>
        <el-menu-item index="/checkout">🚶 退寮処理</el-menu-item>
        <el-menu-item index="/fees">💰 寮費管理</el-menu-item>
        <el-menu-item index="/employees">👤 社員管理</el-menu-item>
        <el-menu-item index="/settings">⚙ システム設定</el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header style="background: #ffffff; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between;">
          <div>管理コンソール</div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <span v-if="isLogged">ユーザー: {{ userName }}</span>
            <el-button v-if="isLogged" size="small" type="danger" plain @click="logout">ログアウト</el-button>
            <el-button v-else size="small" type="primary" @click="openLogin">ログイン</el-button>
          </div>
          <LoginModal v-model="loginVisible" @login-success="onLoginSuccess" />
        </el-header>
      <el-main style="padding: 24px; background: #f5f7fb;">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import LoginModal from '../components/LoginModal.vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useAppStore } from '../store';

const route = useRoute();
const router = useRouter();
const store = useAppStore();
const activePath = computed(() => {
  const path = route.path;
  if (path === '/') return '/calendar';
  return path;
});
const userName = computed(() => localStorage.getItem('dorm_auth_user') || '管理者');
const loginVisible = ref(false);
const isLogged = computed(() => !!localStorage.getItem('dorm_auth_token'));

// 页面加载时从后端获取所有数据
onMounted(async () => {
  await store.fetchAll();
});

function logout() {
  localStorage.removeItem('dorm_auth_token');
  localStorage.removeItem('dorm_auth_user');
  ElMessage.info('ログアウトしました');
  router.push('/login');
}

function openLogin() { loginVisible.value = true; }

function onLoginSuccess(user) {
  // 刷新仓库数据
  store.fetchAll();
}
</script>

<style scoped>
.logo {
  text-align: center;
}
</style>
