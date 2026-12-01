import type { HeroStat } from "@/types/api.types"

export function StatsCounter({ stats }: { stats: HeroStat[] }) {
  return (
    <>
      {stats.map((stat) => {
        const count = /^(\d+)(.*)$/.exec(stat.value)
        return (
          <div className={"bt bt-st"} key={stat.id}>
            <b>
              {count ? (
                <>
                  <span className={"count"} data-to={count[1]}>
                    {count[1]}
                  </span>
                  {count[2]}
                </>
              ) : (
                stat.value
              )}
            </b>
            <span>{stat.description || stat.label}</span>
          </div>
        )
      })}
    </>
  )
}
