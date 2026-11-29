// Bridge between the game (plain scripts) and Reddit's web view: opening the game full screen from the feed card.
import {requestExpandedMode} from '@devvit/web/client'

const w = window as unknown as {VS_HOST?: Record<string, unknown>}
const H = w.VS_HOST || (w.VS_HOST = {})
H.expand = (ev: MouseEvent) => requestExpandedMode(ev, 'game')
