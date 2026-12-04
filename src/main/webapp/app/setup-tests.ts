import { loadIcons } from './config/icon-loader';

loadIcons();

Object.assign(globalThis as any, {
  DEVELOPMENT: false,
});
