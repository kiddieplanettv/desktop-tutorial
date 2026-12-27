import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Yerel dosyalar: render internet erişimine bağlı kalmaz.
// Türkçe ş, ğ, İ harfleri ikinci (latin-ext) dosyada bulunur.
loadFont({
  family: "Baloo 2 Latin",
  url: staticFile("fonts/baloo-2-latin-800-normal.woff2"),
  weight: "800",
});
loadFont({
  family: "Baloo 2 Latin Ext",
  url: staticFile("fonts/baloo-2-latin-ext-800-normal.woff2"),
  weight: "800",
});

// Ext önce gelmeli: tersi durumda tarayıcı "ş"yi s + çengel olarak birleştirip
// çengeli kaydırıyor.
export const FONT_FAMILY =
  '"Baloo 2 Latin Ext", "Baloo 2 Latin", system-ui, sans-serif';
