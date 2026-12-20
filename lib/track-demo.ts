import { track } from '@vercel/analytics'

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
