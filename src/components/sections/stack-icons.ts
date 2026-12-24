// Only the icons the Stack section uses, so the rest of simple-icons is tree-shaken away.
import {
  siBootstrap, siCodeigniter, siCss, siDbeaver, siExpress, siGit, siGithub, siGoogleads,
  siGoogleanalytics, siGooglesearchconsole, siHostinger, siHtml5, siJavascript, siJsonwebtokens,
  siMeta, siMongodb, siMysql, siNextdotjs, siNodedotjs, siOdoo, siOpenjdk, siOpenrouter, siPhp,
  siPostgresql, siRailway, siReact, siSanity, siSpringboot, siTailwindcss, siTanstack, siTiktok,
  siTypescript, siVercel, siWordpress,
} from "simple-icons";

export const stackIcons: Record<string, { path: string; hex: string }> = {
  bootstrap: siBootstrap, codeigniter: siCodeigniter, css: siCss, dbeaver: siDbeaver,
  express: siExpress, git: siGit, github: siGithub, googleads: siGoogleads,
  googleanalytics: siGoogleanalytics, googlesearchconsole: siGooglesearchconsole,
  hostinger: siHostinger, html5: siHtml5, javascript: siJavascript, jsonwebtokens: siJsonwebtokens,
  meta: siMeta, mongodb: siMongodb, mysql: siMysql, nextdotjs: siNextdotjs, nodedotjs: siNodedotjs,
  odoo: siOdoo, openjdk: siOpenjdk, openrouter: siOpenrouter, php: siPhp, postgresql: siPostgresql,
  railway: siRailway, react: siReact, sanity: siSanity, springboot: siSpringboot,
  tailwindcss: siTailwindcss, tanstack: siTanstack, tiktok: siTiktok, typescript: siTypescript,
  vercel: siVercel, wordpress: siWordpress,
};
