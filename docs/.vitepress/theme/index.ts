import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import Layout from './Layout.vue';
import RectoHome from './components/RectoHome.vue';
import PricingSection from './components/PricingSection.vue';
import FaqSection from './components/FaqSection.vue';
import ComparePage from './components/ComparePage.vue';
import AppPage from './components/AppPage.vue';
import './style.css';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('RectoHome', RectoHome);
    app.component('PricingSection', PricingSection);
    app.component('FaqSection', FaqSection);
    app.component('ComparePage', ComparePage);
    app.component('AppPage', AppPage);
  },
} satisfies Theme;
