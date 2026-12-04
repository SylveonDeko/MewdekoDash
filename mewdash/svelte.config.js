import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/kit').Config} */
export default {
  kit: {
    adapter: adapter({ out: "out" }),
    prerender: {
      handleHttpError: "warn"
    },
    version: {
      pollInterval: 5 * 60 * 1000
    }
  },
  preprocess: vitePreprocess(),
};
