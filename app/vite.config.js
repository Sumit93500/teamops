import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

// virtual:page-meta: what each old page's own HTML says about itself, read at build time so the app shows it on its first
// paint (no text rewritten after paint): the topbar's title (<strong> after "Workspace /"), whether the page has the shell
// (sidebar + topbar), and its static <html data-role> (a public page's colours when nobody is signed in).
function pageMeta() {
  const ID = "virtual:page-meta", RESOLVED = "\0" + ID;
  const PAGES = path.resolve(__dirname, "../pages");
  return {
    name: "page-meta",
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null;
      const meta = {};
      for (const area of fs.readdirSync(PAGES)) {
        const dir = path.join(PAGES, area);
        if (!fs.statSync(dir).isDirectory()) continue;
        for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".html"))) {
          const html = fs.readFileSync(path.join(dir, file), "utf8");
          this.addWatchFile(path.join(dir, file));
          // the breadcrumb's last link, from the pages folder: where the phone's back arrow goes (ui/phone.js addBack)
          const crumbs = html.match(/<ol class="breadcrumb[^"]*"[\s\S]*?<\/ol>/)?.[0] ?? "";
          const lastHref = [...crumbs.matchAll(/<a href="([^"]+)"/g)].at(-1)?.[1] ?? null;
          meta[`${area}/${file}`] = {
            back: lastHref ? path.posix.normalize(`${area}/${lastHref}`) : null,
            title: html.match(/class="topbar__left">[\s\S]*?<strong>([^<]*)<\/strong>/)?.[1].replace(/&amp;/g, "&") ?? null,
            docTitle: html.match(/<title>([^<]*)<\/title>/)?.[1].replace(/&amp;/g, "&") ?? "OfficeOS",
            shell: html.includes('class="sidebar"'),
            role: html.match(/<html[^>]*data-role="([a-z]+)"/)?.[1] ?? "admin",
          };
        }
      }
      return `export default ${JSON.stringify(meta)};`;
    },
  };
}

// POLISH-1 (E17): demo mode is ONE build-time setting. OFFICEOS_DEMO=off (or E1b's OFFICEOS_DEMO_OFF=1, kept for the harnesses)
// builds config/demo.js with "mode: false" and an empty password, so the demo role cards, the demo password text and Settings ->
// Demo tools are not drawn and the password is not in the bundle. Unset (the default: local and the preview) = demo ON, nothing changes.
// The static pages read config/demo.js as it is (always on); see README "What is demo and what is real".
export const demoOff = () => process.env.OFFICEOS_DEMO === "off" || process.env.OFFICEOS_DEMO_OFF === "1";
function demoSwitch() {
  return {
    name: "demo-switch",
    enforce: "pre",
    transform(code, id) {
      if (!demoOff() || !/config[\\/]demo\.js$/.test(id)) return null;
      return { code: code.replace("mode: true", "mode: false").replace(/password: "[^"]*"/, 'password: ""'), map: null };
    },
  };
}

// PL1: the build About shows: the commit the app is built from, read from ../.git (no git command), or "local" in a copy without one
function buildId() {
  try {
    const git = path.resolve(__dirname, "../.git");
    const head = fs.readFileSync(path.join(git, "HEAD"), "utf8").trim();
    if (!head.startsWith("ref: ")) return head.slice(0, 7);
    const ref = head.slice(5), loose = path.join(git, ref);
    const sha = fs.existsSync(loose) ? fs.readFileSync(loose, "utf8") : (fs.readFileSync(path.join(git, "packed-refs"), "utf8").split(/\r?\n/).find((l) => l.endsWith(` ${ref}`)) ?? "");
    return sha.trim().slice(0, 7) || "local";
  } catch { return "local"; }
}

export default defineConfig({
  plugins: [react(), pageMeta(), demoSwitch()],
  define: { __APP_BUILD__: JSON.stringify(buildId()) },   // PL1
  server: { fs: { allow: [".."] } },
  // I1: the shared data layer (../assets/js/data/xlsx.js) imports fflate, which is installed here (app/package.json): resolve it from here
  resolve: { alias: [{ find: /^fflate$/, replacement: path.resolve(__dirname, "node_modules/fflate") }] },
  build: { outDir: "dist", emptyOutDir: true },
});
