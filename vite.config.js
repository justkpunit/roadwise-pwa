import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
export default defineConfig({base:'./',resolve:{alias:{'react-native':'react-native-web'}},plugins:[react(),VitePWA({registerType:'autoUpdate',manifest:{name:'Roadwise Vehicle Tracker',short_name:'Roadwise',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#f2f5fc',theme_color:'#5145ed',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}]},workbox:{globPatterns:['**/*.{js,css,html,png,svg,xlsx}'],maximumFileSizeToCacheInBytes:8000000,navigateFallback:'index.html'}})]});
