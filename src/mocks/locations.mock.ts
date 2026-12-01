import type { LocationPageResponse } from "@/types/api.types"

/**
 * Published location landing pages, in the API's LocationPageResponse shape.
 * Empty until approved local content exists; /locations/[slug] returns 404
 * for every slug until a record is added here.
 */
export const locations: readonly LocationPageResponse[] = []
