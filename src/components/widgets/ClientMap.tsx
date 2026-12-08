"use client"

import { useState } from "react"
import type { ClientCountryId, clientCountries } from "@/mocks/reviews.mock"
import styles from "./ClientMap.module.css"
import {
  countryDots,
  countryPins,
  worldLandDots,
  worldMapSize,
} from "./worldMapData"

type Data = typeof clientCountries

const { width, height } = worldMapSize
const formatter = new Intl.NumberFormat("en-GB")

/**
 * Dotted world map of client countries. Hovering, focusing or selecting a
 * pin or a list entry highlights that country on the map and in the list.
 */
export function ClientMap({ data }: { data: Data }) {
  const { countries, sample } = data
  const [active, setActive] = useState<ClientCountryId>(
    countries[0]?.id ?? "gb",
  )
  const total = countries.reduce((sum, { clients }) => sum + clients, 0)
  const max = Math.max(...countries.map(({ clients }) => clients))
  const current = countries.find(({ id }) => id === active) ?? countries[0]

  return (
    <div className={styles.root}>
      <div className={styles.mapPanel}>
        <div className={styles.map}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className={styles.svg}
            aria-hidden="true"
            focusable="false"
          >
            <path d={worldLandDots} className={styles.land} />
            {countries.map(({ id, tone }) => (
              <path
                key={id}
                d={countryDots[id]}
                className={`${styles.country} c-${tone}`}
                data-active={id === active || undefined}
              />
            ))}
          </svg>

          {countries.map(({ id, name, clients, tone }) => {
            const pin = countryPins[id]
            const isActive = id === active
            return (
              <button
                key={id}
                type="button"
                className={`${styles.pin} c-${tone}`}
                style={{
                  left: `${(pin.x / width) * 100}%`,
                  top: `${(pin.y / height) * 100}%`,
                }}
                aria-pressed={isActive}
                aria-label={`${name}: ${formatter.format(clients)} clients`}
                onClick={() => setActive(id)}
                onMouseEnter={() => setActive(id)}
                onFocus={() => setActive(id)}
              >
                <span className={styles.pulse} aria-hidden="true" />
                <span className={styles.dot} aria-hidden="true" />
                {isActive && (
                  <span
                    className={styles.tip}
                    data-below={pin.below || undefined}
                    aria-hidden="true"
                  >
                    <b>{formatter.format(clients)}</b> clients
                    <small>{name}</small>
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <div className={styles.legend}>
          <span>
            <i className={styles.legendClient} aria-hidden="true" /> Client
            countries
          </span>
          {sample && <em className={styles.sample}>Sample figures</em>}
        </div>
      </div>

      <div className={styles.side}>
        <div className={styles.total}>
          <b>{formatter.format(total)}+</b>
          <span>
            clients across {countries.length} countries
            {sample ? " (sample)" : ""}
          </span>
        </div>
        <ul className={styles.list} aria-label="Clients by country">
          {countries.map(({ id, name, code, clients, tone, highlights }) => {
            const isActive = id === active
            const share = Math.round((clients / total) * 100)
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`${styles.row} c-${tone}`}
                  aria-pressed={isActive}
                  onClick={() => setActive(id)}
                  onMouseEnter={() => setActive(id)}
                  onFocus={() => setActive(id)}
                >
                  <span className={styles.code}>{code}</span>
                  <span className={styles.rowMain}>
                    <span className={styles.rowTop}>
                      <b>{name}</b>
                      <span>
                        {formatter.format(clients)}
                        <small> · {share}%</small>
                      </span>
                    </span>
                    <span className={styles.bar} aria-hidden="true">
                      <i style={{ width: `${(clients / max) * 100}%` }} />
                    </span>
                    {isActive && highlights.length > 0 && (
                      <span className={styles.tags}>
                        {highlights.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        {current && (
          <p className={styles.live} aria-live="polite">
            {current.name}: {formatter.format(current.clients)} clients,{" "}
            {Math.round((current.clients / total) * 100)}% of the total.
          </p>
        )}
      </div>
    </div>
  )
}
