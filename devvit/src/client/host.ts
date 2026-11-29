// Bridge between the game (plain scripts) and Reddit's web view: opening the game full screen from the feed card,
// the native share sheet, and the course a shared link points at.
import {getShareData, requestExpandedMode, showShareSheet} from '@devvit/web/client'

const w = window as unknown as {VS_HOST?: Record<string, unknown>}
const H = w.VS_HOST || (w.VS_HOST = {})
H.expand = (ev: MouseEvent) => requestExpandedMode(ev, 'game')
H.share = (o: {title?: string; text?: string; data?: string}) => showShareSheet(o)
try { const d = getShareData(); if (d) H.shareData = JSON.parse(d) } catch { }
