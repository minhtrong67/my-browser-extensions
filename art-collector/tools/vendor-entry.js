// Entry for the color-engine bundle (vendor/mcu.js). Only what the extension uses.
import {
  argbFromHex, hexFromArgb, Hct,
  SchemeVibrant, SchemeTonalSpot, MaterialDynamicColors,
  sourceColorFromImage
} from "@material/material-color-utilities";

globalThis.MCU = {
  argbFromHex, hexFromArgb, Hct,
  SchemeVibrant, SchemeTonalSpot, MaterialDynamicColors,
  sourceColorFromImage
};
