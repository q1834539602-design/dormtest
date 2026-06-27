import { createRouter, createWebHistory } from 'vue-router';
import BasicLayout from '../layout/BasicLayout.vue';
import Calendar from '../views/Calendar.vue';
import Dashboard from '../views/Dashboard.vue';
import Dorms from '../views/Dorms.vue';
import Rooms from '../views/Rooms.vue';
import Histories from '../views/Checkin.vue';
import Checkout from '../views/Checkout.vue';
import Fees from '../views/Fees.vue';
import Employees from '../views/Users.vue';
import Settings from '../views/Settings.vue';
import Login from '../views/Login.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { noAuth: true },
  },
  {
    path: '/',
    component: BasicLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/calendar' },
      { path: 'calendar', name: 'Calendar', component: Calendar },
      { path: 'dashboard', name: 'Dashboard', component: Dashboard },
      { path: 'dorms', name: 'Dorms', component: Dorms },
      { path: 'rooms', name: 'Rooms', component: Rooms },
      { path: 'histories', name: 'Histories', component: Histories },
      { path: 'checkout', name: 'Checkout', component: Checkout },
      { path: 'fees', name: 'Fees', component: Fees },
      { path: 'employees', name: 'Employees', component: Employees },
      { path: 'settings', name: 'Settings', component: Settings },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 簡易認証ガード
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('dorm_auth_token');
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else if (to.path === '/login' && token) {
    next('/');
  } else {
    next();
  }
});

export default router;
