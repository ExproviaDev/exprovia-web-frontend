import Image from "next/image"
import Link from "next/link"
import type { MegaMenu as MegaMenuData } from "@/types/api.types"

export function MenuArrow({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function MegaMenu({ menu }: { menu: MegaMenuData }) {
  const { feature, footer } = menu
  return (
    <>
      <div className={`mega ${menu.layout}`}>
        <div className="mega-cols">
          {menu.columns.map((column) => (
            <div className={`mcol c-${column.tone ?? "p"}`} key={column.id}>
              <h3>
                {column.icon && (
                  <span className="mico" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={column.icon} />
                    </svg>
                  </span>
                )}
                {column.href ? (
                  <Link href={column.href}>{column.category_title}</Link>
                ) : (
                  column.category_title
                )}
              </h3>
              <ul>
                {column.items.map((link) => (
                  <li key={link.id}>
                    <Link href={link.href}>
                      {link.label}
                      <MenuArrow size={12} />
                    </Link>
                  </li>
                ))}
                {column.view_all && (
                  <li>
                    <Link className="va" href={column.view_all.href}>
                      {column.view_all.label}
                      <MenuArrow size={12} />
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
        {feature && (
          <Link className="mfeat" href={feature.href}>
            <Image
              fill
              sizes="(max-width: 900px) 100vw, 360px"
              src={feature.image}
              alt={feature.alt}
              loading="lazy"
              unoptimized={feature.image.startsWith("https://")}
            />
            <span className="mf-t">
              <small>{feature.eyebrow}</small>
              <b>{feature.title}</b>
              <span>{feature.text}</span>
              <em>
                {feature.cta}
                <MenuArrow size={16} />
              </em>
            </span>
          </Link>
        )}
      </div>
      {footer && (
        <div className="mega-foot">
          <div className="mega-foot-in">
            <p>{footer.text}</p>
            <Link href={footer.link.href}>
              {footer.link.label}
              <MenuArrow />
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
