import { createRouter, createWebHistory } from 'vue-router';
import { isAdminAuthed } from './lib/adminApi';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 90 };
    if (to.path.startsWith('/panel')) return { top: 0 };
    if (to.path === '/') return { top: 0 };
    return { top: 0 };
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./views/StorefrontView.vue'),
    },
    {
      path: '/payment/callback',
      name: 'payment-callback',
      component: () => import('./views/PaymentCallbackView.vue'),
    },
    {
      path: '/panel/login',
      name: 'admin-login',
      component: () => import('./views/admin/AdminLoginView.vue'),
      meta: { title: 'ورود به پنل مدیریت' },
    },
    {
      path: '/panel',
      component: () => import('./views/admin/AdminLayout.vue'),
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: () => import('./views/admin/AdminDashboardView.vue'),
          meta: { title: 'داشبورد' },
        },
        {
          path: 'products',
          name: 'admin-products',
          component: () => import('./views/admin/AdminProductsView.vue'),
          meta: { title: 'محصولات' },
        },
        {
          path: 'products/new',
          name: 'admin-product-new',
          component: () => import('./views/admin/AdminProductFormView.vue'),
          meta: { title: 'افزودن محصول' },
        },
        {
          path: 'products/:id(\\d+)/edit',
          name: 'admin-product-edit',
          component: () => import('./views/admin/AdminProductFormView.vue'),
          meta: { title: 'ویرایش محصول' },
        },
        {
          path: 'orders',
          name: 'admin-orders',
          component: () => import('./views/admin/AdminOrdersView.vue'),
          meta: { title: 'سفارش‌ها' },
        },
        {
          path: 'orders/:id(\\d+)',
          name: 'admin-order-detail',
          component: () => import('./views/admin/AdminOrderDetailView.vue'),
          meta: { title: 'جزئیات سفارش' },
        },
        {
          path: 'payments',
          name: 'admin-payments',
          component: () => import('./views/admin/AdminPaymentsView.vue'),
          meta: { title: 'پرداخت‌ها' },
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('./views/admin/AdminUsersView.vue'),
          meta: { title: 'کاربران' },
        },
        {
          path: 'settings',
          name: 'admin-settings',
          component: () => import('./views/admin/AdminSettingsView.vue'),
          meta: { title: 'تنظیمات فروشگاه' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach((to) => {
  const isPanelRoute = to.path === '/panel' || to.path.startsWith('/panel/');
  if (!isPanelRoute) return true;
  const authed = isAdminAuthed();
  if (to.name === 'admin-login') {
    return authed ? { name: 'admin-dashboard' } : true;
  }
  if (!authed) {
    const redirect = to.fullPath && to.fullPath !== '/panel' ? to.fullPath : undefined;
    return { name: 'admin-login', query: redirect ? { redirect } : undefined };
  }
  return true;
});

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : '';
  document.title = title ? `${title} | پنل مدیریت اسنک‌شاپ` : 'اسنک‌شاپ | فروشگاه آنلاین تنقلات و خوراکی‌های خاص';
});

export default router;
