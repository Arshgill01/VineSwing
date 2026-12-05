// Bridge between the game (plain scripts) and Reddit's web view:
// - opening the game full screen from the feed card
// - native share sheet & deep links
// - Devvit Journeys telemetry (App.Ready, Journey.Start, Progress, Interaction, End)
import {getShareData, navigateTo, navigateToPost, requestExpandedMode, showShareSheet} from '@devvit/web/client'
import {telemetry} from '@devvit/analytics/client/reddit'

const w = window as unknown as {VS_HOST?: Record<string, unknown>}
const H = w.VS_HOST || (w.VS_HOST = {})
H.expand = (ev: MouseEvent) => requestExpandedMode(ev, 'game')
H.share = (o: {title?: string; text?: string; data?: string}) => showShareSheet(o)
H.navigate = (url: string) => { if (url) navigateTo(url) }
H.navigatePost = (postId: string, url?: string) => {
  if (postId && /^t3_/.test(postId)) {
    try { navigateToPost(postId as `t3_${string}`, {presentation: 'expanded'}); return } catch { }
  }
  if (url) navigateTo(url)
}
try { const d = getShareData(); if (d) H.shareData = JSON.parse(d) } catch { }

// Journeys: fire safely and never block gameplay if telemetry is unavailable or unallowlisted
let journeyStarted = false
H.journey = {
  ready() { telemetry.appReady().catch(() => { }) },
  start(details?: string) {
    journeyStarted = true
    telemetry.startJourney().then(() => {
      if (details) telemetry.interaction({action: 'run_start', actionDetails: details}).catch(() => { })
    }).catch(() => { })
  },
  progress(p: number, action?: string) {
    if (!journeyStarted) return
    telemetry.progress({progress: Math.max(0, Math.min(1, p)), ...(action ? {action} : {})}).catch(() => { })
  },
  interact(action: string, details?: string) {
    telemetry.interaction({action, actionDetails: details}).catch(() => { })
  },
  end(complete: boolean, win?: boolean, score?: number) {
    if (!journeyStarted) return
    journeyStarted = false
    telemetry.endJourney({complete, game: win != null ? {win, score: score || 0} : undefined}).catch(() => { })
  },
}
