import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
// Les fichiers (logo, textures) sont servis depuis src/assets via staticFile()
Config.setPublicDir("src/assets");
Config.setConcurrency(4);
// Chromium préinstallé (évite un téléchargement). Supprimez cette ligne si besoin :
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
