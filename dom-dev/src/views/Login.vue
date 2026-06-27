<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2 style="text-align: center; margin-bottom: 24px; color: #409eff;">寮管理システム</h2>
      <el-form :model="form" label-width="0" @submit.prevent="onLogin">
        <el-form-item>
          <el-input v-model="form.username" placeholder="ユーザー名" prefix-icon="User" size="large" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="form.password" type="password" placeholder="パスワード" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" style="width: 100%;" @click="onLogin">ログイン</el-button>
        </el-form-item>
      </el-form>
      <div style="text-align: center; color: #909399; font-size: 13px;">
        admin / admin123 でログイン可
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { login } from '../api/common';

const router = useRouter();
const form = reactive({ username: '', password: '' });

async function onLogin() {
  if (!form.username) {
    ElMessage.warning('ユーザー名を入力してください');
    return;
  }
  if (!form.password) {
    ElMessage.warning('パスワードを入力してください');
    return;
  }
  try {
    const data = await login(form.username, form.password);
    localStorage.setItem('dorm_auth_token', data.token);
    localStorage.setItem('dorm_auth_user', data.user.username);
    ElMessage.success(`ようこそ、${data.user.username} さん`);
    router.push('/');
  } catch (e) {
    ElMessage.error(e.message || 'ログイン失敗');
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.login-card {
  width: 400px;
  padding: 16px;
  border-radius: 12px;
}
</style>
