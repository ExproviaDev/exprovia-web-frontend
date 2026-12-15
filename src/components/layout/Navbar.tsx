import Image from "next/image"
import Link from "next/link"
import { ChatLink } from "@/components/widgets/ChatLink"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { ScrollTopLink } from "@/components/ui/ScrollTopLink"
import type {
  BootstrapResponse,
  MegaMenu as MegaMenuData,
} from "@/types/api.types"
import {
  HeaderState,
  Dropdown,
  MenuTrigger,
  MenuPanel,
  Nav,
  MobileToggle,
} from "./HeaderState"

import { MegaMenu, MenuArrow } from "./MegaMenu"

export function Navbar({
  menus,
  navigation,
}: {
  menus: MegaMenuData[]
  navigation: BootstrapResponse["navigation"]
}) {
  const actions = navigation.header_actions
  return (
    <HeaderState>
      <div className="bar">
        <ScrollTopLink className="logo">
          <Image
            src="/brand/exprovia-logo.svg"
            alt={site.name}
            width={2280}
            height={346}
            unoptimized
          />
        </ScrollTopLink>
        <Nav>
          <ul>
            <li data-path="/">
              {/* On the homepage it glides to the top, like the logo. */}
              <ScrollTopLink>Home</ScrollTopLink>
            </li>
            {menus.map((menu) => (
              <Dropdown name={menu.id} path={pages[menu.id]} key={menu.id}>
                <MenuTrigger
                  name={menu.id}
                  label={menu.label}
                  href={pages[menu.id]}
                />
                <MenuPanel>
                  <MegaMenu menu={menu} />
                </MenuPanel>
              </Dropdown>
            ))}
            {navigation.quick_links.map((link) => (
              <li key={link.id} data-path={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </Nav>
        <div className="hcta">
          {actions && (
            <>
              <ChatLink className="btn ghost hide-m" href={actions.chat.href}>
                {actions.chat.label}
              </ChatLink>
              <Link className="btn pri" href={actions.consultation.href}>
                {actions.consultation.label}
                <MenuArrow />
              </Link>
            </>
          )}
          <MobileToggle />
        </div>
      </div>
    </HeaderState>
  )
}
