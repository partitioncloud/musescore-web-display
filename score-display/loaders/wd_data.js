import {fetchOk} from "../fetch.js";
import {parseMposXml} from "../utils.js";

// Load data from an .mscz.wd url
export class WdDataLoader {

  constructor (src) {
    this.src = src;
  }

  async loadMetaData() {
    const response = await fetchOk(this.src + '/meta.metajson');
    return await response.json();
  }

  /** Load measures positions, set savePositions=true to load each note event position */
  async loadPos(savePositions) {
    if (savePositions) { console.warn("Attempting to load positions with savePositions=true for a wd-data score")}

    const response = await fetchOk(this.src + '/measures.mpos');
    const mposXml = new DOMParser().parseFromString(await response.text() ?? '<none />', 'application/xml'); // What happens if not found ?

    return parseMposXml(mposXml);
  }

  async _loadPage(pageId) {
    const url = this.src + `/graphic-${pageId+1}.svg`;
    const response = await fetchOk(url);
    return await response.text();
  }

  async loadGraphics(count) {
    let graphics = Array(count).fill(null);

    for (let i = 0; i < graphics.length; i++) {
      graphics[i] = await this._loadPage(i); // TODO: load only 3 at a time ?
    }

    return graphics;
  }

  async exportAs(format) {
    throw "WdDataLoader can't generate an export.";
  }

  async destroy() {}
}
