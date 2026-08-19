import type { HexCell } from "../../game/map/types";
import type { RenderMode } from "../../game/state";
import type { Unit } from "../../game/units/types";

const UNIT_LABEL: Record<Unit["type"], string> = {
  FOOT_KNIGHTS: "piechota",
  MOUNTED_KNIGHTS: "kawaleria",
  SPEARMEN: "włócznicy",
  ARCHERS: "łucznicy",
  GENERAL: "rycerze",
};

const TERRAIN_LABEL: Record<HexCell["terrain"], string> = {
  FIELD: "pole",
  FOREST: "las",
  SWAMP: "bagno",
  WATER: "woda",
  FORD: "bród",
};

export interface HudHandle {
  root: HTMLElement;
  setSelection: (cell: HexCell | null, unit: Unit | undefined) => void;
}

export function mountHud(
  host: HTMLElement,
  onMode: (mode: RenderMode) => void,
  initialMode: RenderMode,
): HudHandle {
  host.innerHTML = `
    <div class="hud-bar">
      <div>
        <div class="title">hexvshex</div>
        <div class="hint">LPM przesuw mapy, klik wybór · PPM obrót · kółko zoom · WASD</div>
      </div>
      <label class="mode">
        <span>Simple</span>
        <input id="mode-toggle" type="checkbox" ${initialMode === "DETAILED" ? "checked" : ""} />
        <span>Detailed</span>
      </label>
    </div>
    <div id="selection" class="selection">najedź na hex</div>
  `;

  const toggle = host.querySelector("#mode-toggle");
  if (toggle instanceof HTMLInputElement) {
    toggle.addEventListener("change", () => {
      onMode(toggle.checked ? "DETAILED" : "SIMPLE");
    });
  }

  const selection = host.querySelector("#selection");

  return {
    root: host,
    setSelection(cell, unit) {
      if (!(selection instanceof HTMLElement)) {
        return;
      }
      if (!cell) {
        selection.textContent = "poza mapą";
        return;
      }
      const unitText = unit
        ? ` · ${UNIT_LABEL[unit.type]} (gracz ${unit.army + 1})`
        : "";
      selection.textContent = `q ${cell.coord.q}  r ${cell.coord.r}  ·  ${TERRAIN_LABEL[cell.terrain]}  ·  wys. ${cell.elevation}${unitText}`;
    },
  };
}
