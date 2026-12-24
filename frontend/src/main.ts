import { createApp } from 'vue';
import { createPinia } from 'pinia';

import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import '@fontsource/vazirmatn/900.css';
import '@fontsource/lalezar/400.css';
import './style.css';
import './admin.css';

import App from './App.vue';
import router from './router';
import { reveal } from './directives/reveal';

createApp(App).use(createPinia()).use(router).directive('reveal', reveal).mount('#app');
