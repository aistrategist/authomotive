import { track } from '@vercel/analytics'

/**
 * Homepage shopper-demo measurement.
 *
 * These events describe simulated demonstration activity only. They are not
 * dealer conversions, form submissions, or GA4 source attribution.
 *
 * viewed        — the demo section entered the viewport
 * started       — a visitor chose the AI citation or organic result
 * inventory     — a visitor opened the simulated inventory page
 * vehicle       — a visitor opened a simulated vehicle detail page
 * completed     — recorded with the vehicle view; not an inquiry, lead, or recap
 * availability  — a visitor clicked Check Availability; not a confirmed lead
 *
 * Watch-mode playback must not call the manual helpers below, including before
 * this module's per-event deduplication set is touched. A real section view may
 * still be recorded.
 */
export const SHOPPER_DEMO_VIEWED = 'shopper_demo_viewed'
export const SHOPPER_DEMO_STARTED = 'shopper_demo_started'
export const SHOPPER_DEMO_INVENTORY = 'shopper_demo_inventory'
export const SHOPPER_DEMO_VEHICLE = 'shopper_demo_vehicle'
export const SHOPPER_DEMO_COMPLETED = 'shopper_demo_completed'
export const SHOPPER_DEMO_AVAILABILITY = 'shopper_demo_availability'

const sent = new Set<string>()

function trackOnce(event: string) {
  if (sent.has(event)) return
  sent.add(event)
  track(event)
}

export function trackShopperDemoViewed() {
  trackOnce(SHOPPER_DEMO_VIEWED)
}

export function trackShopperDemoStarted() {
  trackOnce(SHOPPER_DEMO_STARTED)
}

export function trackShopperDemoInventory() {
  trackOnce(SHOPPER_DEMO_INVENTORY)
}

export function trackShopperDemoVehicle() {
  trackOnce(SHOPPER_DEMO_VEHICLE)
}

export function trackShopperDemoCompleted() {
  trackOnce(SHOPPER_DEMO_COMPLETED)
}

export function trackShopperDemoAvailability() {
  trackOnce(SHOPPER_DEMO_AVAILABILITY)
}
