/// <reference types="vite/client" />

// Type declaration for jQuery Slick plugin
declare global {
  interface JQuery {
    slick(options?: any): JQuery;
  }
}