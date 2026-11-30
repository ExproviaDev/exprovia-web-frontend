import Image from "next/image"
import Link from "next/link"
import { anchors } from "@/config/routes"
import { ChatLink } from "@/features/chat/ChatLink"
import { site } from "@/config/site"
import { ScrollTopLink } from "@/components/ScrollTopLink"
import { megaMenus, primaryLinks, type MegaMenu } from "@/config/navigation"
import {
  HeaderState,
  Dropdown,
  MenuTrigger,
  MenuPanel,
  Nav,
  MobileToggle,
} from "./HeaderState"

function Arrow({ size = 14 }: { size?: number }) {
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

function Mega({ menu }: { menu: MegaMenu }) {
  const { feature } = menu
  return (
    <>
      <div className={`mega ${menu.layout}`}>
        <div className="mega-cols">
          {menu.columns.map((column) => (
            <div className={`mcol c-${column.tone}`} key={column.title}>
              <h3>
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
                {column.href ? (
                  <Link href={column.href}>{column.title}</Link>
                ) : (
                  column.title
                )}
              </h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href}>
                      {link.label}
                      <Arrow size={12} />
                    </Link>
                  </li>
                ))}
                {column.viewAll && (
                  <li>
                    <Link className="va" href={column.viewAll}>
                      {"View all"}
                      <Arrow size={12} />
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
        <Link className="mfeat" href={feature.href}>
          <Image
            fill
            sizes="(max-width: 900px) 100vw, 360px"
            src={feature.image}
            alt={feature.alt}
            loading="lazy"
          />
          <span className="mf-t">
            <small>{feature.eyebrow}</small>
            <b>{feature.title}</b>
            <span>{feature.text}</span>
            <em>
              {feature.cta}
              <Arrow size={16} />
            </em>
          </span>
        </Link>
      </div>
      <div className="mega-foot">
        <div className="mega-foot-in">
          <p>{menu.footer.text}</p>
          <Link href={menu.footer.link.href}>
            {menu.footer.link.label}
            <Arrow />
          </Link>
        </div>
      </div>
    </>
  )
}

export function Header() {
  return (
    <HeaderState>
      <div className="bar">
        <ScrollTopLink className="logo">
          <Image
            src="/brand/exprovia-dark.png"
            alt={site.name}
            width={500}
            height={147}
            unoptimized
          />
        </ScrollTopLink>
        <Nav>
          <ul>
            {megaMenus.map((menu) => (
              <Dropdown name={menu.name} key={menu.name}>
                <MenuTrigger name={menu.name} />
                <MenuPanel>
                  <Mega menu={menu} />
                </MenuPanel>
              </Dropdown>
            ))}
            {primaryLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </Nav>
        <div className="hcta">
          <ChatLink className="btn ghost hide-m">
            {"Talk to our AI"}
          </ChatLink>
          <Link className="btn pri" href={anchors.contact}>
            {"Book a call"}
            <Arrow />
          </Link>
          <MobileToggle />
        </div>
      </div>
    </HeaderState>
  )
}
